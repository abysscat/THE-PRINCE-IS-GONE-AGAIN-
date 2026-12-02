# Boss Skill Size Control V2（2026-12-02）

## 修正內容
- 停用 Boss Editor、Enemy Visual Editor、Stage Editor 對絕招尺寸的自動乘算。
- 每招只保留 `bossEditorSizeMultiplier`；每格只保留 `frames[].scale`。
- Editor 與主遊戲均使用 `baseHeroHeightPx × bossEditorSizeMultiplier × frame.scale`，寬度再乘 `frame.aspectRatio`。
- Editor 的 fitScale 只用於把預覽放進預覽框，不會寫入 JSON，也不會傳到 Runtime。尺寸讀數同時顯示實際 Runtime px。
- `boss-skill-config-data.js` 是主遊戲載入的 Runtime 鏡像；`boss-skill-config.json` 已同步為同一份內容，避免 Editor 與正式遊戲讀取不同數值。
- 保留 Runtime 原有五招的逐格 scale、aspectRatio、centerX、offsetX、offsetY、傷害、範圍、冷卻、音效及震動設定。

## 操作
在 Boss Skill Editor 直接調整「Editor 綜合尺寸倍率」控制整招，再調整每格「大小倍率」控制單格。匯出主遊戲同步套件後，覆蓋 `js/boss-skill-config-data.js` 即可更新正式遊戲。
