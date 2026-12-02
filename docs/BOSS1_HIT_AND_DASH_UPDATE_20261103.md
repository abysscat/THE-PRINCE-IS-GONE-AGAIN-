# Chapter 1 Boss 1 — Hit Feedback and Dash Flow Update

Date: 2026-11-03

## Files changed
- `js/game.js`
- `styles/12-boss-rush.css`

## Changes
- Added Chapter 1 Boss 1-only short hit feedback for normal and heavy attacks.
- Normal hit: approximately 80 ms white flash/recoil animation and gold-white impact sparks.
- Heavy hit: approximately 120 ms stronger recoil/flash, larger sparks, 70 ms hit-stop, and a short camera shake.
- Hit feedback does not replace the Boss sprite with the full `hit` pose and does not apply the generic enemy knockback/position shift.
- Hit-stop is bounded by a timestamp and the main loop resumes automatically.
- Removed the post-second-dash `walkback` / return-to-position flow. After the second dash reaches its target, the Boss faces the player and the existing finish/next-action flow resumes at the actual current X position.
- The emergency 18-second safeguard now ends the rush without teleporting the Boss to a safe/central X coordinate.

## Preserved
- Existing attack thresholds, charge duration, dash speed, dash collision/damage, dash sprite/audio behavior, Boss health and death flow.
- Existing Chapter 1 Boss images and all other Boss/enemy systems.

## Validation
- JavaScript syntax check: passed with `node --check`.
- Required Chapter 1 Boss image assets: present in the archive.
- ZIP integrity: checked after packaging.
- Browser gameplay testing is not available in this execution environment; visual feel and live combat behavior still require an in-game playtest.
