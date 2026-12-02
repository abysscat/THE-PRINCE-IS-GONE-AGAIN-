# Chapter 4 C 技能更新：替身・女神顯現（2026-11-13）

## 招式內容
- 直接取代 Chapter 4 原有 C 特殊技；鍵盤 `C` 及畫面上的特殊技按鈕沿用原入口。
- 使用 `images/hero/hero_big_skill/skin/1.webp` 至 `7.webp`，依序呈現登場、突進、升空蓄勢及金色爆發。
- 七格以交疊淡化和連續縮放銜接，並加入紫金雙層殘影、放射速度線及雙層衝擊環，避免單純硬切圖片。
- 替身從角色身後顯現，再沿施放時鎖定的面向向前突進；移動時不會中途反向。
- 動畫進度以技能剩餘時間計算，暫停及 Boss hit-stop 時會一併停住；命中時間與視覺動畫同步。

## 保留的戰鬥設定
- MP 消耗：30。
- 冷卻：1,200 ms（1.2 秒）。
- 傷害：單次 3 點，於第 5 格開始時判定。
- 命中範圍：沿施放方向的 190 × 138 範圍。
- Q「女神降臨・神聖槍爆」的原有八格動畫、蓄力、音效、傷害及冷卻不作修改；C 只共用圖片檔案，使用獨立動畫時間軸與縮放設定。

## 更新檔案
- `js/chapter4-stage-runtime.js`：正式 Chapter 4 Start 及 Stage Test 共用 runtime。
- `js/chapter4-platform-test.js`：Chapter 4 獨立平台測試 runtime。
- `chapter4_start.html`、`chapter4_stage_test.html`、`chapter4_platform_test.html`：更新 C 按鈕說明及 script cache version。

## 驗證
- 七張 WebP 素材均存在，尺寸均為 512 × 460，RGBA 透明底。
- JavaScript 語法檢查通過。
- 瀏覽器實際遊玩畫面仍需在本機 Chrome 驗收。
