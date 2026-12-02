# Index UI 對齊 Stage Editor 修正報告（2026-11-23）

## 參考基準
- 圖一：Stage Editor 開啟的第四章直接測試畫面（`chapter4_stage_test.html`）。
- 圖二：主線 Index 遊戲畫面（`index.html`）。

## 找到的實際差異
1. `styles/05-levels-and-camera.css` 將 Index 的 `.clue-book` 設為 `position:absolute`，並以 `top/right` 固定在 HUD 外層。這使線索計數脫離 `.hud-right` 的 Flex 排列，覆蓋音樂按鈕；Stage Editor 直接測試頁沒有這條絕對定位規則。
2. Index 沒有載入 Chapter 4 測試頁的 `.music-toggle` 完整外觀規則，原生 `<button>` 外觀因而顯示成白底；舊版 `shared-game-hud.css` 只統一了尺寸，沒有補齊這個控制項的外觀。
3. Index 使用 `.pause`，Stage Editor 使用 `.pause-button`。尺寸雖由共用 CSS 設定，但按鈕外觀規則並非同一個 selector。
4. Index 的 `.stage` 有 `min-height:300px`，Stage Editor 測試的 `.viewport` 沒有。窄畫面時兩者會偏離相同的 2048:712 遊戲視窗比例。
5. Index body padding 為 12px，Stage Editor 測試頁為 10px。

## 修正
- 重排 Index HUD DOM，使右側結構和 Stage Editor 一致：關卡／暫停 → 音樂 → 線索 → 技能收藏。
- Index 暫停按鈕同時使用 `pause pause-button`，保留原有 `id=pause`，不改動遊戲 JS 綁定。
- 將 `shared-game-hud.css` 補成真正共用的外觀來源：音樂按鈕完整深色樣式、線索計數靜態 Flex 排列、同一暫停按鈕圖像與互動外觀。
- Index 遊戲狀態移除 300px 最低高度，與 Stage Editor 測試頁採用相同 2048:712 比例；body padding 改為 10px。
- 所有引用共用 HUD CSS 的遊戲頁面更新 cache key，避免瀏覽器繼續使用舊版 CSS。

## 統一尺寸與位置（桌面基準）
- HUD：top/left/right 12px。
- 玩家資訊卡：min-width 230px；頭像 54×54px。
- 關卡資訊：padding 10px 14px，單行顯示。
- 暫停按鈕：48×48px。
- HUD 右側垂直間距：6px；順序為關卡／暫停、音樂、線索、技能收藏。
- 操作按鈕：clamp(48px, 5.8vw, 70px)，左右／跳躍與攻擊按鈕 gap 7px。
- 操作區：left/right 13px，bottom 12px。
- 手機斷點沿用 760px 與 430px 規則。

## 靜態檢查
- 主遊戲與 Stage Editor 參考頁 HTML 結構檢查：通過，無重複 ID。
- 共用 HUD 樣式及主頁相關 CSS 解析：通過，無 CSS 語法錯誤。
- JavaScript `node --check`：28/28 通過（本次沒有改動遊戲邏輯）。
- Index 控制項 ID 保留：`pause`、`musicToggle`、`clueBook`、`bossSkillOpen`。
- 本次執行環境的瀏覽器視覺載入被系統政策阻擋，因此沒有將畫面截圖驗收宣稱為通過；本修正依照兩張使用者截圖及頁面實際 CSS/HTML 規則逐項對照。
