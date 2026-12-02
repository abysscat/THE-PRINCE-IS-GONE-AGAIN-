# Chapter 4 Enemy 6 腳下攻擊優先及圖片位置微調

## 修改內容
- Enemy 6（attackMode 1）每輪先執行腳下攻擊；完整預警、爆發及淡出階段結束後，才執行普通近距離攻擊。
- 腳下攻擊在觸發時記錄玩家位置。玩家其後移動或跳離原平台，不會取消已觸發的攻擊；判定仍使用首次記錄座標。
- 新增 `groundOffsetX`、`groundOffsetY`，只偏移腳下攻擊圖片；紅色預警位置及傷害判定不受影響。
- Enemy Editor 增加「腳下攻擊圖片位置 X／Y」滑桿（-200 至 +200 px）。
- 其他敵人攻擊模式及其他章節程式未作功能刪除。

## 修改檔案
- `js/chapter4-stage-runtime.js`
- `js/enemy-visual-editor.js`
- `js/enemy-visual-config.js`

## 驗證
已執行 JavaScript 語法檢查及 ZIP 完整性檢查；尚未在實際 Chrome 遊戲中進行人工操作測試。
