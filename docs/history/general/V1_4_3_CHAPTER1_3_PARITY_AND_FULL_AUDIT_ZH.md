# Prince Game V1.4.3 — 第四章絕招還原、敵人血條及完整改動稽核

日期：2026-11-06  
對照基準：使用者上載的 `prince_game_STAGE_EDITOR_V1_3_7_ENEMY_PATROL_PATH_JS_20261106.zip`  
本版基礎：先前 V1.4.2，再按原始 V1.3.7 的 Chapter 1–3 設定重新核對與修正。

---

## 1. 這次先修正的兩個問題

### 1.1 第四章絕招與第一至第三章原本設計對齊

V1.4.2 的第四章絕招雖然已經加上 Q 和金焰音效，但它是另一套 Canvas 自訂繪圖；並非完整照搬主線 `game.js` 的設定。另外，V1.4.2 把原本第四章 C 特殊技能改綁到絕招，並刪除了 `specialAttack()`，所以原有 C 技能消失。

V1.4.3 已修正：

- **Q 鍵及聖光技能圖示**：都啟動「女神降臨・神聖槍爆」。圖示不額外印一個 Q 字樣，鍵盤仍可按 Q。
- **保留原本 C 特殊技能**：C 鍵與觸控 C 按鈕仍可施放原有特殊技能；不再被 Q 絕招取代。
- **大絕圖片**：沿用 `images/hero/hero_big_skill/skin/1.webp` 至 `7.webp`，第 8 格回到第 1 格；與原本 `game-settings.js` 的 8 格清單相同。收招後保留最後一格至 1,500ms，配合主線的 `heroActionUntil` 行為。
- **每格尺寸倍率**：沿用原設定 `[1, 1, 2.325, 2.13, 2.025, 1.80, 1.68, 1.00]`，並按主線角色圖片高度設定換算到第四章 Canvas。
- **蓄力時間**：800ms。
- **動畫速度**：每格 130ms。
- **爆發收招時間**：360ms；與主線一致，最後一格動畫會保留至施放後 1,500ms。
- **冷卻時間**：12,000ms。
- **音效**：使用 `holy_flame_charge.ogg` 循環蓄力、`holy_flame_blast.ogg` 爆發；音量分別維持 0.22 和 0.40，與 `ultimate-sound.js` 相同。
- **蓄力與爆發視覺**：保留金色脈動光、角色升起再落下、金色外環／白色內環／琥珀色虛線環及浮動文字。因第四章使用 Canvas，而第一至第三章使用 DOM/CSS，繪製程式不同，但沿用相同圖片、倍率、時間、顏色方向和環形層次。
- **傷害範圍**：沿用主線以玩家左右位置為中心的 ±32% 視窗寬度判定，不再使用 V1.4.2 額外的上下橢圓判定。
- **傷害值**：一般敵人 5；如敵人類型為 `shield`，則為 2.5。
- **命中反應**：敵人短暫受擊／閃光、向外擊退約視窗寬度 3.5%；顯示「神聖爆發！」及連擊數。
- **MP**：命中敵人每隻回復 5 MP，不扣 MP 施放大絕。

### 1.2 恢復第四章原有 C 特殊技能

這項功能在 V1.3.7 原始第四章 Runtime 已存在，V1.4.2 加入 Q 絕招時被不慎取代。V1.4.3 已恢復原本規則：

| 操作 | 原本效果 | V1.4.3 |
|---|---|---|
| C 鍵／C 觸控按鈕 | 消耗 30 MP | 保留 |
| C 技能冷卻 | 1,200ms | 保留 |
| C 技能近距離範圍 | 190 × 138 | 保留 |
| C 技能傷害 | 3 | 保留 |
| Q 鍵／聖光圖示 | 女神降臨・神聖槍爆 | 新增並獨立保留 |

觸控介面現在有獨立 C 技能按鈕（以 C 標記）和聖光絕招圖示，不會共用同一個觸控動作。

### 1.3 第四章 Stage 1／Stage 2 敵人血條

V1.4.2 的 `drawWorld()` 只繪製敵人圖片，沒有繪製敵人名稱或 HP 條；Stage 工程敵人資料也沒有預設 HP 欄位，因此玩家看不到血條。

V1.4.3 已在 Canvas 敵人繪製流程新增：

