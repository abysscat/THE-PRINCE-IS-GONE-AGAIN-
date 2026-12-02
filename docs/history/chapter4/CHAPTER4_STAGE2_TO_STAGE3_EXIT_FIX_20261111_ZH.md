# Chapter 4 Stage 2 → Stage 3 出口轉場修正

日期：2026-11-11

- Stage 2 (`chapter4_stage2`) 的 `exit_1` 現在明確指向 `chapter4_stage3`。
- `targetTransitionId` 設為 `transition_1`。
- Stage 3 新增 `transition_1`，位置與現有 `playerStart` 對齊（X=353、Y=1689），面向右方。
- 同步更新 `js/prince-stage-config.js`（遊戲執行設定）及 `js/prince-stage-project.json`（Stage Editor 工程資料）。
- 更新 HTML 中 Stage config 的版本查詢字串，避免瀏覽器沿用舊快取。
- Runtime 原有 `checkStageExit()` 已是玩家碰到出口範圍即自動觸發，不要求按鍵；本次不改動其他關卡或戰鬥邏輯。

驗證：檢查 Stage 2 出口的目的 Stage／轉場 ID 均能對應 Stage 3 的轉場點；背景資源檔 `images/chapter4/backgrounds/cheapter4_bg3.webp` 存在。
