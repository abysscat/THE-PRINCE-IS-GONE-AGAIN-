# Chapter 4 Stage 4 圖片連結修復記錄（2026-11-28）

## 已修復
- 保留 Stage 4 原有 `asset_113`–`asset_125` 素材 ID、`imageSrc` 相對路徑與平台物件設定，避免破壞 Stage Editor 以原路徑為鍵值的 IndexedDB 圖片快取。
- 在專案內補回 Stage 4 缺少的實體檔案：固定平台各自的 `asset_113...` 至 `asset_120...` 路徑、移動平台 `asset_125_stage_bg2_platform_03.webp`，以及背景素材庫 `asset_112_cheapter4_bg4.webp`。
- 移動平台使用工程內已存在且可正常解碼的 `asset_50_stage_bg2_platform_03.webp` 作為同名來源；`asset_117` 亦補上對應的現存 `platform_fixed_03.webp` 原圖。
- 同步 `js/prince-stage-project.json` 與 `js/prince-stage-config.js`，工程 JSON 現在包含完整 Chapter 4 Stage 1–5，而不再停留於舊的 Stage 1–3 快照。
- 沒有修改 Stage 4 平台座標、尺寸、移動路線、碰撞厚度、Boss 設定，也沒有修改 Stage 1–3 的關卡物件。

## 固定平台原圖的限制
`images/chapter4/bg/asset_42_platform_fixed_05.webp` 在這份上載 ZIP 內只有 134 bytes；檢查尺寸為 364 × 105，Alpha 全通道為 0（完全透明）。因此新補齊的 `asset_113...` 至 `asset_120...` 實體檔是路徑佔位來源，並非原始美術像素。沒有擅自用別張平台圖取代。

Stage Editor 會從 IndexedDB `PrinceStageEditorAssets` 按原路徑恢復使用者先前上載的圖片。本次特意保留了原來路徑及資產 ID：請在**曾經編輯 Stage 4 的同一瀏覽器／同一個本機網站來源**開啟修復版，讓它有機會讀回原先快取的原圖。若該瀏覽器快取也已清除，則這份 ZIP 本身沒有足夠的固定平台像素可供還原，仍需原始圖片或從原瀏覽器匯出的資源 ZIP。

## 驗證
- Stage 4 背景存在。
- Stage 4 的 26 個平台物件所引用的圖片路徑均可在專案資料夾找到。
- `stage-editor.js`、`chapter4-stage-runtime.js`、`prince-stage-config.js` 語法檢查通過。
