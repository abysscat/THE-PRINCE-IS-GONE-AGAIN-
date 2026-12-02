# Stage Editor — Chapter 圖片資料夾規則

所有關卡圖片集中在 `images/chapterN/`，N 由 Stage ID 的 `chapterN_stageM` 自動判斷。

| 素材 | 固定路徑 |
|---|---|
| 背景圖片 | `images/chapterN/backgrounds/` |
| 固定平台 | `images/chapterN/bg/` |
| 移動平台 | `images/chapterN/bg/` |
| Hazard 外觀圖 | `images/chapterN/bg/` |
| 敵人圖片 | `images/chapterN/enemies/` |

## 匯出方式

- **匯出 JS（只含路徑）**：只輸出 `prince-stage-config.js`，不包含實際圖片，也不會在磁碟上建立資料夾。
- **匯出資源 ZIP**：自動建立每個已使用 Chapter 的 `backgrounds/`、`bg/`、`enemies/` 資料夾，並把素材庫中的圖片放在對應位置。
- **新增 Chapter**：Stage Editor 會自動建立下一個 `chapterN_stage1`；匯出資源 ZIP 時會將 `images/chapterN/` 三個子資料夾一起建立。
- **同章新增 Stage**：沿用目前 Chapter，Stage 編號自動遞增，該章資產路徑不變。

## Hazard

Hazard 的圖片是裝飾外觀，與傷害碰撞範圍分離。遊戲畫面不繪製傷害範圍；編輯模式仍可顯示定位框，方便調整。Hazard 圖片與固定／移動平台同樣放在本章 `bg/`。

## 舊工程相容

匯入舊工程時，Stage Editor 會把 `images/stage_platforms/...` 及舊 Hazard 路徑轉成新的章節路徑；編輯器會暫時保留舊路徑讀取備援。下次匯出資源 ZIP 時只輸出新路徑。
