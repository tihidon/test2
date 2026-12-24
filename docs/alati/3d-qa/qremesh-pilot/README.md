# Isolated QRemeshify 1.1.0 pilot — ZADRŽI ZA QA

Same synthetic static proxy as GAME-FIRST §15.8. This is not Parko, a rig transfer, or a new visual tolerance standard. QRemeshify Linux was declared experimental by the pinned upstream README. Windows release remains unexecuted. Blender 4.5.3 matches the Piter authoring version. Linux native package identity is pinned to the observed release bytes; upstream did not publish an independent digest.

Workflow is PR-only and separate from the game's existing CI. Download/prepare in hosted environment, then isolated read-only nonroot Docker stages with no network, dropped capabilities, no repository credentials or entire repo mounted, 2 CPUs/3 GiB, bounded runtime. Only synthetic source and strict bounded OBJ outputs go to a separate Blender verifier that never imports the addon. Docker is a containment layer, not a security certification. The base image is pinned; apt dependencies are recorded as observed, not fully locked. No installation on Piter. Positive and negative controls, exit status and preserved logs/GLBs. No quality comparison at equal polygon density: QuadriFlow target count and QRemeshify scale factor are different controls. No permanent adoption, merge, production use or independent D7 from this test alone.

## Parameter evidence, not universal presets

See [GAME-FIRST §15.13](../../../tehnika/GAME-FIRST-3D-ISTRAZIVACKA-VODILJA.md) for the actual outcomes, limitations and owner instructions. Training and game visual tolerances are deferred.

| Setting | Static smooth proxy | Thick shell aperture proxy | Meaning / constraint |
|---|---:|---:|---|
| QuadriFlow target_faces | 500 | 500 | Approximate target, not exact output count |
| QuadriFlow preserve sharp | false | true | Feature-aware test, not a controlled estimate of sharp effect |
| QRemeshify scaleFact | 2.5 | 4.35 | Larger quads; do not reuse on another shape without measurement |
| QRemeshify enableSharp | false | true | Guide features; sharp threshold remained default 35 degrees |
| QRemeshify enableRemesh / enableSmoothing | true / true | true / true | Preprocess and smoothing can change shape, compare actual output |
| QRemeshify symmetry / cache / debug | false / false / false | false / false / false | No stale cache or forced mirroring; no intermediate objects |
| QRemeshify timeLimit | 60 s | 60 s | Solver setting; external stage wall limit 180 s, not full runtime promise |

Closed proxy: `contract.json`, `attempt01-result.json` (scale 1 failed reduction), `attempt02-result.json` (scale 2.5 passed). Thick shell: `shell-contract.json`, `shell-attempt01-result.json` (scale 2.5 failed reduction), `shell-attempt02-result.json` (scale 4.35 passed); identical geometric oracles within each pair. Both shell methods passed 9 cavity rays and 8 rim rays; a synthetic plug is rejected. These samples do not prove full aperture collision or skin/morph preservation. Rendered actual OBJ comparison on Piter from verified CI bytes. The closed-mesh topology check does not mean a functional opening is absent: a thick-walled open cavity can be a closed manifold surface.

Windows: `windows-preflight.ps1` is the original read-only inventory, not a native test; use only when authorized on a candidate host. `windows-preflight-results.json` preserves both outcomes, including the Docker service failure. Do not equate process isolation with a hostile-code security boundary. No local Windows addon activation. Windows inventory no longer repeats with every geometry CI; previous failed aggregate run is preserved. The shell workflow adds official glTF validation of the actual three exports, checking hashes against the separate Blender verifier. Synthetic transport in stdout is disabled by default; artifacts retain the actual geometry. Explicit `SC3D_SYNTHETIC_TRANSPORT=1` only for a needed synthetic local render handoff.
