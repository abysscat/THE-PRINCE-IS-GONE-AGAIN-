# V1.3.9 第四章主線接駁

- 第三章第 15 關雷暴海王被擊敗、玩家走到出口並觸發第三章結算後，結算按鈕改為「進入第四章 Stage 1」。
- 點擊後轉入 `chapter4_start.html?stage=chapter4_stage1&campaign=1`。
- 第四章 Runtime 先載入 Stage 1；Stage 1 原有出口／轉場設定會帶往 Stage 2。
- 透過 `PRINCE_CHAPTER4_CAMPAIGN_STATE` 保存並交接 HP、MP、寶石數及音樂開關。第一至第三章的關卡設定、角色素材及戰鬥流程不作重寫。
- `platform_fixed_05.webp` 原本為全透明素材，已按要求保留透明，不再以其他平台圖替代。

## 測試提醒

本次完成程式碼與靜態檢查；仍需在本機 Chrome 實際完成第三章 Boss 戰、結算按鈕及第四章 Stage 1→Stage 2 的遊玩驗證。
