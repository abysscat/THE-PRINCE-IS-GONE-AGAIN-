# V2.2 Test Report

Date: 2026-11-09

## Automated checks

| Test | Result | Coverage |
|---|---|---|
| `node --check js/*.js` | PASS | Every top-level JS file parses |
| `node --test tests/audio-manager-static.test.cjs` | PASS | Audio Manager markup, assets, script order and Stage music binding |
| `node --test tests/audio-runtime.test.cjs` | PASS | Audio config, profile binding, home/chapter/stage music selection and deployed-config fallback |
| `node --test tests/chapter4-enemy-combat-parity.test.cjs` | PASS | Chapter 4 hit response / combat parity helpers |
| `node --test tests/chapter4-enemy5-projectile-regression.test.cjs` | PASS | Strict projectile lookup and legacy barrel path |
| `node --test tests/v2-2-feature-runtime.test.cjs` | PASS | Registry animation settings, Boss Phase triggers/SFX, Checkpoint, Trap delay/damage cooldown, Wave progression, UI/runtime wiring |
| Complete `node --test tests/*.test.cjs` | PASS | All test files |

## Browser / gameplay checks

| Test | Result | Notes |
|---|---|---|
| Browser navigation to localhost | BLOCKED | Chromium navigation returned `ERR_BLOCKED_BY_ADMINISTRATOR` in this environment |
| Actual audio playback | NOT TESTED | Needs a local browser and audio device |
| IndexedDB import / reload | NOT TESTED | Needs browser-driven file selection |
| Chapter 4 complete gameplay | NOT TESTED | Do not treat code/unit tests as full gameplay acceptance |
| Chapter 1–3 regression gameplay | NOT TESTED | Original runtimes were preserved; full campaign playthrough not run |
| Chapter 5–6 new Runtime | NOT IMPLEMENTED | Chapter 5–6 production Runtime adapter remains future work |

## V2.2 unit-test details

1. Registry animation FPS, Frame Count and Loop affect selected frame.
2. Boss Phase can trigger by HP threshold, elapsed time or previous phase; transition delay and SFX key are applied.
3. Checkpoint stores a respawn anchor; one-shot prevents re-entry activation, while repeatable mode reactivates only after the player leaves and re-enters.
4. Trap activation delay prevents damage before its live window; active duration and damage cooldown are enforced. Teleport same-stage and cross-stage destination routing are unit tested.
5. Wave spawns multiple entries at configured intervals, waits for all spawned enemies to be defeated, then marks the wave cleared.
6. Stage Editor controls and Runtime functions for scene objects, waves, Boss Phase and custom enemies are present and linked.

## Conclusion

Static checks and code-level unit tests passed. Browser-driven visual/gameplay acceptance remains outstanding and is explicitly not reported as passed.
