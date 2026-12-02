# Chapter 4 Enemy 12 圖片顯示修正報告

## 問題
Enemy Library V2 已新增 `chapter4_enemy_12`，Stage Editor 也可以在關卡中放置，但 Chapter 4 正式啟動頁及測試頁沒有顯示該敵人的圖片。

## 根本原因
1. Chapter 4 Canvas Runtime 原本只建立 `chapter4_enemy_1` 至 `chapter4_enemy_11` 的內建清單；載入不在清單的 ID 時會回退成 Enemy 1。
2. Enemy Library V2 把使用者匯入的圖片存入 IndexedDB，Registry frame path 會是 `asset://asset_ID`；Chapter 4 Runtime 原本當成普通檔案路徑設定 `Image.src`，無法解析這種 ID。
3. 主遊戲 DOM Sprite resolver 原本沒有讀取 V2 Registry；`index.html` 也未載入 V2 Asset Bridge。
4. LocalStorage / IndexedDB 依網站來源隔離。若 Enemy Library、Stage Editor、正式頁及測試頁分別以不同 file URL、不同資料夾副本或不同 localhost port 開啟，頁面無法共用剛匯入的圖片資料。

## 修正內容
- Registry Bridge 增加動作影格選擇及 `<img src="asset://...">` 非同步解析。
- Chapter 4 Canvas Runtime 接受任意 `chapter4_enemy_N` Registry ID，不再將未知 ID 改成 Enemy 1。
- Chapter 4 Canvas Runtime 使用 IndexedDB Blob URL 載入使用者匯入的圖片。
- Chapter 4 Runtime 讀取 Registry 中的 HP、傷害、移動速度、偵測距離及攻擊距離作為 Stage 未覆寫時的預設值。
- 新增動作影格的 Normal / Idle / Walk / Attack / Hit / Death 選擇與非循環動畫影格時間處理。
- 主遊戲 Sprite resolver 支援 V2 Chapter 4 圖片路徑。
- `index.html`、`index_Enemy Editor.html`、`chapter4_start.html`、`chapter4_stage_test.html` 均按正確順序載入 Registry Seed / Bridge。
- 新增 `START_LOCAL_SERVER.bat`，讓所有頁面使用同一個 localhost 來源。

## 使用方式
1. 先完整解壓本 ZIP。
2. 如需使用 localhost，先在原本建立 Enemy 12 的來源匯出 Enemy Library ZIP，再雙擊專案根目錄的 `START_LOCAL_SERVER.bat`，保持黑色命令視窗開啟。
3. 瀏覽器會打開 localhost 專案目錄；開啟 `index_Enemy%20Editor.html`。
4. 若從舊來源搬到 localhost，先將 Enemy Library ZIP 內的 `js/enemy-registry.js` 覆蓋到工程 `js/`，並將 `images/enemies_v2/` 合併到工程 `images/`；接著開啟 Enemy Library V2，確認 `chapter4_enemy_12` 仍有圖片。
5. 在同一來源開啟 Stage Editor，載入／確認 Stage 中放置的是 `chapter4_enemy_12`。
6. 按 Stage Editor 的「測試 Chapter 4」按鈕，讓測試頁接收目前編輯器中的關卡資料；正式 Chapter 4 可由 `chapter4_start.html?stage=<StageID>` 啟動。正式頁使用匯出的 `js/prince-stage-config.js`。

## 未完成範圍
- 根目錄 `index.html` 是現有 Chapter 1–3 主線 Runtime，本身不載入 `prince-stage-config.js`，也不執行 Stage Editor 的 Chapter 4 關卡。本修正讓它的圖片解析器認識 V2 登記的 Chapter 4 圖片，但不會令 Stage Editor 放置的 Chapter 4 敵人自動出現在根目錄 `index.html`。Chapter 4 請使用 `chapter4_start.html` 或 `chapter4_stage_test.html`。
- 新增 Enemy ID 沿用 Chapter 4 現有通用 AI / 戰鬥機制；自訂 AI Type、專用 Skill1–Skill3、特殊 Projectile 行為及 Boss Phase 並未在本修正中全面實作。
- IndexedDB 內的圖片不會被直接複製進 ZIP。若要把工程搬到另一部電腦／另一個 localhost 來源，須用 Enemy Library 匯出素材 ZIP，並將相對路徑圖片及 `enemy-registry.js` 匯入／部署到遊戲專案。
