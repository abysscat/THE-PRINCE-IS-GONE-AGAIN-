# 第四章直接啟動與讀取修正（2026-11-06）

## 已修正

1. `stage_editor.html` 現在會先載入 `js/prince-stage-config.js`，`js/stage-editor.js` 會複製內建工程，不再每次都只建立空白 Stage 1。
2. 新增 `chapter4_start.html`，預設直接進入目前工程的 `chapter4_stage2`。上方仍可切換 Chapter 4 Stage 1／Stage 2，也可開啟 Stage Editor。
3. `chapter4-stage-runtime.js` 支援 `?stage=chapter4_stage1`／`?stage=chapter4_stage2`，並讀取 `ENEMY_VISUAL_CONFIG.entries.chapter4_enemy_1` 的基本倍率與各動作倍率／位置。
4. `index_Enemy Editor.html` 的快速開始區加入 Chapter 4 入口，原本的 CH4 快捷連結亦改為直接進入 `chapter4_start.html`。
5. Enemy Visual Editor 加入 Chapter 4 分頁，提供 `chapter4_enemy_1` 的 normal、idle（死亡）、attack、hit、walk1–4 素材預覽及每張圖片調整。
6. 修復 Stage 工程引用但 ZIP 缺少的 61 個圖片路徑。Stage 1／Stage 2 的背景及平台素材現已放回工程相對路徑。

## 資源補回說明

- Chapter 4 Stage 1 背景使用專案內既有的 `images/chapter4/bg1_test.webp`。
- Chapter 4 Stage 2 背景使用專案內既有的 `images/chapter4/bg/bg2.webp`。
- 原本的 `images/chapter4/platform_fixed_05.webp` 是全透明空白圖，因此 Stage 1 相關引用以現有木橋平台圖補位；Stage 2 相關引用以現有冰雪平台圖補位。日後如有正確的 `platform_fixed_05` 原圖，可再替換對應 `images/stage_platforms/...` 檔案，不需改動 Stage 座標或碰撞資料。

## 驗證

- JavaScript 語法檢查：通過（`stage-editor.js`、`enemy-visual-editor.js`、`chapter4-stage-runtime.js`）。
- Chapter 4 Stage 工程路徑檢查：173 項引用，缺失 0 項。
- Stage 1：44 個平台、4 個敵人；Stage 2：32 個平台、13 個敵人。
- 本環境的 Chromium 導覽被執行環境政策阻擋，未能完成真實瀏覽器畫面／手感測試；請在本機 Chrome 開啟 `chapter4_start.html` 再確認實際遊玩體驗。
