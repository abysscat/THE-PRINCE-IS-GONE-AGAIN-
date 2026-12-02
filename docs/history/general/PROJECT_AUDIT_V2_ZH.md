# Prince Game Editor V2 全工程盤點 — V2.2

盤點日期：2026-11-09  
基礎工程：V2.1.1 Audio Manager 整合版。  
本版完成使用者指定的五個模組，新增 Runtime 接線目前以 Chapter 4 Stage Runtime 為範圍。

## A. 已接通

| 模組 | 狀態 | 實際能力／限制 |
|---|---|---|
| Dynamic Enemy Registry | IMPLEMENTED | 動態 ID、Chapter／類型／基本屬性、素材與 AI 資料 |
| Enemy AI／Combat Runtime | IMPLEMENTED_CH4 | legacy-runtime、patrol、chase、ranged、guard、ambush、ground、boss；接通 HP、damage、cooldown、range、projectile、hit、knockback、stun、death |
| Enemy Visual Editor V2.1 | IMPLEMENTED_CODE_TESTED | 每動作 Size、X/Y、FPS、Frame Count、Loop、Anchor、Ground Alignment；同步 Registry；Chapter 4 Runtime 使用 |
| Boss Editor | IMPLEMENTED_CODE_TESTED_CH4 | Boss CRUD、Chapter、HP、size、movement、range、damage、mode、cooldown、intro/death、Health Bar |
| Boss Phase Runtime | IMPLEMENTED_CODE_TESTED_CH4 | HP%、登場時間、上一 Phase 觸發；每階段 Action／Skill ID／SFX／attack mode／damage／cooldown／速度／距離／延遲 |
| Enemy Wave Editor | IMPLEMENTED_CODE_TESTED_CH4 | Stage Start、Delay、Player Enter、Previous Wave Clear；多組敵人及數量、座標、平台、間距、間隔；全滅結束 |
| Checkpoint | IMPLEMENTED_CODE_TESTED_CH4 | 啟用、可選 one-shot／離開重入再觸發、回血及重生位置 |
| Hazard | IMPLEMENTED_CODE_TESTED_CH4 | 觸碰傷害及冷卻 |
| Trap | IMPLEMENTED_CODE_TESTED_CH4 | 觸碰啟動、預警延遲、啟動持續時間、傷害冷卻 |
| Teleport | IMPLEMENTED_CODE_TESTED_CH4 | 同 Stage／跨 Stage 傳送、出生方向、冷卻 |
| Audio Manager | IMPLEMENTED_CODE_TESTED | Profile、音樂、SFX、自訂素材、Audio Pack；保留之前完成的整合 |
| Legacy Output JS | PRESERVED | `enemy-visual-config.js` schema 2；`prince-stage-config.js` schema 7；舊全域變數及載入方式保留 |

## B. 尚未實作

| 項目 | 狀態 |
|---|---|
| Chapter 1–3 新 Registry AI Runtime Adapter | NOT IMPLEMENTED；原遊戲 Runtime 保留 |
| Chapter 5–6 production Stage Runtime | NOT IMPLEMENTED；只有 Registry Chapter 欄位／資料分類 |
| Boss 獨有自訂腳本技能（超出共用三種攻擊模式） | NOT IMPLEMENTED |
| Camera Editor | NOT IMPLEMENTED |
| Background／Parallax／環境效果 Editor | NOT IMPLEMENTED |
| Unified Chapter 1–6 Manager | NOT IMPLEMENTED |
| Complete Game Config／完整可部署 ZIP | NOT IMPLEMENTED；目前的 Stage／Audio Pack 仍非完整遊戲包 |
| Project Version History／Restore UI | NOT IMPLEMENTED |

## C. 測試與限制

- 全部 `js/*.js` Node syntax check：PASS。
- `node --test tests/*.test.cjs`：PASS。
- V2.2 單元測試涵蓋動畫設定、Boss Phase、Checkpoint、Trap、Wave 及 Editor／Runtime wiring：PASS。
- HTML 本機資源與 Audio Manager 靜態檢查：PASS。
- Browser E2E：BLOCKED；Chromium 導覽 localhost 回報 `ERR_BLOCKED_BY_ADMINISTRATOR`。
- Chapter 4 完整遊玩及 Chapter 1–4 campaign 全回歸：NOT TESTED。

請以 `V2_2_FEATURE_COMPLETION_REPORT_ZH.md`、`V2_2_TEST_REPORT.md` 及 `V2_2_REMAINING_LIMITS_ZH.md` 為本版驗收依據。
