# Chapter 4 Enemy 5 酒桶投射物路徑修正

## 問題現象

在 Stage Editor 更新並重新匯出 `js/prince-stage-config.js` 後，Chapter 4 Enemy 5 攻擊時拋出的素材變成 `normal.webp`，而不是酒桶。

## 根本原因

1. `chapter4_enemy_5` 的 Registry seed 有 `attack`、`hit`、`idle`、`normal`、`walk`，但沒有獨立 `projectile` animation。
2. 舊版 `PrinceEnemyRegistryV2.frameFor(id, 'projectile')` 使用一般姿勢 fallback；找不到 projectile 時會退回 `normal`。
3. Stage Editor 的 `registryFramePath(type, 'projectile')` 使用一般 `frameFor()`，因而把 `normal.webp` 當成 projectile path。
4. Stage Editor 匯出 Stage Config 時把錯誤路徑寫進敵人的 `projectilePath`。
5. Chapter 4 Runtime 會按 `projectilePath` 載入投射物，所以畫面顯示 normal，而不是酒桶。

## 修正內容

- 在 `js/enemy-registry-v2-runtime.js` 新增 `frameForExact()`，只讀取指定動作，不使用姿勢 fallback。
- 在 `js/stage-editor.js` 中，`projectile` 查詢改為 exact lookup。Registry 沒有 projectile 動作時，保留既有敵人定義的 projectile 路徑，不再用 normal 代替。
- 在 `js/chapter4-stage-runtime.js` 加入路徑自我修復：若舊 Stage Config 的 projectilePath 等於該敵人的 normal 圖片，改用 Registry 的明確 projectile 圖片或原有 `*_projectile.webp`。
- 更新 Stage Editor、Chapter 4 start 及測試頁的 script cache-buster，避免瀏覽器繼續使用舊 JS。
- 保留原有 `chapter4_enemy_5_projectile.webp` 酒桶素材及舊 Stage Config 格式。

## 正確路徑

`images/chapter4/enemies/chapter4_enemy_5/chapter4_enemy_5_projectile.webp`

## 測試

執行：

```bash
node tests/chapter4-enemy5-projectile-regression.test.cjs .
```

預期：

- 通用姿勢讀取器仍可對缺少姿勢作一般角色動畫 fallback。
- exact projectile lookup 在沒有 projectile 動作時回傳 null。
- Stage Editor 因而保留 Enemy 5 原本的酒桶路徑。
- 當 Registry 有真正 projectile 動作時，exact lookup 會使用該素材。

## 驗收狀態

- JS 語法檢查：PASS
- Enemy 5 Registry fallback 回歸測試：PASS
- 酒桶素材存在檢查：PASS
- ZIP 完整性：待打包後檢查
- 瀏覽器實際遊戲畫面：NOT TESTED（目前執行環境無法完成瀏覽器 E2E）

## 使用注意

更新後請重新開啟 Stage Editor，重新匯出 `prince-stage-config.js`。舊版 Stage Config 若已保存錯誤 normal 路徑，Chapter 4 Runtime 也會嘗試自動修復；但仍建議重新匯出一次，讓設定檔本身也保持正確。
