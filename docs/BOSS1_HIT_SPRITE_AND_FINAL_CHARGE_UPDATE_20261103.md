# Chapter 1 Boss 1 — Hit Sprite & Final Charge Update

Date: 2026-11-03

## Changes

1. Chapter 1 Boss 1 now counts consecutive player hits. Every second hit (2nd, 4th, 6th, etc.) briefly displays `images/chapter1/boss/chapter1_boss_1_hit.webp` for 260 ms.
2. A gap longer than 1.1 seconds resets the consecutive-hit counter, so isolated hits do not accumulate indefinitely.
3. During the temporary hit pose, the enemy action timer prevents the regular walk/idle updater from immediately replacing the hit image. The previously displayed sprite is restored only if no newer action has replaced the hit image.
4. The normal two-hit visual feedback (flash, sparks and hit-stop) remains in place.
5. The 10% HP final five-second charge now explicitly switches the Boss sprite to `chapter1_boss_1_attack_skin2.webp`.
6. The 80/60/40/20% rush charge poses also always request `chapter1_boss_1_attack_skin2.webp`; the code no longer falls back to the dash sprite if the preload has not completed yet.
7. The hit-pose timer is cleared before rush/final-charge poses and when the Boss dies, preventing a delayed hit-pose callback from overwriting those states.

## Scope

Only Chapter 1 Boss 1 logic in `js/game.js` was changed. Existing images were reused; no image assets were replaced. Other bosses and level systems were not intentionally modified.

## Validation

- JavaScript syntax check: passed with `node --check js/game.js`.
- Required image asset presence: verified in the project archive.
- ZIP integrity: checked after packaging.
- Browser gameplay / visual timing: not runtime-tested in a browser; please verify in-game.
