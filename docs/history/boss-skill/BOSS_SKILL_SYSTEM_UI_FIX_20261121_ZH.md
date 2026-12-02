# Boss 專屬技能系統及 HUD 修正（2026-11-21）

以 `the_prince_combo_team_ai_update_20261118.zip` 作為底版，保留原有 Chapter 1–4、Combo、Team AI、Boss 技能及關卡程式。

## HUD 修正

- Chapter 1–3 及 Chapter 4 的 Boss 血量面板移至畫面上方中央，與底部觸控技能按鈕分開。
- Boss 血量百分比使用高對比獨立數字框顯示。
- Chapter 2 隱藏頭目 `chapter2_boss_1` 加入 Chapter 1–3 Boss 血量面板更新條件，並顯示正確名稱。
- 手機版保留頂部血量區及底部按鈕區的空間，不再把 Boss 血條放在右下角按鈕群上方。

## Boss 技能系統

- 採用單一裝備槽：一次裝備一招，使用 E 鍵或畫面上的 E 按鈕施放。
- 獨立「技能收藏」入口可隨時開啟及更換裝備。
- 首次擊敗指定 Boss 後解鎖獎勵，顯示勝利獎勵視窗。
- 解鎖及裝備紀錄存於 `localStorage`，在同一瀏覽器及網站來源下重開遊戲仍會保留。
- 冷卻時間分技能計算；不會扣除 Chapter 4 原有 C 技能的 MP，亦不更改 Q 絕招設定。

| 章節 | Boss | 解鎖技能 |
|---|---|---|
| Chapter 1 | 皇廷看更隊長 | 皇家破盾斬 |
| Chapter 2 | 隱藏頭目・蒼晶龍 | 蒼晶龍息 |
| Chapter 2 | 蜘蛛王 | 萬毒蛛域 |
| Chapter 3 | 雷暴海王 | 雷霆召喚 |
| Chapter 4 | 冰晶女王 | 冰晶爆發 |

## 操作

- E：施放目前裝備的 Boss 專屬技能。
- HUD「技能收藏」：檢視已解鎖技能及更換裝備。
- Chapter 1–3 原有 Z、X、Q 及 Chapter 4 原有 Z、X、C、Q 操作保留。

## 驗證

- `node --check`：`game.js`、`chapter4-stage-runtime.js`、`boss-skill-system.js` 語法檢查通過。
- 靜態檢查：Chapter 1–3 / Chapter 4 的 E 鍵、觸控按鈕、收藏 UI、獎勵視窗、Boss 解鎖 hook 及 HTML 引用均已核對。
- 尚未完成瀏覽器內四章逐關實際遊玩驗證。`localStorage` 保存僅限同一瀏覽器及網站來源；清除網站資料或更換瀏覽器不會同步。
