# Snail City 3D Asset QA — pilot / ZADRŽI ZA QA

Canonical context and decisions: [GAME-FIRST 3D, §15](../../tehnika/GAME-FIRST-3D-ISTRAZIVACKA-VODILJA.md). These are development-only tools, not game dependencies or a new design tolerance standard. Owner requested continuation of tool integration; formal adoption, D7/D8, merge and release remain separate.

- `validate-glb.cjs`: official Khronos glTF Validator 2.0.0-dev.3.10, Apache-2.0, pinned npm integrity. Read-only, self-contained GLB 2.0 only, 64 MiB LAB input cap (not a game budget), no external resource loading. No ignored issues or overrides. Exit 0 = reported glTF conformance without errors and no external request, 1 = failure/tool/input error, 2 = unsupported usage. Warnings are reported, not approved or reclassified; conformance does not establish anatomy, collision, animation quality or FPS.
- `frame-probe.py`: existing tested OpenCV RGB diagnostic; retains the original code and its five controls. Camera, lighting, image registration and interpretation are external prerequisites; no new aesthetic pass threshold. Does not determine geometry or collision.
- `requirements-linux.txt`: exact public wheel digests for Linux x64 CPython 3.13; no Windows/system install. `package-lock.json`: exact package registry integrity, no lifecycle scripts during CI installation.
- [3D Asset QA pilot](../../../.github/workflows/3d-asset-qa.yml): GitHub-hosted, synthetic fixtures only, read-only repository permission, no private model upload, no secrets passed, separate temporary environments, no new required branch check. Existing Prototype checks unchanged.

Run in the appropriate pre-provisioned QA environment (not active Blender). From the repo root on Linux:

```sh
export NODE_PATH=/path/to/qa-node/node_modules
node docs/alati/3d-qa/validate-glb.cjs --self-test
node docs/alati/3d-qa/validate-glb.cjs /path/to/model.glb
/path/to/qa-python/bin/python docs/alati/3d-qa/frame-probe.py --self-test
/path/to/qa-python/bin/python docs/alati/3d-qa/frame-probe.py A.png B.png
```

The CI job installs into ephemeral runner directories; it does not install anything on the owner's workstation. Local provision of these dependencies is a separate decision. Blender Bridge / built-in QuadriFlow remain the working authoring baseline. [QRemeshify isolated Linux pilot and parameter evidence](qremesh-pilot/README.md) have actual native execution results; Windows native activation remains blocked. BlenderProc, alternative MCP and Fable are not installed or activated. Do not apply a geometric tolerance or change model scale here.
