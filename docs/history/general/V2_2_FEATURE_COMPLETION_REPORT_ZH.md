# Prince Game Editor V2.2 — 五項功能整合報告

日期：2026-11-09  
基礎：V2.1.1 Audio Manager 整合工程  
本版目的：優先完成使用者指定的五個模組，並接入 Chapter 4 Stage Runtime。

## 1. 完成範圍

### A. Checkpoint／Trap／Hazard／Teleport

- Stage Editor 可放置、選取、移動、調整及刪除 Checkpoint、Hazard、Trap、Teleport。
- Checkpoint：啟用時更新重生位置，可設定回血百分比及「只觸發一次」；若關閉 one-shot，玩家離開再進入可重新觸發回血；角色死亡／掉落後返回最後啟用點。
- Hazard：玩家進入區域時按設定傷害及冷卻扣血。
- Trap：支援接觸觸發、啟動延遲、啟動持續時間及傷害冷卻；延遲期間作為警示時間，不會提早扣血。
- Teleport：支援同一 Stage 座標傳送，以及連接同工程其他 Stage；可設定進入方向與冷卻。
- 這些資料可保存在 Stage JSON／JS。

### B. 新敵人 AI／戰鬥 Runtime

Chapter 4 Stage Runtime 讀取 Enemy Registry／AI Config 與 Stage Placement。支援 AI Type：

- `legacy-runtime`：沿用既有 Chapter 4 敵人行為。
- `patrol`：沿指定平台路線巡邏，進入偵測範圍後戰鬥。
- `chase`：追擊玩家並近戰。
- `ranged`：保持距離並發射投射物。
- `guard`：守住指定範圍，不主動追離崗位。
- `ambush`：較近距離才啟動偵測／追擊。
- `ground`：地面範圍攻擊循環。
- `boss`：使用 Boss 設定及 Phase。

Runtime 接通 Registry ID、HP、大小、攻擊模式、傷害、偵測距離、攻擊距離、冷卻、移動速度、平台限制、投射物、受擊、擊退／硬直及死亡處理。敵人必須有有效 Registry 記錄或舊版內建類型，否則 Validation／Runtime 會回報，不會假裝成功生成。

**範圍限制：這次新增 AI／戰鬥 Runtime 完整接在 Chapter 4 Stage Runtime。Chapter 1–3 原有 Runtime 保持不變；Chapter 5–6 尚未建立正式 Stage Runtime Adapter。**

### C. Enemy Visual Editor V2.1

同一 Enemy ID 與 Enemy Registry 同步；每個動作獨立設定：

- Size、X／Y Offset
- Animation FPS、Frame Count、Loop
- Anchor Point X／Y
- Ground Alignment
- 動作影格預覽／播放／暫停

設定寫回 Registry，Chapter 4 Runtime 會讀取影格數、FPS、Loop、尺寸、偏移及 Anchor／腳底對齊。原有 `enemy-visual-config.js`／`window.ENEMY_VISUAL_CONFIG` 輸出格式保留。

### D. Boss Editor／Boss Phase

- Boss CRUD、Chapter、HP、尺寸、移動速度、偵測距離、攻擊距離、傷害、攻擊模式及冷卻。
- 登場時間／Action／SFX Key、Health Bar 名稱／顏色、死亡 Action／時間。
- 每 Phase 支援 HP 百分比、Boss 登場後經過時間、上一 Phase 完成後觸發。
- 每 Phase 可設定觸發條件、動畫 Action、Skill ID、SFX Key、攻擊模式、傷害、冷卻、移動速度、攻擊距離、攻擊動畫時間及下一 Phase 延遲。Audio Manager 提供 Boss Intro 及 Phase 1–5 音效綁定槽。
- Phase 依序觸發，不會因一次受傷跨過多個門檻而同一幀跳過階段。
- Boss Editor 的 Test Boss 按鈕可開啟 Chapter 4 Boss 測試 Runtime。

Skill ID 是本 Phase 的技能識別／Action 名稱；真正技能執行仍由動畫 Action 與三種共用攻擊模式（地面／投射物／近戰）承載。自訂腳本式獨有技能行為不在本次範圍。

### E. Enemy Wave Editor

- 每 Stage 可建立多組 Wave。
- 觸發條件：Stage 開始、延遲時間、玩家進入指定區域、上一 Wave 全滅。
- 每 Wave 可新增多組敵人 Entry，設定 Enemy ID、數量、出生 X／Y、平台、組內間距及出場間隔。
- Wave 完成條件：該 Wave 已生成敵人全部死亡。
- Wave 狀態由 Chapter 4 Runtime 執行，失效 Enemy ID 會將 Wave 標記為 failed 並顯示原因。

## 2. 舊功能相容

- 保留 `js/enemy-visual-config.js`、`window.ENEMY_VISUAL_CONFIG` 及 schemaVersion 2。
- 保留 `js/prince-stage-config.js`、`window.PRINCE_STAGE_CONFIG` 及 schemaVersion 7 的輸出入口。
- Stage JSON 仍可保存／載入；新增的場景物件與 Wave 使用可選欄位，舊 Stage 沒有這些欄位時視為空陣列。
- Audio Manager、Enemy 5 酒桶 Projectile 修正、Chapter 4 戰鬥打擊感修正均保留。
- Chapter 1–3 原始遊戲 Runtime 未為本次五項功能改寫。

## 3. 測試結論

- 全部 `js/*.js` 通過 Node 語法檢查。
- `node --test tests/*.test.cjs` 全部測試通過。
- 新增 V2.2 單元測試覆蓋動畫 FPS／Frame Count／Loop、Boss Phase 觸發、Checkpoint one-shot、Trap 啟動延遲與傷害冷卻、Wave spawn／clear 及 Editor／Runtime 連接。
- HTML 本機資源與 Audio Manager 靜態檢查通過。
- 瀏覽器實際遊玩 E2E 仍未能在本執行環境完成；自動化瀏覽器對 localhost 導覽被環境政策阻擋。因此不能將 Chapter 4 全流程畫面驗收標為 PASS。

請先參閱 `V2_2_TEST_REPORT.md` 及 `V2_2_REMAINING_LIMITS_ZH.md`。
