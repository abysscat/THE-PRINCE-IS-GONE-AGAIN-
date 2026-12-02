# Chapter 1 Enemy 2 / Enemy 4 unified sprite canvas fix（2026-11-03）

## Root cause
The new source images for both enemies are consistently 300×300, but the project still contained two legacy per-pose CSS transforms from the earlier non-square files: Enemy 2 hit was widened to 1.337× and Enemy 4 attack was compressed to 0.722× with an extra horizontal translation. The sprite URLs also had no asset revision, so browsers could continue using the older cached files.

## Changes
- Removed the Enemy 2 hit-only 1.337 scale.
- Removed the Enemy 4 attack-only 0.722 scale and translate.
- Applied one shared render box and bottom anchor to every sprite state for Enemy 2 (shield/heavy) and Enemy 4 (archer).
- Preserved transform-based idle/attack/hit animations; only independent legacy `scale` and `translate` properties are reset.
- Added `?v=20261103-ch1-enemy2-enemy4-canvas300` to all Chapter 1 Enemy 2 / 4 sprite URLs to invalidate old cached images.
- Updated stylesheet cache versions.

## Scope kept unchanged
Enemy container dimensions, collision, AI, HP, damage, attack cooldown/range, spawn logic, and other enemies are unchanged.

## Verification
All Enemy 2 and Enemy 4 source WebP files were inspected and are 300×300. JavaScript syntax, CSS structure, sprite-path mapping, and ZIP integrity should be checked before delivery. A manual in-browser gameplay pass is still required for final visual confirmation.
