# Boss 專屬技能逐格尺寸修正（2026-11-23）

## 修正目標
修復 Index／Chapter 1–3 的 C 鍵 Boss 專屬技能動畫，避免 HUD／game-ui.css 重寫後再次把動畫圖片壓回普通角色容器高度。

## 根本原因與處理
- 過去動畫顯示高度依賴 `styles/game-ui.css` 中的 `#world > .hero.boss-skill-cast #heroSprite` 規則。
- HUD 樣式改版曾刪除或覆寫這條規則，導致圖片退回一般角色的 `height: 100%` 限制。
- 現在改由 `js/game.js` 每一影格直接把 position、width、height、max-width、max-height、object-fit、transform 及 transform-origin 寫到 `#heroSprite`，並使用 inline `!important`。
- 動畫結束或重新開始遊戲時，會清除這些專用 inline 樣式，不污染一般站立、移動、槍刺及盾擊圖片。
- 移除 `game-ui.css` 對 Boss 絕招圖片尺寸的依賴；HUD CSS 可再調整而不會改變 Boss 技能尺寸。

## hero_big_skill（皇家破盾斬）
- 保留聖槍絕招的 158px 基準。
- 保留原本逐格倍率：`[1, 1, 2.325, 2.13, 2.025, 1.80, 1.68]`。
- 原始素材 7 張均為 512×460。

## hero_big_skill2（萬毒蛛域）
- 保留 Chapter 4 的 `SPECIAL_STAND_SOURCE_SCALE = 1.70 / 460` 及原本前景女神錨點。
- 使用實際來源尺寸：第 1 格 512×460；第 2–7 格 834×749。
- 逐格按前景女神高度計算完整圖片繪製尺寸，不把後方替身增加的畫布高度誤當成女神本體高度。
- 以 158px 普通角色基準計算，7 格前景女神可見高度均約 192.1px，逐格差異約 0px（計算值）。

## 檔案變更
- `js/game.js`：改為每格直接套用 inline important 尺寸、定位及翻面；動畫結束／新局開始時清理樣式。
- `styles/game-ui.css`：移除 Boss 動畫尺寸依賴，避免 HUD CSS 再次影響技能圖片。
- `index.html`、`chapter3_start.html`、`chapter3_boss_test.html`、`index_Enemy Editor.html`：更新 game.js 快取版本。

## 驗證
- JavaScript 語法：31 個檔案全部通過 `node --check`。
- `hero_big_skill/skin`：7/7 素材存在，尺寸均為 512×460。
- `hero_big_skill2`：7/7 素材存在；尺寸與各自影格錨點吻合。
- `hero_big_skill2` 前景女神高度計算：7 格均約 192.1px。
- 確認 `game-ui.css` 不再包含 Boss 絕招圖片尺寸規則，尺寸由 `game.js` 逐格直接控制。
- 本次執行環境的 Chromium 本地頁面載入被管理政策阻擋（ERR_BLOCKED_BY_ADMINISTRATOR），因此沒有宣稱完成遊戲內視覺驗收；上述為程式、素材及尺寸計算驗證。
