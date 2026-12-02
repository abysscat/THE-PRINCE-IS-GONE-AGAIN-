# 王子又不見了｜Boss 絕招 Editor 整合版

## 版本內容

本 ZIP 是完整遊戲測試版本，並已整合：
- 原有遊戲完整素材、Stage 1–4 及正式入口 `index.html`。
- 全絕招測試入口 `index_skill_test.html`（5 招全部解鎖，按 1–5 切換，C 施放）。
- `boss_skill_editor.html`：Boss 絕招逐招、逐格設定與預覽工具。
- `js/boss-skill-config.json`：遊戲實際載入的設定檔，5 招各 7 格。
- JSON 載入順序已改成先讀取、驗證 JSON，再載入技能系統及遊戲主程式，避免非同步載入競速。
- `開啟絕招測試版.bat`、`開啟絕招Editor.bat`：Windows 本機啟動入口（需要 Python）。
- 編輯設定會供正式入口、全絕招測試入口及 Chapter 4 Canvas Runtime 共用。

## 使用方法

1. 解壓整個 ZIP，保留 `new_game` 內的所有資料夾結構。
2. 編輯技能：在 `new_game` 雙擊 `開啟絕招Editor.bat`，或使用 VS Code Live Server 開啟 `boss_skill_editor.html`。
3. 選擇絕招及影格，修改倍率、圖片比例、錨點、X/Y 偏移、播放速度、冷卻、傷害、攻擊範圍，以及每招的施放音效、音效路徑和音量；可按「試聽音效」先預聽。
4. 匯出 `boss-skill-config.json`，覆蓋 `new_game/js/boss-skill-config.json`。正式入口 `index.html`、測試入口及 Chapter 4 Runtime 都會讀取同一份 JSON。
5. 開啟 `開啟絕招測試版.bat`，測試入口會讀取更新後的 JSON；從 Stage 1–3 過關進入 Stage 4 時，測試模式會透過 `skillTest=1` 延續，Chapter 4 也會使用同一份 JSON 及全招解鎖測試系統。
6. 按鍵：1–5 切換當前裝備的絕招；C 或右下角技能按鈕施放。

## 重要：不要直接雙擊測試頁面

遊戲以 `fetch()` 載入 JSON。請使用上述 BAT 或本機 HTTP 伺服器啟動測試入口。直接使用 `file://` 開啟時，瀏覽器可能封鎖 JSON 讀取；這時會顯示提示並改用內建預設值。

## Stage / 絕招對應

| Chapter | 絕招 | JSON 設定 ID | 素材路徑 |
|---|---|---|---|
| 1 | 皇家破盾斬 | `royal_break` | `images/hero/hero_big_skill/skin` |
| 2 | 蒼晶龍息 | `crystal_dragon` | `images/hero/hero_big_skill3` |
| 2 | 萬毒蛛域 | `toxic_web` | `images/hero/hero_big_skill2` |
| 3 | 雷霆召喚 | `storm_call` | `images/hero/hero_big_skill4` |
| 4 | 冰晶爆發 | `ice_burst` | `images/hero/hero_big_skill5` |

每招的 JSON 數值分開保存；每招各有 7 格可獨立設定。

## 素材核對說明（請留意）

本次來源封存檔內，`hero_big_skill3`、`hero_big_skill4`、`hero_big_skill5` 的第 1–7 格 WebP 檔案逐格 SHA-256 完全相同。這表示 Chapter 2 蒼晶龍息、Chapter 3 雷霆召喚、Chapter 4 冰晶爆發目前雖有獨立資料夾與獨立 JSON 設定，但這三組資料夾中的圖像檔案仍是相同內容。各資料夾內的 `ASSET_PLACEHOLDER.txt` 也將該位置描述為預留素材資料夾。

本整合版保留來源素材，不會擅自猜測或重畫三招的動畫。Editor 可以分開修正每招的顯示倍率、位置及戰鬥參數，但不會自動把重複圖片變成不同動畫。要讓三招外觀真正不同，仍需將各自正確的 7 張 WebP 放入相應資料夾。

## 安全及保護範圍

- 正式入口 `index.html` 保留原狀；正式入口保留原來的遊戲操作與存檔；Boss 技能屬性會讀取 JSON。測試入口使用獨立測試存檔。
- 測試版技能解鎖／裝備使用測試存檔 key，不覆蓋正式版存檔。
- 建議先備份 `js/boss-skill-config.json`，再匯入或覆蓋設定。


## 每招施放音效（新增）

- 每一招在 JSON 中有獨立的 `soundEffect`：`enabled`、`path`、`volume`。
- 在 Editor 選取現有 `audio/` 音效，或輸入自訂相對路徑；自訂音效檔必須實際放在 `new_game/` 專案內對應位置，例如 `new_game/audio/my_skill.ogg`。
- 「試聽音效」只在 Editor 預聽；正式主遊戲在成功施放該招時播放一次，並沿用 Prince Audio Runtime 的主音量／音效音量與音效開關。
- Audio Manager 也可用以下 SFX key 覆蓋 JSON 的預設路徑：`bossSkill_royal_break`、`bossSkill_crystal_dragon`、`bossSkill_toxic_web`、`bossSkill_storm_call`、`bossSkill_ice_burst`。
- 預設 `enabled` 為 `false`、路徑留空，避免替使用者擅自指定不合適的音效。選好音效並啟用後，才會在遊戲中播放。


## Editor 尺寸同步（新增）

- Boss Skill Editor 啟動及匯出 JSON 時，會自動讀取相同 Boss ID 的 Boss Editor「尺寸 %」。
- 亦會讀取 Enemy Visual Editor 的「基本 Size」及 `normal` 動作倍率；若沒有 `normal` 設定，則使用 `idle`，兩者均未設定時使用 1.00x。
- Chapter 4 另會讀取 Stage Editor 對應 Boss 物件的 `sizeMultiplier`。Stage 物件 width／height 是佈局／碰撞尺寸，不會當成額外圖片倍率。
- 對應 Editor 儲存設定後，切回 Boss Skill Editor 會重新同步；也可按「重新同步尺寸」。所有 Editor 必須使用同一個瀏覽器設定檔及同一個本機 HTTP 網址／連接埠，因為不同來源的瀏覽器 LocalStorage 不會互通。
- 預覽框會按可視範圍縮放顯示，但 JSON 保存及主遊戲使用的是實際倍率，不受預覽框縮放影響。
- 關閉自動同步後，可手動指定該招倍率。每招原有 7 格 scale、aspectRatio、centerX、offsetX、offsetY 及音效設定保持獨立，不會被同步程序覆寫。
