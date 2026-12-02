# V1.4.4 第四章正式遊戲介面整理

## 修改內容
- 正式主線入口 `chapter4_start.html` 移除 CHAPTER 4 DIRECT START 測試標題。
- 移除 Stage JSON 匯入、Stage Editor 同步、開啟 Stage Editor 按鈕及 Stage 測試選單／來源資訊。
- 移除遊戲畫面下方的測試說明列及鍵盤測試提示。
- 正式入口改用與第一至第三章相同的遊戲品牌標題列及單一遊戲舞台呈現方式。
- 保留 HP／MP／寶石、章節／敵人計數、暫停、音樂、操作按鈕、C 特殊技能及 Q 絕招等正式 HUD。
- Stage Editor 和獨立測試入口 `chapter4_stage_test.html` 保持不變，測試／匯入／同步功能仍可在該頁使用。
- Runtime 對測試頁專用 DOM 元素改為選擇性綁定，正式頁不載入測試工具 UI 時不會因找不到元素而中斷。

## 未修改
- 第一至第三章的 `index.html` 遊戲流程與 `js/game.js` 未修改。
- 第四章 Stage 工程、背景、平台、敵人、角色、攻擊、絕招、受擊和轉場設定未作玩法調整。
- `images/chapter4/platform_fixed_05.webp` 原始透明素材未替換或修改。
