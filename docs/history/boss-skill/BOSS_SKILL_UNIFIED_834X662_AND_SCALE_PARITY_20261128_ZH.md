# 五招 Boss 絕招統一 834×662 及 Editor／主遊戲尺寸一致性修正

## 使用者確認的設定
- 五招整體倍率固定為 1.00x。
- 保留每一招原有 7 格 `frames[].scale` 動畫倍率。
- 五招每格素材畫布統一為 834×662。
- 萬毒蛛域第 2–7 格等比例縮至 662px 高度，再左右補透明邊至 834px；不裁切、不拉伸。

## 五招圖片
- 皇家破盾斬：`images/hero/hero_big_skill/skin/1–7.webp`
- 蒼晶龍息：`images/hero/hero_big_skill3/1–7.webp`
- 萬毒蛛域：`images/hero/hero_big_skill2/1–7.webp`
- 雷霆召喚：`images/hero/hero_big_skill4/1–7.webp`
- 冰晶爆發：`images/hero/hero_big_skill5/1–7.webp`
- 已逐一核對 35 張 WebP，尺寸全為 834×662 RGBA。

## 尺寸一致性
- Boss Skill Editor：`baseHeroHeightPx × bossEditorSizeMultiplier × frame.scale`；畫布比例為 834/662。Editor 預覽為了適應預覽框會額外套用純顯示用 `fitScale`，不會寫回 JSON。
- `js/game.js`：改為使用相同 JSON `baseHeroHeightPx`（缺少 JSON 時固定回退 158px）、整體倍率及逐格倍率；寬度按同一 834/662 比例計算。
- `js/chapter4-stage-runtime.js`：以 `hero.h × 158/146` 對應遊戲座標的 158px 基準，再乘整體倍率及逐格倍率，寬度按同一 834/662 比例計算。
- `js/boss-skill-config.json` 與 `boss_skill_editor.html` 內嵌 `DEFAULT_CONFIG` 完全一致。
- 主遊戲、技能測試頁及 Chapter 4 入口更新快取版本，避免載入舊 Runtime。

## 重要的 Chapter 4 素材相依性
原本 `images/hero/hero_big_skill2/1–7.webp` 除了萬毒蛛域，也被 Chapter 4 C 鍵女神替身演出共用；該演出依賴原圖的不同高度（第 1 格 834×662，第 2–7 格 834×749）及逐格可見區錨點。為避免統一萬毒蛛域畫布時破壞 C 技能，本次把原始 7 張替身素材複製到 `images/hero/chapter4_special_stand/`，並只將 Chapter 4 C 替身演出的圖片來源改到該獨立資料夾。原始素材及原有錨點保持不變。

## 測試
- 新增 `tests/hero-big-skill-unified-canvas.test.cjs`，檢查 35 張圖片畫布、五招整體 1.00x、逐格倍率保存、Editor 內嵌預設與外置 JSON 一致、主遊戲／Chapter 4 尺寸公式，以及 Chapter 4 原始 C 替身圖集存在並保持原尺寸。
- `node --check` 已對主要修改的 JavaScript 執行語法檢查。
- 專案既有測試中有部分與本次無關的舊測試失敗（Chapter 4 舊版 5x 尺寸預期、入口快取版本舊字串、盾擊無敵時間等）。本次會報告修正前後的測試差異，不把舊失敗冒稱為新問題或全部通過。

## 最終驗證結果
- 新增／更新的針對性測試：22/22 通過。
- 全部專案測試：62/72 通過。
- 與修改前使用同一份使用者 ZIP 的測試基線相比：原始 56/67 通過；本次 62/72 通過。原始測試中的 11 項失敗有 1 項尺寸同步測試已修復；其餘 10 項仍是既有的 Stage 4 舊版 5x 預期、快取版本舊字串、Boss 4 遷移舊測試，以及與本次無關的盾擊無敵時間檢查，沒有新增失敗。
- 已對 `js/game.js`、`js/chapter4-stage-runtime.js`、兩個 Boss Skill System、JSON loader 及 Boss Skill Editor 內嵌 JS 執行語法檢查。
- 四個遊戲入口的 Runtime cache key 已更新至 `20261128-hero-big-skill-unified-834x662-v2`。

## 萬毒蛛域圖片轉換細節
- 原始第 2–7 格：834×749。
- 等比例縮放後：737×662。
- 放置於 834×662 畫布：左側透明 48px、右側透明 49px。
- 不裁切、不拉伸；上下保持原素材對齊，透明 Alpha 保留。
