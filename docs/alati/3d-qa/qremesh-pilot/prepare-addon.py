"""Verify the exact Linux addon archive and extract regular files only."""
import hashlib,json,pathlib,stat,sys,zipfile
archive,destination,contract_file=map(pathlib.Path,sys.argv[1:4])
c=json.loads(contract_file.read_text())
def sha(b):return hashlib.sha256(b).hexdigest()
raw=archive.read_bytes()
assert len(raw)==2232050 and sha(raw)==c["qremesh_sha256"]
destination.mkdir(exist_ok=False)
seen=set(); records={}
with zipfile.ZipFile(archive) as z:
    assert len(z.infolist())<=100 and sum(i.file_size for i in z.infolist())<=20_000_000
    assert z.testzip() is None
    for i in z.infolist():
        name=i.filename
        p=pathlib.PurePosixPath(name)
        mode=stat.S_IFMT(i.external_attr >> 16)
        assert name not in seen and not p.is_absolute() and "\\" not in name and ":" not in name and ".." not in p.parts and p.parts[0]=="QRemeshify"
        seen.add(name)
        assert mode in (0,stat.S_IFREG,stat.S_IFDIR)
        if i.is_dir():continue
        assert mode!=stat.S_IFDIR
        target=destination.joinpath(*p.parts)
        target.parent.mkdir(parents=True,exist_ok=True)
        data=z.read(i)
        with target.open("xb") as f:f.write(data)
        records[name]=sha(data)
for name,digest in c["qremesh_native_sha256"].items():assert records[name]==digest
print(json.dumps({"archive_sha256":sha(raw),"members":records,"executed":False},indent=2))
