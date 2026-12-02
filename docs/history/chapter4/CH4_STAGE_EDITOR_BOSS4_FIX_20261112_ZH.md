# Chapter 4 Stage Editor / Boss 4 修正紀錄（2026-11-12）

## 本次修改

1. **新增刪除 Stage**
   - 關卡專案面板新增「刪除目前 Stage」。
   - 刪除前會顯示確認視窗。
   - 至少保留一個 Stage，最後一關不可刪除。
   - 刪除後自動切換至相鄰的剩餘 Stage。
   - 清除其他 Stage 中指向已刪除 Stage 的出口及傳送點目的地，避免留下失效連結。

2. **修正匯出 JS 後重新開啟 Stage Editor 的圖片甩圖／遺失**
   - 匯出 JS 前，先把本機已上傳素材寫入 IndexedDB。
   - Stage Editor 啟動時自動恢復 IndexedDB 圖片資料，再繪製平台及場景物件。
   - 圖片素材庫縮圖亦會讀取舊路徑對應的本機圖片資料。
   - JS 仍然只保存相對路徑；跨瀏覽器或跨電腦搬移時，請使用「匯出資源 ZIP」一併帶走圖片檔案。

3. **Boss 4 固定平台限定**
   - Chapter 4 Stage 4 冰晶女王的出生平台必須是固定平台。
   - Boss 跳躍目標只會從 `kind: "fixed"` 的平台選擇。
   - 移動平台不會成為 Boss 的出生位置或跳躍落點。
   - 大型 Boss 的平台邊界會以平台中心可用範圍計算，避免因碰撞寬度大於平台而被錯誤推離平台。

4. **Boss 4 體積 5 倍**
   - 只對 Chapter 4 Stage 4 的冰晶女王設定 `sizeMultiplier: 5`。
   - 角色圖片繪製尺寸及實際碰撞寬、高均放大 5 倍。
   - 不改變 HP、攻擊傷害及技能數值。

## 檢查

- `js/stage-editor.js`：Node.js 語法檢查通過。
- `js/chapter4-stage-runtime.js`：Node.js 語法檢查通過。
- `js/prince-stage-config.js`：Node.js 語法檢查通過，並成功解析 `PRINCE_STAGE_CONFIG` JSON。
- 確認 Stage 4 的 `platform_4` 是固定平台；`platform_12`、`platform_13`、`platform_14` 是移動平台。
- 確認 Stage 4 冰晶女王 `sizeMultiplier` 為 5。

註：目前完成靜態程式與設定檢查；此執行環境的瀏覽器自動化連線受到限制，未能完成實際互動式遊戲測試。
