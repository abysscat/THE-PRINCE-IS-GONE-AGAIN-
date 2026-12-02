# Boss 專屬技能與 Z/X/C 統一（2026-11-22）

## 操作
- Z：槍刺（Spear Thrust）
- X：盾擊（Shield Bash）
- C：目前裝備的 Boss 專屬特殊技能
- Q 不再作為玩家技能快捷鍵；不再綁定 Q 鍵施放技能。
- C 只負責施放目前裝備的 Boss 專屬技能；技能收藏 Button 獨立負責開啟收藏及更換裝備。
- Z／X 保留原有槍刺／盾擊功能。
- 技能收藏 Button 保留；解鎖及裝備狀態仍由 `PRINCE_BOSS_SKILL_REWARDS_V1` 保存。
- 各技能冷卻以技能 ID 分開計算，切換裝備不會共用冷卻。

## 技能與素材對應
| 素材 | 技能 |
|---|---|
| `images/hero/hero_big_skill/skin/` | 皇家破盾斬（1–7.webp，逐格播放） |
| `images/hero/hero_big_skill2/` | 萬毒蛛域 |
| `images/hero/hero_big_skill3/` | 蒼晶龍息 |
| `images/hero/hero_big_skill4/` | 雷霆召喚 |
| `images/hero/hero_big_skill5/` | 冰晶爆發 |

`hero_big_skill3`、`hero_big_skill4`、`hero_big_skill5` 已建立素材預留資料夾；目前只有 placeholder 說明檔，未放入假素材。

## Boss 血條
- 第一至第三章主遊戲的共用 Boss 血條移至畫面下方中央。
- 第四章正式入口及 Stage Test 的 Boss 血條亦移至畫面下方中央。


## 2026-11-22 修正補充（v2）
- `game.js` 的 C 技能施放流程不再只顯示通用盾擊圖；皇家破盾斬會按 `skin/1.webp` 至 `skin/7.webp` 順序播放，每格 120ms。
- 動畫播放期間沿用 Boss 技能本身的傷害、27% 舞台寬度攻擊距離及 11 秒獨立冷卻；不消耗 MP。
- 萬毒蛛域亦接上 `hero_big_skill2/1.webp` 至 `7.webp` 動畫。
- Chapter 1–3 主遊戲與 Chapter 4 正式入口／測試入口均以 C 施放已裝備技能；技能收藏仍由獨立按鈕開啟。
- Q 沒有鍵盤事件綁定；舊版 Q 說明只保留在歷史文件中，不作現行操作說明。
