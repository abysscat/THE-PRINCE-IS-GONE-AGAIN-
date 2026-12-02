# Chapter 3 Lightning / Electricity Wrap Fix

- All ground lightning is shifted upward by 20% of stage height (replacing the previous downward offset).
- Ground lightning remains fixed in the world and does not track the player.
- The four supplied electricity frames are alpha-cropped and normalized to a consistent canvas to remove excessive transparent margins.
- Player electricity overlay is enlarged to wrap around the full character, has an explicit high stacking order, and follows the player during knockback.
- Electricity animation and hit-stun end together when player control returns (650 ms).
- Fixed lightning hit-test player center calculation to use the hero/world bounding rectangles.
