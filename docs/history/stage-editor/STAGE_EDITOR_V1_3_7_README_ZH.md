# Stage Editor V1.3.7 — 敵人、巡邏路線、關卡出口及路徑式 JS

## 本版新增／整合

### 敵人放置
- Stage Editor 左側「放置敵人」工具可在地圖點擊放置 `chapter4_enemy_1`。
- 放置時會尋找最近的平台，將敵人腳底對齊該平台自訂落腳線；右側可指定所屬平台、大小、面向及 AI 參數。
- 目前 Enemy Library 先提供 `chapter4_enemy_1`。其動畫素材路徑位於 `images/chapter4/enemies/chapter4_enemy_1/`。

### 敵人行走路線
- 選取敵人後，點選「敵人行走路線」工具，再逐點點擊同一平台增加路線節點。
- 路線節點用相對平台的 0–100% X 座標保存，敵人可設定速度、節點停留秒數，以及來回（pingpong）或循環（loop）模式。
- 敵人受指定平台邊界限制；平台是移動平台時，敵人和巡邏路線會隨平台移動。
- 玩家進入警戒範圍時，敵人會暫停巡邏並沿既有路線範圍接近；不會離開指定平台追擊。

### Chapter 4 Enemy 1 攻擊模式
- `chapter4_enemy_1` 的 AI 參考原專案 `chapter3_enemy_1` 鬼魂行為：偵測玩家、同平台接近、1450ms 攻擊冷卻、遠距離慢速高拋物線能量球、近距離攻擊。
- 能量球及貼身攻擊使用原鬼魂相同的跳躍閃避邏輯；貼身攻擊只在玩家落地時命中。
- 敵人圖片目前使用 Chapter 3 Enemy 1 的影格複製作佔位素材，保持獨立的 Chapter 4 檔案路徑；日後替換美術不需改 Enemy Type 或 AI。

### 關卡出口目的地
- Exit 和 Transition Point 是分開的物件。
- Exit 的目的 Stage 下拉會顯示 Stage 名稱和背景檔名，並在屬性欄顯示背景縮圖及路徑。
- 可新增 Stage 並輸入背景路徑，例如 `images/chapter4/bg/bg2.webp`；系統會建立目的 Stage 和 TP1，再將選取的出口連接到該 TP1。
- 目的關卡可有多個轉場點，出口必須明確指定目的 Stage ID 及 Transition ID。

### JS 只含相對路徑
- 「匯出 JS（只含路徑）」會保存 Stage、平台、落腳線、Loop、敵人、巡邏路線、AI 參數及圖片相對路徑。
- 不會把圖片 Base64／Data URL 放進 JS，檔案體積較小。
- 請保留專案 `images/` 目錄與其子資料夾；如需搬移整個工程，使用「匯出資源 ZIP」將 JS、JSON 和圖片一起打包。
- 匯出的 JS 檔名為 `prince-stage-config.js`，放到專案 `js/` 資料夾，供 `chapter4_stage_test.html` 載入。

## 操作
1. 開啟 `index_Enemy Editor.html`，按 `STAGE EDITOR`。
2. 在地圖放置平台並設定紅色自訂落腳線。
3. 選「放置敵人」，選擇 `chapter4_enemy_1`，在平台點擊放置。
4. 選取敵人，再選「敵人行走路線」，逐點加入至少兩個巡邏節點。
5. 在右側調整速度、停留時間、巡邏模式和 AI 數值。
6. 在 Stage 1 放置出口，選目的 Stage；若尚未建立，可輸入下一關背景路徑並按「建立目的 Stage 並自動連接 TP1」。
7. 按「直接測試第四章」即時測試；或匯出 path-only JS 並保留 images 資料夾。

## 本版驗證
- Stage Editor 模擬測試：建立固定平台、放置 `chapter4_enemy_1`、加入兩個路線點、匯出 JS；確認輸出沒有 `data:image`，並包含敵人 sprite 路徑。
- Chapter 4 Runtime 模擬測試：啟動測試頁、接收 Stage Editor 工程、建立敵人設定並執行一個物理／繪圖 frame。
- JavaScript 語法和圖片相對路徑檢查通過。
- 尚未完成真實 Chrome 畫面及實機手感測試。
