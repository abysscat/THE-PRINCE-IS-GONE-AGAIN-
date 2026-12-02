# Chapter 4 敵人戰鬥手感對齊 Chapter 1–3

日期：2026-11-09  
基礎版本：`prince_game_CH4_ENEMY5_BARREL_PROJECTILE_FIX.zip`

## 檢查發現

Chapter 4 使用 Canvas 獨立 Runtime（`js/chapter4-stage-runtime.js`），Chapter 1–3 則由主線 `js/game.js` 管理。兩套 Runtime 的敵人戰鬥流程原本沒有完全對齊：

1. Chapter 4 `damageEnemy()` 只扣 HP、短暫設定 `hit` pose 和 flash，沒有像主線一樣依槍刺／盾擊／特殊技把敵人實際擊退。
2. Chapter 4 `updateEnemy()` 沒有檢查敵人受擊硬直時間；敵人即使正在顯示 Hit 動作，AI 仍會繼續追近或攻擊。
3. Chapter 4 沒有移植主線 `keepHeroAndEnemyApart()` 的地面普通敵人防重疊處理，因此敵人與玩家可能互相穿進身體。
4. `attackMode: 3` 原本使用較遠的 `attackRange` 作追近停止距離，但實際近戰扣血要求小於 `meleeRange`。部分敵人因此會停在近戰攻擊距離以外，無法像 Chapter 1–3 一樣貼近玩家接觸及攻擊。

## 本次修正

### 1. 玩家打中敵人時的回饋

- 槍刺：敵人向受擊反方向擊退約可視視窗寬度 5%。
- 盾擊／空中盾擊：擊退約 8%。
- 特殊技能：擊退約 11%。
- 女神大絕：擊退約 3.5%。
- 顯示 300ms Hit 姿勢及與主線相近的短暫白閃、傾斜／回彈視覺。
- 敵人擊退座標會限制在所屬平台範圍內，不會因受擊被推離地圖或平台。

### 2. 連擊硬直

- 每隻敵人獨立計算連擊。
- 1,100ms 連擊時間窗內，每第二次命中觸發 260ms AI 硬直。
- 硬直期間暫停追近及攻擊；移動平台仍會繼續帶動敵人，敵人腳底仍保持平台對齊。
- 數值與 `js/game-tuning.js` 的 `enemyHitStun`（1100ms／260ms）一致。

### 3. 玩家與敵人的身體距離

- 只處理地面、同一平台的普通敵人。
- 玩家向敵人前進時，會停在安全距離，避免穿過敵人。
- 玩家沒有向前推進時，敵人會讓開至安全距離。
- 空中、衝刺、玩家受擊擊退期間及 Boss 不套用此普通敵人避讓，避免干擾特殊戰鬥。

### 4. 修正近戰 AI 距離

- `attackMode: 3` 現在追近至身體安全距離，進入主線式近戰範圍後執行近距離攻擊。
- `attackMode: 1` 的地面攻擊流程保留。
- `attackMode: 2` 的遠距離投射物流程保留，包括 Enemy 5 酒桶投射物。

## 修改檔案

- `js/chapter4-stage-runtime.js`：敵人受擊、硬直、擊退、身體避讓、近戰追近距離。
- `chapter4_start.html`：更新 Runtime cache-buster。
- `chapter4_stage_test.html`：更新 Runtime cache-buster。
- `tests/chapter4-enemy-combat-parity.test.cjs`：新增戰鬥手感與碰撞輔助邏輯測試。
- `DEVELOPMENT_CHANGELOG.md`、`PROJECT_VERSION_MANIFEST.json`：更新版本紀錄。

`js/game.js`、`js/enemies.js`、`js/player.js`、前三章主線攻擊及 AI 程式均未修改。

## 驗收狀態

- Chapter 4 Runtime JavaScript 語法：PASS。
- 專用單元測試：PASS（擊退比例、Hit pose、二連擊硬直、身體避讓、近戰接觸距離）。
- Enemy 5 酒桶路徑回歸測試：PASS。
- 兩個 Chapter 4 HTML 入口解析及 Runtime 版本引用：PASS。
- Chapter 1–3 主線核心程式未修改：PASS。
- ZIP 解壓完整性：以交付包最終檢查為準。
- 瀏覽器實際操作／完整遊玩：NOT TESTED。Headless Chrome 在目前執行環境啟動逾時，故不宣稱已完成實際畫面驗收。

## 本機測試方式

1. 用 `START_LOCAL_SERVER.bat` 啟動本機伺服器。
2. 開啟 `chapter4_start.html` 或 `chapter4_stage_test.html`。
3. 使用 `attackMode: 3` 的普通敵人測試貼近及近戰攻擊。
4. 分別用槍刺、盾擊、特殊技能及 Q 大絕命中敵人，檢查擊退幅度、Hit 動作及閃白。
5. 在 1.1 秒內連續命中同一敵人兩次，檢查 260ms 追擊／攻擊硬直。
6. 讓敵人追近玩家，確認兩者不會穿模。
7. 另測 `attackMode: 1` 地面攻擊及 `attackMode: 2` Enemy 5 酒桶投射物，確認舊專屬攻擊未受影響。
