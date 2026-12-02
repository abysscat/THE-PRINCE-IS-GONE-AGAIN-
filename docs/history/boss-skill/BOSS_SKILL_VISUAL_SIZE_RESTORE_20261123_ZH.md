# Boss 絕招尺寸恢復檢查報告（2026-11-23）

## 檢查結論

Index UI 重寫版移除了 `game-ui.css` 尾段的 Boss 技能專用圖片繪製規則，但 `game.js` 仍保留每格動畫的 `--boss-skill-frame-height`、`--boss-skill-center-x`、`--boss-skill-scale`、`--boss-skill-flip` 計算。

失去專用規則後，`#heroSprite` 回落到 `06-alignment-and-fixes.css` 的一般角色樣式（`height: 100%`），把 Boss 絕招影格壓進普通角色容器，視覺上因此變細／縮小。

## 修正

- 恢復 `#world > .hero.boss-skill-cast #heroSprite` 專用繪製規則。
- 動態使用 `--boss-skill-frame-height`，預設基準為 158px。
- 保留逐格 `--boss-skill-scale`、水平錨點及面向翻轉。
- 不更改 `game.js`、技能傷害、範圍、冷卻、C 鍵或技能收藏功能。
- 不更改 `shared-game-hud.css`，已修好的 Index／Stage Editor UI 保持不變。
- 更新載入網址版本，避免瀏覽器繼續使用舊 CSS 快取。

## 影響範圍

共用 `game-ui.css` 的 Index、Chapter 3 主頁及相關測試入口會恢復技能圖片尺寸；Chapter 4 的 Canvas 技能繪製程式沒有修改。

## 驗收狀態

已完成 CSS 規則存在性、HTML 載入版本、JavaScript 語法、素材路徑及 ZIP 完整性檢查。這些是程式靜態檢查，不等同於真人遊玩中的全流程視覺驗收。
