# Chapter 4：Boss 4 傳送門解鎖及 C 技能音效

## Stage Editor
- 關卡出口新增「出口解鎖條件」。
- 可選擇無條件（舊行為）或擊敗指定 Boss 後才出現。
- 指定 Boss 從目前 Stage 已放置的 Boss 敵人清單選取。
- Boss 死亡前，出口視覺及碰撞觸發均隱藏；Boss 死亡後顯示並可正常轉場。
- Chapter 4 Stage 4 已設定為擊敗「冰晶女王」（enemy_1 / chapter4_boss_1）後解鎖出口。
- 其他 Stage 原有出口維持無條件，不改變舊行為。

## C 技能音效
- 成功施放女神替身 C 技能時，播放 `audio/holy_flame_charge.ogg` 一次。
- 不循環；施放期間不會因動畫影格重複觸發。
- MP 不足、冷卻中或技能被鎖定時不播放。

## 保留項目
- C 技能原本 MP、冷卻、傷害及動畫時間不變。
- Q 絕招音效及流程不變。
- 出口目的 Stage、轉場點及轉場效果沿用 Stage Editor 原有設定。
