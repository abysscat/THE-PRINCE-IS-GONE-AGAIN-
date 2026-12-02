# 第四章 Enemy Editor Canvas 支援修正（2026-11-06）

## 原因
- Enemy Visual Editor 的 TARGETS 清單本身已包含 Chapter 4 的 10 個敵人及 80 張動作素材，素材路徑均存在。
- `chapter4_start.html` 和 `chapter4_stage_test.html` 原先沒有載入 Editor 的 CSS / JS。
- Editor 初始化原先硬性要求 `#enemies` DOM 容器；第四章使用 `<canvas id="game">`，因此初始化直接退出。

## 修正
- 兩個第四章 Canvas 頁面都載入共用 `19-enemy-visual-editor.css` 和 `enemy-visual-editor.js`。
- Editor 初始化現在支援 `#enemies`（Chapter 1–3 DOM 模式）及 `#game`（Chapter 4 Canvas 模式）。
- `chapter4-stage-runtime.js` 提供唯讀的 `window.Chapter4EnemyVisualRuntime` 狀態橋接，Editor 可顯示目前關卡的同類敵人數量和基礎碰撞框尺寸。
- Editor 調整會即時寫入 `window.ENEMY_VISUAL_CONFIG.entries`；第四章 Runtime 每幀讀取該設定，因此 Size / X / Y 會即時更新敵人繪圖，不會修改碰撞、HP 或 AI。

## 使用
1. 開啟 `chapter4_start.html` 或 `chapter4_stage_test.html`。
2. 按鍵盤 `2`，或按右下方附近的 `ENEMY EDITOR · 2` 按鈕。
3. 頁面會預設選擇 Chapter 4；可選 Enemy 1–10，再選 normal / attack / hit / idle / walk 動作。
4. 調整基本 Size、X、Y 或動作獨立 Size、X、Y；目前關卡有放置該敵人時，遊戲畫面會即時預覽。
5. 「儲存草稿」儲存到目前瀏覽器本機；要永久更新專案，使用「匯出設定 JS」，再以匯出的 `enemy-visual-config.js` 覆蓋 `js/enemy-visual-config.js`。

## 保留範圍
Chapter 1–3 的 DOM 編輯方式、敵人控制器及遊戲 Runtime 沒有改寫；只增加 Canvas 相容分支。

## 目前 Stage 1／2 的敵人配置提醒
目前 `js/prince-stage-config.js` 的 Stage 1 和 Stage 2 都只放置 `chapter4_enemy_1`（Stage 1 有 4 隻、Stage 2 有 13 隻）。因此選擇 Enemy 2–10 時，Editor 會正確顯示目前關卡為 0 隻；這不代表圖片或控制資料缺失。先調整它們的設定，待 Stage Editor 把相應 type 放進關卡後，便會自動使用這些設定。
