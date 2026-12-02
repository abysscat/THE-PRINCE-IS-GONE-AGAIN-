# Chapter 4 · Stage 4 — 冰晶女王 Boss 更新

日期：2026-11-12

## 關卡與移動
- Boss 已配置於 `chapter4_stage4`（Chapter 4 · Stage 4）。
- Stage 4 使用原有 21 個平台（含移動平台）作為跳躍目的地。
- Boss 落地後約停留 3 秒，再隨機選擇另一個可到達平台，以拋物線跳躍移動；不追蹤玩家、不跳出關卡。
- 40% HP 寒冰審判時暫時飛升施放光束與冰柱，之後回到平台巡遊。
- 10% HP 進入最終形態，移至畫面中央並固定施放終極攻擊。

## 五階段技能
- 80%：冰晶初醒 — 六片花瓣開始慢速旋轉、3 顆追蹤冰晶彈、地面冰刺。
- 60%：冰輪風暴 — 六片花瓣高速旋轉、6 顆環形冰晶彈幕、地面冰刺。
- 40%：寒冰審判 — 飛升、紅色地面警示線、冰晶光束及 3–5 道冰柱。
- 20%：冰晶蓮花覺醒 — 六片花瓣展開、環形與兩側冰晶彈幕、地面冰刺；大型攻擊後核心短暫暴露。
- 10%：終極覺醒 — 畫面短暫變暗、蓮花移至中央、環形冰晶爆發及多方向彈幕，核心短暫暴露。

## 圖片設定
- `chapter4_boss_background`：80/60/40/20% 階段以 40% 不透明度閃爍兩次；10% 階段以 50% 不透明度持續顯示至 Boss 死亡。
- 冰晶彈：`chapter4_boss_1_bullet_.webp`
- 地面冰刺：`chapter4_boss_skill2.webp`
- 冰晶光束：`chapter4_boss_skill3.webp`
- 地面預警：沿用 `chapter4_enemy_6` 的紅色平面警示線樣式。
- 花瓣／核心：`chapter4_boss_1_layer1.webp` 至 `chapter4_boss_1_layer7.webp`（layer7 為核心）。
- 核心暴露期間，玩家造成的傷害提高至 1.5 倍。

## 修改檔案
- `js/prince-stage-config.js`
- `js/boss-config.js`
- `js/chapter4-stage-runtime.js`
- `chapter4_start.html`（更新腳本快取版本）
- `images/chapter4/enemies/chapter4_boss/`（新增技能、花瓣及核心素材）

## 驗證
- JavaScript 語法檢查通過。
- Node 模擬 Runtime 測試涵蓋 Stage 4 啟動、Boss 階段、平台跳躍、技能效果、10% 終極形態及死亡清理；未發生執行錯誤。
- 尚未完成瀏覽器內的人工視覺遊玩測試，因此實際手感、各平台跳躍視覺與傷害平衡仍需在遊戲中確認。