- 每隻存活敵人頭頂顯示名稱標籤及紅色 HP 條。
- 名稱在上、HP 條在下，兩者均以敵人中心對齊。
- 血條尺寸按實際 Canvas 顯示比例換算，避免縮放後過細。
- 攻擊命中時即時按 `hp / maxHp` 更新血條；敵人死亡後隱藏。
- 若 Stage JSON 有 `maxHp`、`maxHP` 或 `hp`，會讀取其數值；沒有設定時預設 3 HP。

目前工程資料共有 **Stage 1：4 隻敵人、Stage 2：13 隻敵人**，共 17 隻都會使用同一套血條繪製功能。名稱會沿用 Stage Editor 現有的 `label`（目前為 E1、E2 等），可在工程內調整。

---

## 2. Chapter 1–3 有沒有被改動？

**原本第一至第三章的女神絕招程式沒有被改動。** 稽核時直接把原始 `game.js` 中 `ultimate()` 區段與 V1.4.3 的同一區段逐字比較，結果完全相同，區段長度均為 7,318 字元。

以下核心檔案與原始 V1.3.7 逐位元組相同：

- `js/game-settings.js`
- `js/game-tuning.js`
- `js/player.js`
- `js/enemies.js`
- `js/ultimate-sound.js`
- `styles/07-ultimate-effects.css`
- `styles/10-game-tuning.css`
- `styles/17-chapter3-boss-mode.css`
- `styles/18-chapter3-boss-audio.css`

`js/game.js` 有修改，但用途限於**第三章完成後接入第四章**：

1. 新增 `pendingChapter4Transition` 狀態。
2. 第三章最後一關「雷暴海王」被擊敗並完成結算後，將結算按鈕改為「進入第四章 Stage 1 ▶」。
3. 點擊後儲存 HP、MP、由 MP 換算的寶石顯示數、音樂開關和線索數，再開啟 `chapter4_start.html?stage=chapter4_stage1&campaign=1`。
4. 原本的 `ultimate()` 函式、前三章敵人戰鬥、Boss AI 和各章節設定都沒有改寫。

`index.html` 的改動只有主畫面章節標示增加「+ 4」、底部標示更新，以及 `game.js` 的版本查詢字串更新；沒有改變前三章的遊戲操作。

---

## 3. 之前版本加入的其他功能，現況如下

### 3.1 第四章受擊反應（V1.4.0／V1.4.1）

仍保留在第四章獨立 Runtime，不會改動第一至第三章：

- 受擊快速閃爍兩次，每 80ms 切換。
- 閃爍結束後，剩餘無敵時間採輕微半透明。
- 受擊後向攻擊來源反方向擊退。
- 擊退硬直期間鎖定操作 620ms。
- 無敵時間 900ms。
- 盾牌成功防禦不扣血、不觸發受傷反應。

### 3.2 第三章結算到第四章的資料交接

V1.4.3 修正了交接細節：

- 只有從第三章結算按鈕進入（網址帶 `campaign=1`）才套用交接資料；獨立開啟第四章測試頁不會誤用舊的瀏覽器儲存資料。
- 第一次進入 Stage 1 時套用第三章剩餘 HP、MP、寶石顯示數和音樂開關。
- Stage 1 轉到 Stage 2 時沿用當前 HP／MP／寶石，不會再次重設成第三章結算時的數值。
- 線索數會顯示在第四章 HUD 的狀態位置；第四章敵人進度仍會顯示。
- 第三章擊殺數有寫入交接資料，但第四章沒有跨章總擊殺統計介面，因此目前不會在第四章 HUD 顯示總擊殺數。

### 3.3 Stage Editor 與 Enemy Editor

- `stage_editor.html` 現在會先載入 `js/prince-stage-config.js`。
- `js/stage-editor.js` 開啟時會讀取 ZIP 內既有 Stage 工程，而不是每次都建立空白 Stage 1。
- Enemy Editor 增加 Chapter 4 分頁，可調整第四章敵人各姿勢的圖片大小及 X／Y 位置；第四章 Runtime 會讀取 Enemy Visual 設定檔。
- `index_Enemy Editor.html` 加入第四章快速入口，現在連結明確指向 Stage 2，避免文字寫 Stage 2、實際卻開 Stage 1 的不一致。

### 3.4 讀取路徑與素材

