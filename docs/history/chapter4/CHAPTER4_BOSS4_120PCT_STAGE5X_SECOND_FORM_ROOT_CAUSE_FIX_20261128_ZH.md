# Chapter 4 Stage 4 冰晶女王：120% × 5x 與第二形態修復報告

## 真正原因

前幾次修正把兩個獨立的尺寸設定混成一個，造成第二形態使用不一致的座標基準：

1. **Boss Editor Size 120%**：Boss Library 的比例設定。
2. **Stage 4 `sizeMultiplier: 5`**：Stage 4 冰晶女王的關卡物件倍率。2026-11-12 的工程修復紀錄已明確記載，這個 5x 是刻意設定，而且要同時作用於圖片繪製尺寸及碰撞寬、高。

其後的錯誤版本移除了 Stage 4 的 5x，並用 `CH4_CRYSTAL_BOSS_LAYOUT_BASE_SIZE = 100` 加上另一個 `bossVisualScale = 1.2`。這令花瓣／核心的圖片尺寸額外放大，但中心位置、花瓣軌道和腳底平台錨點仍按 100 的基準計算。結果就是本體、蓮花花瓣、Layer 7 核心及碰撞定位不再共用同一尺寸座標系，造成截圖中花瓣與核心脫節、第二形態整體位置不對。

## 本次修正

- Boss Library：`chapter4_boss_1.normalSize = 120`、`bossConfig.size = 120`。
- Stage 4 物件：維持 `width = 200`、`height = 200`、`sizeMultiplier = 5`。
- Runtime 統一計算：`200 × 1.2 × 5 = 1200`（乘上 `WORLD_SCALE` 前的寬、高）。同一組 `enemy.w / enemy.h` 供女王本體、第二形態花瓣、Layer 7 核心、背景錨點及碰撞尺寸使用。
- Stage Editor 預覽沿用相同 `120% × 5x` 算法。
- Boss Test 模式沿用 Stage 4 的原始物件尺寸與 5x 倍率。
- 移除獨立 `bossVisualScale`／100 單位佈局補償方式。
- **沒有重排六片花瓣，也沒有改動原有第二形態的幾何公式、40% 開始時序、50% 蓮花組合縮放及最終核心動畫。** 本次版本的 `crystalBossCoreGeometry` 到 `drawCrystalBossEffects` 程式區段與上載工程的原始版本逐字相同。
- 新增瀏覽器資料遷移：舊的 Boss 100% 預設值更新為 120%；Stage Editor 本機草稿中 Stage 4 女王的舊 `sizeMultiplier: 1` 更新為 5。其他自訂 Boss 尺寸（例如 125%）保留，不會被覆蓋。
- 更新遊戲、Stage Editor 及 Boss Editor 的快取版本號，避免舊 JS 繼續生效。

## 驗證

- JavaScript 語法檢查：通過。
- 新增尺寸／遷移／第二形態基準測試：7 項通過。
- 整個工程測試：57/58 通過。
- 剩餘 1 項失敗是原始工程已存在的盾擊／空中 Dash 無敵時間靜態檢查，並非 Boss 4 相關：
  1. ground shield bash and air shield dash use 520ms and 320ms invulnerability。
原有蓮花測試中的 2 秒週期預期已更新為程式實際使用、註解所述的 4 秒（4000ms）旋轉週期；沒有修改遊戲中的蓮花動畫。
- ZIP 完整性：打包後使用 `unzip -t` 檢查。

## 測試方式

1. 解壓縮後，使用 `new_game/START_LOCAL_SERVER.bat` 啟動本機伺服器。
2. 開啟 `chapter4_start.html?stage=chapter4_stage4`，不要使用舊分頁或 `file://` 直接開啟。
3. 按 `Ctrl + F5` 強制更新。
4. 到 Boss 4 的 40% 蓮花階段觀察六片花瓣與 Layer 7；再測試 20% 及 10% 核心階段。

註：本次已完成程式、資料、遷移與自動測試；目前執行環境未能完成互動式瀏覽器全程戰鬥驗收，因此實際畫面仍應以你本機伺服器載入後的遊戲測試為準。
