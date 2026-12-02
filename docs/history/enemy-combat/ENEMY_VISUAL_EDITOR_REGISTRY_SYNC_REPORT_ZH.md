# ENEMY VISUAL EDITOR V1.8 × Enemy Registry V2 同步修正報告

日期：2026-11-09

## 修正目的

讓 `ENEMY VISUAL EDITOR · V1.8` 與 `Enemy Registry V2` 共用同一批 Enemy ID、Chapter 分類、名稱及動作素材。修正前 V1.8 使用固定 `TARGETS` 陣列，新建的 `chapter4_enemy_12` 不會自動出現在 V1.8。

## 已修改

1. V1.8 以 `prince-game.enemy-registry.v2` 為主要資料來源，並合併 `window.PRINCE_ENEMY_REGISTRY` 及 Registry Seed；按 Enemy ID 去重，舊版固定 TARGETS 保留為相容資料來源。
2. Registry 內每個敵人的動畫動作轉成 V1.8 的可編輯 Pose。多影格 `walk` 會拆成 `walk1`、`walk2`……，維持 V1.8 原有逐動作調整模式。
3. V1.8 顯示 Registry 名稱、Chapter 及最新動作素材；PNG／WebP 的 `asset://` 素材透過共用 IndexedDB Asset Loader 解析。
4. Registry 新增、修改名稱、Chapter、動畫或素材後，V1.8 可透過 Storage Event／BroadcastChannel 更新；開啟 V1.8 時亦會重新整理 Registry。
5. V1.8 的基本倍率、X／Y 偏移、逐 Pose 倍率／偏移，以及攻擊視覺參數會寫回同一 Registry record 的 `visualConfig`。
6. Enemy Registry 顯示已同步的 V1.8 視覺設定；Registry 動作 Size／X／Y 修改亦會更新共享 `visualConfig`。
7. Registry 儲存時會合併其他分頁較新的 `visualConfig`，避免另一分頁的舊記憶體資料覆蓋 V1.8 設定。
8. Registry／Runtime／V1.8 會合併 localStorage、可攜式 Registry JS 及 Seed 資料，避免本機清單為空時忽略可攜式資料。
9. 更新開發版及 Chapter 4 頁面的 V1.8 script cache token，避免瀏覽器使用舊版固定清單快取。

## 保留項目

- 舊版 `js/enemy-visual-config.js` 檔名不變。
- 舊版 `window.ENEMY_VISUAL_CONFIG` 全域變數不變。
- 舊版 `schemaVersion: 2` 格式不變。
- V1.8「匯出設定 JS」仍輸出 `enemy-visual-config.js`，舊 Runtime 相容流程保留。
- 未改寫舊有 Chapter 4 戰鬥、碰撞、HP 或 AI 邏輯。

## 驗收結果

| 測試 | 結果 | 證據／說明 |
|---|---|---|
| 動態發現 `chapter4_enemy_12` | PASS | Registry → V1.8 單元測試 |
| Chapter 與名稱同步 | PASS | 測試 Chapter 4 及 Registry 名稱更新 |
| Normal／Attack／Walk1／Walk2 映射 | PASS | 測試動作清單 |
| Registry animation Size／X／Y 匯入 V1.8 | PASS | 測試 Normal 125%、X 3、Y -4 |
| V1.8 visualConfig 回寫 Registry | PASS | 修改 base scale 後讀回 Registry |
| Registry visualConfig 更新後刷新 V1.8 | PASS | 測試 scale 及名稱重新讀取 |
| 可攜式 Registry 與空白 localStorage 合併 | PASS | 單元測試 |
| 修改後 JS 語法檢查 | PASS | `node --check` 四個 JS |
| HTML 基本解析 | PASS | 全工程 HTMLParser |
| Editor 路徑 JS 引用 | PASS | index_Enemy Editor、Chapter 4 Start／Test、Enemy Library 無缺少引用 |
| 瀏覽器實際 UI 及跨分頁操作 | BLOCKED | Chromium 導覽 localhost 回傳 `ERR_BLOCKED_BY_ADMINISTRATOR`，無法在本執行環境完成畫面驗收 |

## 使用方式

1. 使用同一瀏覽器設定檔及同一 localhost 來源啟動工程；建議執行 `START_LOCAL_SERVER.bat`。
2. 開啟 `enemy_library_v2.html`，新增／修改敵人並儲存。
3. 開啟 `index_Enemy Editor.html` 或 Chapter 4 頁面，按 `2` 開啟 V1.8。
4. 選擇 Chapter 4，應能看到新 Enemy ID 及 Registry 中已有的動作圖片。
5. 在 V1.8 調整 Size／X／Y 後，資料會同步保存至 Registry record 的 `visualConfig`。
6. 如需維持舊版 Runtime 的可攜式設定檔，仍請匯出 `enemy-visual-config.js`，覆蓋工程 `js/enemy-visual-config.js`。
7. 若素材使用 `asset://`，它仍依賴本機 IndexedDB；換電腦或瀏覽器時，請從 Enemy Library 匯出素材 ZIP，將 `js/enemy-registry.js` 與 `images/enemies_v2/` 放回工程相同路徑。

## 尚未宣稱完成

本次同步邏輯及靜態／單元測試通過，但執行環境封鎖 localhost 瀏覽器自動化，因此尚未完成實際 Chrome 畫面驗收。這份修正不代表自訂 Enemy 的正式戰鬥 AI 已全部接通；該項目仍依原 Phase 1 狀態處理。
