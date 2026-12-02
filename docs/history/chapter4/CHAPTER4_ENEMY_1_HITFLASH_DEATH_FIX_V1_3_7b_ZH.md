# Chapter 4 Enemy 1 受擊閃光與死亡清理修正（V1.3.7b）

## 問題原因
- 受擊時 Runtime 曾用 `fillRect()` 將整個敵人 Sprite 矩形塗成半透明白色。由於填色不會遵守 PNG/WebP 的透明輪廓，畫面便出現白色方框。
- 上一版把 `idle.webp` 設為死亡姿勢，但缺少舊版的淡出與移除計時，死亡敵人因此永久留在平台上。

## 修正
- 受擊閃光改為 Canvas `filter`，只改變 Sprite 實際繪出的像素，不再覆蓋透明區域。
- 正常對應維持：`normal` 待機、`walk1–4` 行走、`attack` 攻擊、`hit` 被擊中、`idle` 死亡。
- 死亡後先顯示 `hit.webp` 150ms，再顯示 `idle.webp`；死亡 1.65 秒後淡出，2.45 秒後從 Runtime 敵人清單移除。
- 敵人總數 HUD 保留本關原始總數，不會因屍體移除而改變分母。
- 其他平台、巡邏路線、敵人 AI、關卡出口與 Stage Editor 設定不變。

## 檢查
- JavaScript 語法檢查通過。
- Runtime 靜態檢查確認已移除受擊矩形白色填色，並具備淡出／移除計時。
- 未聲稱已在使用者電腦的 Chrome 中完成實機遊玩驗證。
