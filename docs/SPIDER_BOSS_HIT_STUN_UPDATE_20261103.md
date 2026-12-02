# Chapter 2 Spider Boss — Hit Stun Update

日期：2026-11-03

## 修改內容

- 蜘蛛 Boss 沿用 Chapter 1 Boss 1 的連續命中節奏：1.1 秒內連續命中每兩下觸發一次指定 `chapter2_boss_2_hit.webp`。
- 受擊立繪期間加入 260ms 硬直，停止蜘蛛追近、普通攻擊及該段玩家傷害判定。
- 每次有效命中仍保留原本傷害、血條、閃白回饋及擊退；輕擊 hit-stop 35ms，重擊 70ms。
- 硬直時清除舊普通攻擊計時器，結束後回到 `chapter2_boss_2_normal.webp`，並重設普通攻擊冷卻。
- 蜘蛛的技能已排隊、技能施放、召喚保護及終局無敵期間，不會被普通 hit 動畫覆蓋；技能優先於未完成的普通受擊硬直。
- 不改變玩家造成的傷害、蜘蛛 Boss HP、技能門檻、技能傷害、毒霧流程或蜘蛛小弟行為。

## 修改檔案

- `js/game.js`：加入蜘蛛 Boss 連續命中計數、260ms 硬直、hit-stop 及 AI 暫停。
- `index.html`：更新 `js/game.js` 快取版本。

## 測試

- JavaScript 語法檢查：待執行。
- 必要圖片存在檢查：待執行。
- ZIP 完整性檢查：待執行。
- Chrome 實際戰鬥：需遊戲內驗證。
