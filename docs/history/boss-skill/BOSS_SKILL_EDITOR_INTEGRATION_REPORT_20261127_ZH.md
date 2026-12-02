# Boss 絕招 Editor 整合版本｜交付報告

## 整合項目

1. 完整遊戲內容保留，正式入口 `index.html` 保留原來的正式流程及正式解鎖存檔。
2. 新增 `boss_skill_editor.html`，可以選擇 5 招、逐格選擇 1–7 格，修改倍率、圖片比例、水平錨點、X/Y 偏移、每格播放時間、冷卻、傷害及攻擊範圍。
3. 新增 `js/boss-skill-config.json`，5 招各自保存 7 格設定，共 35 格；Editor 匯出的 JSON 覆蓋該檔即可套用。
4. 新增 `js/boss-skill-config-loader.js`，主入口、全技能測試入口及 Chapter 4 頁面都先載入 JSON，再載入技能系統和遊戲 Runtime，避免初始化競速。
5. Chapter 1–3 的 DOM Runtime 與 Chapter 4 Canvas Runtime 均已接入逐格 JSON 參數。
6. 全技能測試入口 `index_skill_test.html` 中，5 招均解鎖；數字鍵 1–5 切換裝備、C 施放。進入 Chapter 4 時透過 `skillTest=1` 延續測試模式，使用獨立測試存檔。
7. 新增 `開啟絕招Editor.bat` 和 `開啟絕招測試版.bat`。

## Chapter / 絕招對應

| Chapter | 絕招 | 設定 ID |
|---|---|---|
| 1 | 皇家破盾斬 | `royal_break` |
| 2 | 蒼晶龍息 | `crystal_dragon` |
| 2 | 萬毒蛛域 | `toxic_web` |
| 3 | 雷霆召喚 | `storm_call` |
| 4 | 冰晶爆發 | `ice_burst` |

這 5 筆 JSON 記錄的 ID、數值、素材路徑均各自保存，沒有把 Stage 1–4 的設定合併成一組。

## 素材核對限制

在本次採用的來源 ZIP 裡，`hero_big_skill3`、`hero_big_skill4`、`hero_big_skill5` 的 1–7.webp 逐格 SHA-256 全部相同。這是素材內容重複，不是 JSON 編輯器把三招設成同一個設定。這三招目前仍有不同 skill ID、資料夾路徑和逐格數值；但圖片本身尚未分離。本版本保留原圖，不擅自替換素材。需要各自不同動畫時，仍要把對應 7 張 WebP 放入各自資料夾。

## 驗證結果

- `game.js`、`boss-skill-system.js`、`boss-skill-system-test.js`、`chapter4-stage-runtime.js` JavaScript 語法檢查通過。
- Editor 與 4 個遊戲入口的 inline JavaScript 語法檢查通過。
- JSON schema、5 招 × 7 格設定、35 格必需欄位、素材路徑及 35 張 WebP 存在性檢查通過。
- 針對技能解鎖、快捷鍵、技能收藏、章節轉接、JSON 載入、Chapter 4 Canvas 播放及蜘蛛影格幾何的 16 項自動測試全部通過。
- 未完成完整真人瀏覽器戰鬥驗收；請在解壓後使用 BAT 啟動，再逐招檢查實際畫面。
