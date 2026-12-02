# Chapter 4 Stage 4 冰晶女王 1x 尺寸更新

更新日期：2026-11-28

## 設定
- Boss Editor 尺寸：維持 120%。
- Chapter 4 Stage 4 冰晶女王的 `sizeMultiplier`：由 5 改為 1。
- 關卡物件基礎尺寸：維持 200 × 200；Boss Profile 的 120% 仍獨立套用。
- 主遊戲、Stage Editor、Boss Test 使用同一個 1x 關卡倍率。

## 修改項目
- `js/prince-stage-config.js`：Stage 4 冰晶女王倍率改為 1。
- `js/prince-stage-project.json`：同步改為 1。
- `js/stage-editor.js`：新增冰晶女王時預設使用 1x。
- `js/chapter4-stage-runtime.js`：Boss Test 缺省倍率改為 1，圖片和碰撞仍共用同一尺寸計算。
- `js/boss4-size-120-migration.js`：自動把舊瀏覽器草稿中的 Stage 4 冰晶女王 5x 遷移為 1x，同時保留 Boss Editor 120%。
- 相關 HTML 更新快取版本字串，避免瀏覽器繼續讀取舊版 5x 程式。

## 驗證
- JavaScript 語法檢查：通過。
- Stage config JS 與 JSON：Stage 4 冰晶女王 `sizeMultiplier === 1`。
- Boss Editor `normalSize` / `bossConfig.size`：仍為 120。
- 模擬舊瀏覽器草稿遷移：舊 5x → 1x，Boss Editor 100 → 120；通過。
- 第二形態花瓣／核心幾何程式沒有改動；仍使用 Runtime 同一個 `enemy.w / enemy.h` 尺寸基準。

此更新只將 Stage 4 冰晶女王的關卡倍率由 5x 降至 1x，不改 Boss Editor 120%、第二形態花瓣排列、核心座標或技能時序。
