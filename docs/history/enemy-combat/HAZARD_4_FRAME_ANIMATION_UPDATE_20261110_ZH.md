# Stage Editor：Hazard 四格動畫更新（2026-11-10）

## 功能
- Hazard 外觀支援 4 張圖片循環播放，預設每幀 120 ms。
- 可從 Hazard 屬性一次上載 4 張圖片；程式按檔名數字順序排序（建議命名 `hazard_01`、`hazard_02`、`hazard_03`、`hazard_04`）。
- 亦可在 Hazard 屬性中，從目前 Chapter 的 Hazard 圖片庫逐格指定／替換第 1–4 幀。
- 每幀圖片存入 `images/chapterN/bg/`，並納入 Stage Editor 的 JS 路徑匯出、工程 JSON 及資源 ZIP。
- `animationFrameMs` 可在 50–1000 ms 之間調整。
- 動畫只改變視覺圖片；Hazard 的 X/Y、傷害寬高、damage 和 cooldownMs 判定保持獨立。
- 遊戲畫面只顯示 Hazard 圖片，不顯示傷害判定框。

## 舊工程相容
- 舊版只有 `imageSrc` / `hazardImageAssetId` 的 Hazard 仍能顯示原本單張圖片。
- 匯入舊工程時自動轉成第 1 幀，其餘三幀留空；不會刪除舊圖片或改變傷害設定。
- 匯出資料新增 `hazardImageAssetIds`、`imageFrames`、`animationFrameMs`，工程 schemaVersion 更新至 11。

## 驗證
- `stage-editor.js` 通過 Node.js 語法檢查。
- `chapter4-stage-runtime.js` 通過 Node.js 語法檢查。
- 檢查每幀圖片路徑輸出及 ZIP 素材收集均使用 `assetLibrary` 登錄路徑；四張幀圖均會被收集到 chapter 專屬 `bg/`。
