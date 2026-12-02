# Boss Skill Sprite Size Restoration — 2026-11-22

## Purpose
Restore the on-screen size of the `hero_big_skill` and `hero_big_skill2` animations. The previous mobile CSS override reduced boss-skill sprite height to 132px even though the original Holy Spear / ultimate renderer uses a 158px sprite-height baseline. The earlier `hero_big_skill2` integration also treated its Chapter 4 canvas normalization ratios as direct CSS `transform: scale()` values, losing the original 1.70/460 source-pixel rendering scale.

## Changes
- `hero_big_skill` uses the original 158px baseline and the pre-existing seven-frame Holy Spear scale table on all viewport widths. The 132px mobile override has been removed.
- `hero_big_skill2` restores the original Chapter 4 canvas sizing formula: `heroHeight * 1.70 * (frameSourceHeight / 460) * (329 / foregroundFrameHeight)`.
- The original frame source heights, foreground heights, and horizontal center anchors from `SPECIAL_STAND_FRAME_ANCHORS` are applied per frame.
- Restored left/right facing anchor behavior for the composite sprite.
- Skill animation end clears all temporary sizing and transform variables.
- Cache-busting versions for `game.js` and `game-ui.css` have been updated in pages that load the shared game runtime.

## Validation
- All 7 `hero_big_skill` images and all 7 `hero_big_skill2` images exist and decode.
- `hero_big_skill2` foreground visual-height math normalizes to one constant target across all 7 frames.
- JavaScript syntax and HTML/CSS resource references are checked in the package.
- Browser gameplay rendering has not been interactively verified in this environment.
