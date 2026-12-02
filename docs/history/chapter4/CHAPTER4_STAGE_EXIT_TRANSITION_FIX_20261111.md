# Chapter 4 Stage Exit Transition Fix — 2026-11-11

## Root cause
- In `js/stage-editor.js`, changing an exit's `targetStageId` explicitly cleared `targetTransitionId`.
- The runtime required an exact matching `targetTransitionId`; when the editor user selected only the destination Stage, the exit could remain configured with an empty transition ID and was rejected.

## Fix
- Selecting a destination Stage now automatically selects its first configured transition point.
- Runtime fallback: explicit transition ID -> first destination transition point -> destination `playerStart`.
- Disabled exits (`enabled === false`) are ignored; exit dimensions receive safe positive defaults.
- The Stage 2 / Stage 3 exit and arrival-point data are synchronized between `prince-stage-config.js` and `prince-stage-project.json`.

## Intended flow
`chapter4_stage2` exit `exit_1` -> `chapter4_stage3` transition `transition_1` (fallback to `playerStart` if no transition exists).

## Validation
- `node --check js/stage-editor.js`: passed.
- `node --check js/chapter4-stage-runtime.js`: passed.
- Bundled Stage config: Stage 2 exit destination exists; Stage 3 has `transition_1` and `playerStart`.
- This is a code/static configuration validation; final in-browser playthrough should still be checked in the user's browser.
