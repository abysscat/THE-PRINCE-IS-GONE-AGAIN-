# Stage Editor V1.3.2 修正紀錄

1. **JS 匯出會帶平台圖片**：`prince-stage-config.js` 內的 `assetLibrary[]` 會包含每張已載入素材的 `dataUrl`，原有相對路徑仍保留。將 JS 放入 `js/` 後，第四章測試頁會優先使用嵌入圖片，不會再因缺少 `images/stage_platforms/` 資料夾而變成預設灰色平台。
2. **遊戲畫面不顯示編輯標線**：第四章 runtime 不再繪製平台紅／綠輔助線、自訂紅色落腳線、出口框、開始點和轉場點標記；碰撞與轉場邏輯不變。
3. **移除操作說明面板**：Stage Editor 右側只保留物件清單及屬性設定。右欄可獨立捲動，設定欄不會被操作說明面板覆蓋。

## 使用
- 在 Stage Editor 完成平台圖片設定後按「匯出 JS」。
- 將 `prince-stage-config.js` 覆蓋放到專案 `js/` 資料夾。
- 開啟 `chapter4_stage_test.html`。
- 編輯畫布仍會顯示碰撞標線；正常遊戲測試畫面則不會顯示這些輔助線。
