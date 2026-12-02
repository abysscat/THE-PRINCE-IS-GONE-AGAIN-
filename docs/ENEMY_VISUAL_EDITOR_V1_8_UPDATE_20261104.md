ENEMY VISUAL EDITOR V1.8 UPDATE — 2026-11-04

1) Chapter → Enemy → Pose browser
- The Editor now has Chapter 1 / 2 / 3 tabs.
- Enemies and Bosses are separated into groups.
- Each enemy card uses its own normal.webp thumbnail when available.
- Selecting an enemy exposes available actual pose files from this ZIP. Bosses have separate groups for movement, jumps, skills, form/attack variants, ultimate sequence, departure and tentacles where assets exist.
- Chapter 3 Enemy 7/8 aliases and Spider Minion shared art paths are retained from the actual file layout.
- Boss-only body poses are shown here; standalone projectiles, screen overlays, poison-area art and lightning strike effects remain separate effects and are not misleadingly listed as enemy body poses.

2) Per-pose visual scale and offsets
- Each target retains its existing v1.7 base scale / X / Y values.
- Every selected action can now have its own scale / X / Y settings.
- The editor multiplier shown in the panel = enemy base scale × selected pose scale. Existing chapter-specific outer CSS sizing and foot-anchor corrections remain in place and continue to stack with the editor multiplier.
- The pose transform is on a nested sprite-only wrapper, leaving the game's frame animation / foot anchors / enemy frame / HP / collision / AI / movement / damage intact.
- Legacy Chapter 2 Enemy 6 walk compensation remains supported.
- Local draft remains compatible with the existing v1.7 storage key; exported config schema is now v2.

3) White hit flash
- Replaced the former warm brightness tint / mobile opacity blink with a brief white silhouette flash that preserves transparent sprite edges.
- Flash applies to normal enemies, spider minions and the dedicated Chapter 1 / Spider / Chapter 3 Boss hit handlers. High-specificity compatibility rules prevent Boss-specific animation overrides from suppressing the white flash.
- Uses the existing per-hit timer duration; repeated hits restart the effect. Dead sprites are excluded from continued flash.
- The effect is restricted to the sprite image, not the enemy container, HP bars, stage or separate effects.

4) Files changed
- js/enemy-visual-config.js
- js/enemy-visual-controller.js
- js/enemy-visual-editor.js
- js/game.js
- styles/game-ui.css
- styles/17-chapter3-boss-mode.css
- styles/02-buttons-and-enemy-sprites.css
- styles/11-mobile-touch-fix.css
- styles/19-enemy-visual-editor.css
- styles/21-enemy-visual-runtime.css
- index.html and index_Enemy Editor.html resource cache versions

Validation performed: JavaScript syntax checks and ZIP integrity checks. Browser gameplay/visual QA still needs to be done in Chrome on the user's machine.
