# Boss Skill Editor 尺寸同步修復報告

日期：2026-11-28

## 修復目的

Boss Skill Editor 原本用固定的 `baseHeroHeightPx = 158` 作為預覽基準，沒有讀取其他 Editor 已儲存的 Boss／Enemy Visual／Stage 尺寸設定，造成 Editor 預覽與正式遊戲技能特效比例不同步。

## 修復內容

1. 新增 `js/boss-skill-editor-size-sync.js`，以技能的 `bossId` 讀取對應設定。
2. 同步 Boss Editor 的 `bossConfig.size`（尺寸百分比；沒有時回退至 `normalSize`）。
3. 同步 Enemy Visual Editor 的基本 `scale`，並乘上 `normal` 動作倍率；如沒有 `normal`，則回退至 `idle` 動作倍率。資料優先次序為 Enemy Registry 的最新 `visualConfig`、Enemy Visual Editor 本機草稿、靜態 `enemy-visual-config.js`。
4. Chapter 4 額外讀取 Stage Editor 對應 Boss 放置物件的 `sizeMultiplier`。Stage 物件 `width`／`height` 是佈局／碰撞尺寸，不會再錯誤地當成一個額外美術倍率。
5. Boss Skill Editor 啟動、切換技能、重新取得焦點、偵測到跨分頁儲存事件，以及匯出 JSON 時都會重新同步。提供「重新同步尺寸」按鈕及關閉自動同步後的手動倍率欄位。
6. 預覽畫面會按可視範圍縮小顯示超大影格，但 JSON 及遊戲實際倍率不受預覽框縮放影響。
7. 主遊戲 DOM Runtime 和 Chapter 4 Canvas Runtime 繼續讀取同一個 JSON `bossEditorSizeMultiplier`；未更動 7 格各自的 `scale`、`aspectRatio`、`centerX`、`offsetX`、`offsetY`、傷害、冷卻、音效設定。

## 目前工程預設同步結果

| 技能 | 對應 Boss | Boss Editor | Enemy Visual | Stage Editor | 綜合倍率 |
|---|---|---:|---:|---:|---:|
| `royal_break` | `chapter1_boss_1` | 400% | 1.00 × 1.00 | 不適用 | 4.00x |
| `crystal_dragon` | `chapter2_boss_1` | 100% | 1.00 × 1.00 | 不適用 | 1.00x |
| `toxic_web` | `chapter2_boss_2` | 100% | 1.00 × 1.00 | 不適用 | 1.00x |
| `storm_call` | `chapter3_boss_1` | 100% | 1.00 × 1.00 | 不適用 | 1.00x |
| `ice_burst` | `chapter4_boss_1` | 120% | 1.00 × 1.00 | 1.00x | 1.20x |

以上為 ZIP 內的靜態設定；當使用者在其他 Editor 儲存新值後，Boss Skill Editor 會從同一瀏覽器來源的 LocalStorage 讀取最新資料。

## 使用注意

- Boss Editor、Enemy Visual Editor、Stage Editor 與 Boss Skill Editor 必須在同一瀏覽器設定檔、同一個本機 HTTP 網址及連接埠下開啟（例如全部使用 `http://127.0.0.1:8000/`）。`localhost`、`127.0.0.1`、不同連接埠及 `file://` 會被瀏覽器視為不同來源，LocalStorage 不會自動互通。
- 在原本的 Editor 儲存設定後，切回 Boss Skill Editor；如未自動更新，按「重新同步尺寸」。
- 調整完 Boss Skill 影格後，仍需匯出 `boss-skill-config.json` 並覆蓋 `new_game/js/boss-skill-config.json`，正式主遊戲才會讀取已儲存的新值。

## 驗證結果

- 新增尺寸同步專項測試：7/7 通過。
- 完整測試套件：目前 57/67 通過；修改前基準 ZIP 為 50/60 通過。
- 兩個版本失敗的 10 項測試名稱完全相同，沒有新增失敗；它們是工程原有的 Chapter 4／版本字串測試項目。
- 修改的 JavaScript 檔案及 Boss Skill Editor 內嵌 JavaScript 通過語法檢查。
- 未在實際瀏覽器進行手動全流程畫面驗收。
