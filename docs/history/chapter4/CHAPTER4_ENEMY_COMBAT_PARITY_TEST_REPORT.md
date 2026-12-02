# Chapter 4 Enemy Combat Parity — Test Report

Date: 2026-11-09

## Automated tests

| Test | Result | Coverage |
|---|---|---|
| `node --check js/chapter4-stage-runtime.js` | PASS | Updated Chapter 4 runtime syntax |
| `node --check` for all top-level `js/*.js` | PASS | No JavaScript syntax regressions |
| `tests/chapter4-enemy-combat-parity.test.cjs` | PASS | 5% thrust / 8% bash / 11% special knockback, 300ms hit pose, per-enemy hit combo, 260ms stun, body spacing, mode 3 close-range approach, existing mode 1 and 2 branches |
| `tests/chapter4-enemy5-projectile-regression.test.cjs` | PASS | Enemy 5 projectile does not fall back to normal; old barrel path remains intact |
| HTML parser | PASS | Chapter 4 entry pages parse and load the new runtime version |
| ZIP integrity | PASS | `unzip -t` reports no compressed-data errors |

## Regression scope

- `js/game.js` was not modified.
- `js/enemies.js` was not modified.
- `js/player.js` was not modified.
- The Chapter 1–3 main Runtime remains unchanged by this update.
- Enemy 5 barrel projectile path and `attackMode: 2` remain unchanged.
- Enemy 6 ground attack flow (`attackMode: 1`) remains unchanged.
- Projectile flow (`attackMode: 2`) remains unchanged.

## Not yet verified in a real play session

Browser end-to-end playtesting is **NOT TESTED**. Headless Chromium could not complete page startup within the available execution environment. Please verify locally using `START_LOCAL_SERVER.bat`:

1. Open `chapter4_start.html` and `chapter4_stage_test.html`.
2. Test a Chapter 4 enemy configured as `attackMode: 3`: it should advance to melee distance and perform its normal attack.
3. Hit the same enemy with thrust, bash, and special: it should show hit pose / flash and recoil by the corresponding amount.
4. Hit that enemy twice within 1.1 seconds: its approach and attack AI should pause for 260ms.
5. Walk into a normal enemy while grounded on the same platform: the characters should not pass through each other.
6. Re-test Enemy 5 barrel and Enemy 6 ground attack to confirm their unique attack modes.
