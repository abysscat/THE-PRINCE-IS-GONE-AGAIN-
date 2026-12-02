# Chapter 4 C 技能卡死修正（2026-11-14）

## 問題原因
上一版移除額外殘影／速度線／衝擊環繪圖時，遺漏 `currentAlpha` 的定義，但繪圖函式仍使用該變數。按下 C 技能後，Canvas 動畫繪圖觸發 `ReferenceError`，導致遊戲畫面更新中斷。

## 修正
- 恢復 `currentAlpha`：第 1 格直接顯示，其後影格按交接進度淡入。
- 更新 Chapter 4 兩個入口頁的 Runtime 版本字串，避免瀏覽器沿用舊快取。
- 更新對應自動測試的版本檢查。
- 不改 C 技能 MP、傷害、冷卻、按鍵及 Q 絕招設定。

## 驗證
- `node --check`：頂層 `js/*.js` 語法檢查通過。
- `node --test tests/*.test.cjs`：25/25 通過。
- 瀏覽器實際操作尚未在此環境完成；請以本 ZIP 開啟 `chapter4_start.html` 後實測 C 技能。