- 原本 Stage 工程有背景及平台路徑指向 ZIP 中不存在的目標資料夾。
- 此前版本新增 5 張背景路徑素材副本、平台素材路徑副本，讓 Stage 工程中的路徑能對應到實際檔案。
- 本次稽核到 Stage Config 中有 156 個圖片引用、62 個獨立路徑，全部存在，缺少 0 個。

### 3.5 `platform_fixed_05.webp` 透明圖片

這張圖片本身完全透明是正常設計，**沒有替換成木平台或冰平台**。

- 原圖尺寸：364 × 105。
- Alpha 範圍：0–0（完全透明）。
- V1.4.3 與上載原始版本 SHA-256 相同。
- Stage 工程路徑副本中另有 23 個 `platform_fixed_05` 檔案與原始透明圖內容完全相同。

---

## 4. 相對原始 V1.3.7 的檔案變更總表

| 類別 | 數量 | 說明 |
|---|---:|---|
| 修改既有檔案 | 11 | 主線結算接駁、第四章 Runtime、Stage／Enemy Editor 及相關 HTML／CSS |
| 新增檔案 | 67 | 1 個第四章直接入口、5 份說明文件、61 個背景／平台素材路徑副本（5 背景、50 固定平台、6 移動平台） |
| 刪除檔案 | 0 | 沒有刪除原有檔案 |
| 原有圖片被覆寫 | 0 | 沒有覆寫既有圖片素材 |

### 11 個修改檔案

1. `chapter4_stage_test.html` — 第四章測試頁新增／整理 Q 絕招與 C 技能操作提示和按鈕。
2. `index.html` — 主畫面標示第四章及更新主線 `game.js` 載入版本。
3. `index_Enemy Editor.html` — 加入 Chapter 4 Stage 2 快速入口。
4. `js/chapter4-stage-runtime.js` — 第四章獨立 Canvas Runtime：受擊反應、Q 絕招、C 技能、敵人 HP 條、玩家資料交接和 Stage 狀態保留。
5. `js/enemy-visual-editor.js` — Enemy Editor 支援 Chapter 4。
6. `js/game.js` — 只新增第三章結算後進入第四章及交接資料。
7. `js/stage-editor.js` — 開啟時載入原有 Stage 工程。
8. `stage_editor.html` — 先載入 Stage 設定資料。
9. `styles/19-enemy-visual-editor.css` — Enemy Editor 章節分頁改為四欄。
10. `styles/22-editor-chapter-launch.css` — 新增第四章快速入口樣式。
11. `styles/chapter4-stage-test.css` — 第四章 C 特殊技能和 Q 絕招按鈕外觀。

---

## 5. 本次檢查結果

| 檢查項目 | 結果 |
|---|---|
| JavaScript 語法 | 17 個 JS 檔案全部通過 `node --check` |
| Chapter 1–3 原始 `ultimate()` | 與原始檔逐字相同 |
| Chapter 1–3 核心技能／設定檔 | 9 個核心檔案逐位元組相同 |
| Stage 圖片路徑 | 156 個引用／62 個獨立路徑，缺少 0 個 |
| Stage 1 敵人數 | 4 |
| Stage 2 敵人數 | 13 |
| C 特殊技能綁定 | 鍵盤及觸控均存在 |
| Q 絕招綁定 | 鍵盤及聖光圖示均存在 |
| 第四章 HP 條繪製 | 已加入並讀取每隻敵人的 HP／Max HP |
| `platform_fixed_05.webp` | 原圖雜湊一致、全透明狀態保留 |
| 原有檔案刪除 | 0 個 |

**測試界線：** 已完成程式語法、檔案差異、圖片路徑、圖片 Alpha 和入口綁定的靜態檢查。這個執行環境未能完成完整瀏覽器實戰流程，因此不能聲稱已實際打完第三章 Boss、施放絕招或讓 Stage 1 遊到 Stage 2。這些仍需在本機 Chrome 進行遊玩驗證。

---

## 6. 本版入口

- 主線：開啟 `index.html`，第三章 Boss 結算後按「進入第四章 Stage 1 ▶」。
- 第四章獨立 Stage 1：開啟 `chapter4_start.html`。
- 第四章 Stage 2：開啟 `chapter4_start.html?stage=chapter4_stage2`。
- Stage Editor：開啟 `stage_editor.html`，會載入原有工程。
