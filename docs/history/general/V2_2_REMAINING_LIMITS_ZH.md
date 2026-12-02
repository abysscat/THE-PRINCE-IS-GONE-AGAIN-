# V2.2 尚未完成／使用範圍

本文件刻意區分「已接通程式」與「尚未驗收／尚未實作」，避免把可見介面誤報為完整遊戲功能。

## 本次五項功能的正式 Runtime 範圍

- 新敵人 AI／戰鬥、Boss Phase、Wave、Checkpoint、Hazard、Trap、Teleport：目前接入 **Chapter 4 Stage Runtime**。
- Chapter 1–3 保留原本 Runtime；沒有把 Registry 新 AI 全面移植到前三章。
- Chapter 5–6 仍沒有正式 Stage Runtime；即使 Registry 可分類 Chapter 5／6，也不代表已能在遊戲中執行。
- Boss Editor 可以保存 Chapter 1–6 的 Boss 記錄，但本版實際 Boss Test Runtime 只接 Chapter 4。

## 仍未實作

1. Chapter 1–3 Registry／自訂 Enemy AI Adapter。
2. Chapter 5–6 Stage Runtime、碰撞、敵人生成及 Boss 戰鬥。
3. Boss 自訂腳本技能（超出三種共用攻擊模式的獨有技能行為）。
4. Camera Editor。
5. Background／Parallax／雨霧／閃電等環境效果編輯器。
6. 統一 Chapter 1–6 Manager。
7. Complete Game Config 與完整可獨立部署的 Complete Game ZIP。
8. Project Version History／Restore UI。

## 尚未實機驗收

- Browser E2E：此環境 Chromium 無法導覽 localhost，回報 `ERR_BLOCKED_BY_ADMINISTRATOR`。
- Chapter 4 實際玩家操作、陷阱連續觸發、跨 Stage Teleport、Boss Phase 實戰、Wave 多敵人實戰。
- 音訊檔案瀏覽器播放及 IndexedDB 匯入／重載。
- Chapter 1–4 全章遊玩回歸。

## 重要限制

本版雖然有 JS／資料匯出及 Stage 資源 ZIP，但這些不等同完整遊戲 ZIP。舊版格式仍保留，但新增功能若要搬到另一工程，仍需一併部署對應 Registry／AI／Boss 設定 JS 及圖片素材。
