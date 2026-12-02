# Chapter 4 C 技能視覺比例修正（2026-11-14）

## 修正內容
- 修正 C 技能 `hero_big_skill2/1.webp` 至 `7.webp` 播放時可見內容逐格擴張，造成角色／特效忽大忽小的問題。
- 以每格實際透明像素（alpha bounds）計算可見高度，統一七格的可見高度基準，並按實際可見範圍重新對齊水平中心及腳底。
- 保留七格演出順序、交疊淡化、殘影、速度線、命中衝擊環及原本動畫時間軸。
- 不修改 MP 消耗（30）、傷害（3）、命中時間（625ms）、冷卻（1.2 秒）、方向鎖定及鍵盤 C／畫面按鈕入口。
- Q 絕招及其他敵人、Boss、關卡系統不作修改。
- 更新 Chapter 4 Start 及 Stage Test 的 runtime cache version，確保載入修正後程式。

## 驗證
- `node --check js/chapter4-stage-runtime.js` 通過。
- `node --test tests/chapter4-c-special-skill2-animation.test.cjs`：6 項測試全部通過。
- 尚未能在此執行環境完成瀏覽器實際遊玩錄影驗收，請在本機 Chrome 實測 C 技能畫面。
