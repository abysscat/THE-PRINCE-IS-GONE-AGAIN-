# Chapter 4 Enemy 12 Runtime 圖片接通紀錄

## 修正內容
- `js/enemy-registry-v2-runtime.js`：讀取 V2 Registry、選擇動作影格，並支援 IndexedDB `asset://` 圖片解析及 DOM `<img>` 圖片解析。
- `js/chapter4-stage-runtime.js`：不再把 Registry 中有效的 `chapter4_enemy_N` ID 強制回退成 Enemy 1；支援 Canvas Runtime 讀取 IndexedDB Blob URL 或匯出的相對圖片路徑。
- `js/enemies.js`：主遊戲 DOM Sprite resolver 支援 V2 Chapter 4 動作影格。
- `js/enemy-registry.js`：加入可攜式 Registry 入口；Enemy Library、Stage Editor 及遊戲頁可以讀取匯出的 Registry。
- `js/enemy-library-v2.js`：在新的瀏覽器來源沒有 LocalStorage 時，可從匯出的 `PRINCE_ENEMY_REGISTRY` 還原資料。
- `index.html`、`index_Enemy Editor.html`、`enemy_library_v2.html`、`stage_editor.html`、`chapter4_start.html`、`chapter4_stage_test.html`：按正確順序載入 Registry JS、Seed 及 Bridge。

## 建議使用流程
1. 解壓修正版 ZIP。
2. 如需使用 localhost，雙擊 `START_LOCAL_SERVER.bat`，保持命令視窗開啟，所有 Editor／遊戲頁都由同一個 `http://127.0.0.1:8000/` 來源開啟。
3. 在原本建立 Enemy 12 的瀏覽器來源，先於 Enemy Library V2 按「匯出 Enemy Library ZIP」。
4. 將 Enemy Library ZIP 內的 `js/enemy-registry.js` 覆蓋到本工程 `js/`，並把 `images/enemies_v2/` 合併到本工程 `images/`。這一步會把原本只存在 IndexedDB 的圖片變成可攜式檔案。
5. 在 localhost 來源開啟 `enemy_library_v2.html`，確認 `chapter4_enemy_12` 已出現並有圖片；再開啟 `stage_editor.html`。
6. 確認 Stage 的 Enemy Placement 使用 `chapter4_enemy_12`，按「測試 Chapter 4」按鈕。這個按鈕會把目前 Stage Editor 的關卡資料傳給測試頁。
7. 正式 Chapter 4 由 `chapter4_start.html?stage=<StageID>` 啟動。正式頁讀取工程中的 `js/prince-stage-config.js`，所以如需更新正式關卡位置，先從 Stage Editor 匯出並替換該檔案。

## 重要說明
- IndexedDB / LocalStorage 依網站來源隔離。從 `file://` 改用 `localhost`、不同 port 或另一個資料夾副本時，原本瀏覽器中的資料不會自動搬移；請先匯出 Enemy Library ZIP，再依上面步驟複製 Registry 與圖片。
- 根目錄 `index.html` 是原有 Chapter 1–3 主線 Runtime，本身不載入 `prince-stage-config.js`，也不執行 Stage Editor 的 Chapter 4 關卡。本修正讓它的敵人圖片解析器可以認識 V2 Chapter 4 圖片，但不會令 Stage Editor 放置的位置自動出現在根目錄 `index.html`。Chapter 4 正式遊玩請使用 `chapter4_start.html`；測試請使用 `chapter4_stage_test.html`。
- 新增 Enemy ID 目前沿用 Chapter 4 通用巡邏／追蹤／攻擊 Runtime。Enemy Library 任意自訂 AI Type、專用 Skill1–Skill3、獨立 Projectile 行為及 Boss Phase 未因本修正而全部完成。
- 本修正沒有使用者瀏覽器中的原始圖片 Blob，因此可以驗證程式邏輯及靜態結構，但不能宣稱已在使用者實際素材上完成完整實玩驗收。
