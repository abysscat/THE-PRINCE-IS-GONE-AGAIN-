# Gameplay HUD Standardization — 2026-11-23

The Stage Editor's **Directly Test Chapter 4** action opens `chapter4_stage_test.html`. Its gameplay HUD dimensions and responsive breakpoints are the reference for the shared in-game HUD.

Applied the same HUD sizing and anchors to `index.html`, `index_Enemy Editor.html`, `chapter3_start.html`, `chapter3_boss_test.html`, `chapter4_start.html`, `chapter4_stage_test.html`, and `chapter4_platform_test.html`.

Key correction: removed the index-only `vw`-scaled profile / portrait / text / pause sizing that was enlarging these elements relative to the Stage Editor test view. Added `styles/shared-game-hud.css` as the final gameplay stylesheet so each page uses the same fixed Stage Editor values and matching 760px / 430px mobile breakpoints.

Right HUD order is standardized as: stage counter + pause, music, clue count, skill collection. Bottom controls use the same margins, gaps, and button-size rules. Boss HP uses the same bottom-center anchor and 700px maximum width. Skill logic and game combat code are not changed by this UI-only patch.
