# Stage Editor 章節圖片路徑規則（2026-11-10）

## 固定路徑

所有章節圖片統一放在 `images/chapterN/`，其中 N 是 Stage ID 的章節編號。

| 用途 | 正式路徑 | 備註 |
|---|---|---|
| 背景圖片 | `images/chapterN/backgrounds/` | Stage 左側「上傳背景」會自動放到這裡 |
| 固定平台圖片 | `images/chapterN/bg/` | 固定平台素材庫上載 |
| 移動平台圖片 | `images/chapterN/bg/` | 移動平台素材庫上載 |
| Hazard 外觀圖片 | `images/chapterN/bg/` | 與 Hazard 傷害碰撞框分離 |
| 敵人圖片 | `images/chapterN/enemies/` | 供 Enemy Registry／敵人素材使用 |

不要再使用共用的 `images/stage_platforms/` 或 `images/stage_hazards/` 作為新素材位置。

## Stage Editor 的兩種匯出

- **匯出 JS**：輸出 `window.PRINCE_STAGE_CONFIG`，只保存上面的相對路徑，不會建立本機資料夾，也不會把圖片二進位內容放進 JS。若只匯出 JS，圖片仍須存在於專案的 `images/` 資料夾。
- **匯出資源 ZIP**：建立每個已存在 Chapter 的 `backgrounds/`、`bg/`、`enemies/` 資料夾，並把 Stage Editor 圖片素材庫內已登錄的圖片放入 ZIP。解壓 ZIP 後即可得到實體資料夾結構。

由於瀏覽器安全限制，網頁不能直接在使用者電腦的專案資料夾內自行建立資料夾；因此「新增 Chapter」先建立 Stage 設定，實體資料夾在匯出資源 ZIP 時建立。

## 新增 Stage 與新增 Chapter

- **同章新增 Stage**：例如目前是 `chapter4_stage3`，會建立 `chapter4_stage4`，圖片仍放 `images/chapter4/`。
- **新增 Chapter**：會建立下一個章節的 `chapterN_stage1`。目前工程最高是 Chapter 4，下一次新增會建立 `chapter5_stage1`；再新增一次會建立 `chapter6_stage1`。匯出資源 ZIP 時會自動建立對應三個資料夾。

素材庫只顯示目前 Chapter 的固定／移動平台與 Hazard 素材，避免在 Chapter 5 誤選 Chapter 4 的素材路徑。Stage ID 不可直接改成另一個 Chapter 編號；請使用「新增 Chapter」，避免路徑和章節不一致。

## Hazard 顯示與傷害

Hazard 的傷害判定座標及傷害數值仍有效。編輯模式保留範圍輔助框供定位；遊戲預覽及實際遊戲不繪製傷害範圍，只顯示指定的 Hazard 外觀圖片（沒有圖片時就是隱形傷害區）。

## Chapter 4 現有工程檢查

- 背景素材路徑已整理到 `images/chapter4/backgrounds/`。
- 固定／移動平台及 Hazard 素材路徑已整理到 `images/chapter4/bg/`。
- 敵人資料夾維持 `images/chapter4/enemies/`。
- 舊的 `images/stage_platforms/`、`images/stage_hazards/` 不再被目前工程設定引用。
- 已檢查 Stage 1–3 的背景和平台引用：沒有缺少檔案、沒有引用到錯誤資料夾；所有登錄圖片均可解碼。

**仍需補交的素材問題：** Chapter 4 現有平台素材中有 24 個 WebP 檔案的 Alpha 通道完全為 0（全透明）。其中 Stage 3 有 21 個平台引用 `asset_42_platform_fixed_05.webp`。路徑修正無法令全透明圖片顯示；本次不會擅自用其他平台圖片代替，請以正確平台圖替換這些檔案／素材庫項目。
