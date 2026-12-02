# Chapter 3 Boss – Spider-style player tracking update (2026-10-30)

## Tracking changes
- Replaced the Chapter 3 Boss combat movement with a live player-position tracker patterned after Chapter 2 Spider Boss handling.
- The Boss re-reads the player center each update, adjusts its facing continuously, and chases a moving player while preserving a defined attack distance.
- The Chapter 3 40% tentacle-clear and 20% mixed-mode return walks now track the player's live position instead of moving to a fixed X coordinate.
- Direction is no longer forced by static intro/return CSS overrides; it follows the per-frame facing state.
- Chase speed uses the configured generic enemy approach speed (default 0.15 px/ms); return approach uses 0.24 px/ms, matching the Spider Boss return movement speed.

## Final ultimate control timing
- The 5-second 10% HP countdown remains fully playable: the player may move, jump, attack, and use skills.
- At the exact end of the 5-second countdown, player movement/jump/skill input is locked and the full-screen lightning sequence begins.
- The four full-screen attack frames play before the lightning hit reaction.
- The player hit reaction is shown for 460 ms; only after that does the game set player HP to zero and show the black death screen.
- Damage to the Chapter 3 Boss is blocked once the full-screen lightning sequence begins, including during the hit/blackout transition.

## Validation
- JavaScript syntax check with Node.js.
- Required final-ultimate image assets and stylesheet references checked.
- ZIP integrity checked after packaging.
- Real browser gameplay testing has not been performed in this environment.
