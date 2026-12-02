# Chapter 4 Stage 4 冰晶女王尺寸恢復（2026-11-28）

## 修正原因
- Stage Editor 啟動時曾把 `chapter4_boss_1.sizeMultiplier` 強制改成 1。
- Chapter 4 Runtime 曾忽略 Stage instance 的倍率，只採用 Boss Library 基本尺寸。
- 這與 2026-11-12 的 Stage 4 Boss 4 修復紀錄（5 倍體積，圖片與碰撞同步放大）不一致。

## 本次修改
- `chapter4_stage4` 的 `chapter4_boss_1` 在 `prince-stage-project.json` 及 `prince-stage-config.js` 均恢復 `sizeMultiplier: 5`。
- Stage Editor 不再啟動時重設倍率；重新放置冰晶女王時預設 5 倍。其他敵人仍預設 1 倍。
- Chapter 4 Runtime 只對 `chapter4_stage4` 的 `chapter4_boss_1` 套用儲存倍率，並同時放大圖片繪製框及碰撞寬高。其他 Chapter／敵人不受影響。
- Boss Test 模式使用相同倍率。

## 驗證
- 新增 `chapter4-boss4-size-multiplier-regression.test.cjs`，覆蓋雙份 Stage 設定、Editor 保留倍率、Runtime 應用倍率及 Boss Test 模式。
- 未修改 Boss HP、傷害、Phase、技能動畫、音效設定、平台座標或移動路線。
