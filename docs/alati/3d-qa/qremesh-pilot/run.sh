#!/usr/bin/env bash
set -euo pipefail
umask 022
scripts="$GITHUB_WORKSPACE/docs/alati/3d-qa/qremesh-pilot"
work="$RUNNER_TEMP/sc3d-qremesh"
evidence="$RUNNER_TEMP/sc3d-qremesh-evidence"
mkdir -p "$work"/{blender,context,empty,source,baseline,native,verify-input,verify} "$evidence"
fixture="${1:-closed}"
if [[ "$fixture" == shell ]]; then
  mkdir "$work/scripts"
  cp "$scripts"/{probe.py,prepare-addon.py,Dockerfile,shell_fixture.py} "$work/scripts/"
  cp "$scripts/shell-contract.json" "$work/scripts/contract.json"
  scripts="$work/scripts"
elif [[ -n "$fixture" && "$fixture" != closed ]]; then
  echo "Unknown fixture"; exit 2
fi
# Preserve the contract and download diagnostic even when provisioning fails.
cp "$scripts/contract.json" "$evidence/contract.json"
url="https://mirrors.iu13.net/blender/release/Blender4.5/blender-4.5.3-linux-x64.tar.xz"
printf '%s\n' "$url" > "$evidence/blender-download-url.txt"
curl --fail --location --connect-timeout 20 --max-time 180 --output "$work/blender.tar.xz" "$url" 2> "$evidence/blender-download.log" || { tail -c 3000 "$evidence/blender-download.log" >&2; exit 22; }
echo "975c58fcb244273838534bba771e64ad87739216b0f9b39a888531a49a72d845  $work/blender.tar.xz" | sha256sum -c -
tar -xJf "$work/blender.tar.xz" -C "$work/blender" --strip-components=1 --no-same-owner
curl --fail --location --retry 2 --max-time 60 --output "$work/qremesh.zip" https://github.com/ksami/QRemeshify/releases/download/1.1.0/QRemeshify-1.1.0-linux.zip
python3 "$scripts/prepare-addon.py" "$work/qremesh.zip" "$work/addon" "$scripts/contract.json" > "$evidence/addon-audit.json"
cp "$scripts/contract.json" "$evidence/contract.json"
docker build -f "$scripts/Dockerfile" -t sc3d-qremesh-runtime "$work/context"
docker image inspect sc3d-qremesh-runtime --format '{{.Id}}' > "$evidence/runtime-image-id.txt"
docker run --rm --network none sc3d-qremesh-runtime dpkg-query -W > "$evidence/runtime-packages.txt"
name=""
cleanup() { if [[ -n "$name" ]]; then docker rm -f "$name" >/dev/null 2>&1 || true; fi; }
trap cleanup EXIT
run_stage() {
  local stage="$1" input="$2" output="$3" addon="$4" limit="$5"
  name="sc3d-qremesh-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT-$stage"
  local rc=0
  set +e
  (
    ulimit -f 32768
    timeout --kill-after=10s "$limit" docker run --name "$name" --rm --network none --read-only --cap-drop ALL --security-opt no-new-privileges --user "$(id -u):$(id -g)" --cpus 2 --memory 3g --memory-swap 3g --pids-limit 256 --ulimit fsize=16777216:16777216 --ulimit nofile=1024:1024 --tmpfs /tmp:rw,nosuid,nodev,size=768m,mode=1777 --env HOME=/tmp --env XDG_CONFIG_HOME=/tmp/config --env XDG_CACHE_HOME=/tmp/cache --env BLENDER_USER_CONFIG=/tmp/blender-config --env OMP_NUM_THREADS=2 --env OPENBLAS_NUM_THREADS=2 \
      --mount "type=bind,src=$work/blender,dst=/opt/blender,readonly" \
      --mount "type=bind,src=$scripts,dst=/scripts,readonly" \
      --mount "type=bind,src=$input,dst=/input,readonly" \
      --mount "type=bind,src=$output,dst=/out" \
      --mount "type=bind,src=$addon,dst=/addon,readonly" \
      sc3d-qremesh-runtime /opt/blender/blender --background --factory-startup --disable-autoexec --threads 2 --python-exit-code 47 --python /scripts/probe.py -- "$stage"
  ) > "$evidence/$stage.log" 2>&1
  rc=$?
  cleanup
  name=""
  set -e
  printf '%s\n' "$rc" > "$evidence/$stage.exit"
  echo "SC3D stage $stage exit=$rc"
  return "$rc"
}
run_stage source "$work/empty" "$work/source" "$work/empty" 90
run_stage baseline "$work/source" "$work/baseline" "$work/empty" 120 || true
run_stage qremeshify "$work/source" "$work/native" "$work/addon" 180 || true
# Do not trust or execute the native report. Copy only bounded regular OBJ bytes.
python3 - "$work" "$evidence" <<'PY'
import pathlib,stat,sys
w,e=map(pathlib.Path,sys.argv[1:])
for p,name in [(w/"source/source.obj","source.obj"),(w/"baseline/candidate.obj","baseline.obj"),(w/"native/candidate.obj","qremeshify.obj")]:
    if p.exists() or p.is_symlink():
        s=p.lstat()
        if stat.S_ISREG(s.st_mode) and 0<s.st_size<=4_000_000:
            data=p.read_bytes()
            (w/"verify-input"/name).write_bytes(data)
            (e/name).write_bytes(data)
        else:print("Rejected nonregular or oversized stage output: "+name)
for stage,folder in (("source","source"),("baseline","baseline"),("qremeshify","native")):
    p=w/folder/"result.json"
    if p.exists() and stat.S_ISREG(p.lstat().st_mode) and p.stat().st_size<=256000:
        (e/(stage+"-reported.json")).write_bytes(p.read_bytes())
PY
run_stage verify "$work/verify-input" "$work/verify" "$work/empty" 120 || true
# Final result is from separate verifier; native logs are artifacts, not workflow commands.
verify_exit=0
python3 - "$work/verify" "$evidence" <<'PY' || verify_exit=$?
import json,pathlib,sys,shutil
p,e=map(pathlib.Path,sys.argv[1:])
for name in ("result.json","A.glb","baseline.glb","qremeshify.glb"):
    f=p/name
    if f.is_file() and not f.is_symlink() and f.stat().st_size<=8_000_000:
        shutil.copyfile(f,e/("verify-"+name))
report=json.loads((p/"result.json").read_text()) if (p/"result.json").is_file() else {}
exits={s:int((e/(s+".exit")).read_text()) for s in ("source","baseline","qremeshify","verify")}
print(json.dumps({"stage_exits":exits,"verification":report},indent=2))
sys.exit(0 if all(x==0 for x in exits.values()) and report.get("status")=="PASS_LIMITED_AB" else 1)
PY

if [[ "$fixture" == shell && "${SC3D_SYNTHETIC_TRANSPORT:-0}" == 1 ]]; then
  python3 - "$evidence" <<'PY'
import pathlib,base64,gzip,sys
p=pathlib.Path(sys.argv[1])
for name in ("source.obj","baseline.obj","qremeshify.obj"):
    f=p/name
    if f.is_file() and f.stat().st_size<=150000:
        data=gzip.compress(f.read_bytes(),mtime=0)
        print("SC3D_SYNTHETIC_OBJ "+name+" "+base64.b64encode(data).decode("ascii"))
PY
fi

exit "$verify_exit"
