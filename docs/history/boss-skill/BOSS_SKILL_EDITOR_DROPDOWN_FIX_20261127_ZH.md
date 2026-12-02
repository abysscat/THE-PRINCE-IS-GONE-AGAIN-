# Boss 絕招 Editor 下拉選單修正（2026-11-27）

## 問題
Editor 有定義 `renderSelect()` 產生五招選項，但初次載入、匯入 JSON、重新讀取設定及切換技能後所執行的 `render()` 沒有呼叫 `renderSelect()`。因此 `<select>` 一直是空的，預覽則因 `skill()` 的 fallback 而固定顯示第一招「皇家破盾斬」。

## 修正
- `render()` 一開始呼叫 `renderSelect()`，確保每次切換設定時選單同步。
- `renderSelect()` 只有在選項內容有變更時才重建 `<option>`，播放七格預覽時不會每格重建下拉選單。
- 保留原本五招 ID、JSON 參數、圖片路徑及遊戲程式，不修改任何技能素材或數值。

## 驗證
- JavaScript 語法檢查通過。
- JSON 設定包含 5 招。
- 自動測試確認下拉選單建立 5 個選項，並能逐一選取全部 5 個技能 ID。
