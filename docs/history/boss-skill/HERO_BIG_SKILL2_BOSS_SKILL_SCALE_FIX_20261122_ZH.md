# hero_big_skill2 Boss 專屬技能比例修正（2026-11-22）

## 問題
Boss 技能共用同一組 `hero_big_skill`／聖槍比例表，導致裝備「萬毒蛛域」播放 `hero_big_skill2/1–7.webp` 時逐格縮放不正確。

## 修正
- `hero_big_skill2` 改用第四章原有 C 技能的 `SPECIAL_STAND_FRAME_ANCHORS.visibleScale` 比例：`[1, 329/394, 329/458, 329/458, 329/458, 329/458, 329/458]`。
- `hero_big_skill` 保留原本聖槍參考比例，不互相覆蓋。
- 技能動畫仍按原有 7 格、每格 120ms 播放；技能傷害、範圍、冷卻、快捷鍵及收藏系統不變。
- 已更新所有載入 `js/game.js` 的 HTML 快取版本。

## 驗證
- Node.js 語法檢查及針對 hero_big_skill2 比例的回歸測試。
- 檢查 1–7.webp 素材存在且圖片可解碼。
- 本次未在真實瀏覽器中進行人工操作錄影驗收。
