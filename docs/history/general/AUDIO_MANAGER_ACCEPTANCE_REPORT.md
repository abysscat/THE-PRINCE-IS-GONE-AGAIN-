# Audio Manager V1.1 最終整合驗收報告

日期：2026-11-09

## PASS（程式／靜態測試）

- 新增 Audio Manager HTML、CSS、Editor JS、Runtime JS、Config JS 及音訊目錄索引。
- 工程內 20 個現有音訊檔全部納入 Audio Catalog；引用路徑逐一存在。
- Audio Runtime 單元測試：首頁、Chapter、Stage 音樂優先順序。
- Audio Runtime 單元測試：SFX Profile 路徑覆寫及音量乘數。
- Audio Runtime 單元測試：版本化設定儲存。
- Audio Runtime 單元測試：空白 LocalStorage 時優先讀取部署的 `prince-audio-config.js`。
- Audio Runtime 單元測試：Stage Editor 單關音樂優先於 Chapter 預設音樂；Audio Manager 的 Stage override 優先級最高。
- 修正無 Stage ID 時的空字串誤判，確保首頁自選音樂及 Chapter 預設音樂可以正確生效。
- Stage Editor 明確選取的單關音樂不會被 Chapter 預設音樂蓋過。
- Stage 音樂音量由 Runtime 的統一 resolver 計算，避免 Stage 音量錯誤蓋過 Audio Manager Stage override 音量。
- `game.js`、`chapter4-stage-runtime.js`、`ultimate-sound.js` 及其他全部 JS 通過 `node --check`。
- Chapter 4 combat parity 回歸測試通過。
- Enemy 5 Projectile 嚴格路徑回歸測試通過。
- Stage Editor 的音樂欄位保留於 Stage 資料並跟隨原有 JS／JSON 匯出。
- Audio Manager DOM ID／10 個 HTML 頁面本機引用／20 個既有音訊素材路徑／Runtime script 載入順序：靜態檢查 PASS。
- 全部頂層 JavaScript `node --check`：PASS。
- 三套 Node test suites（Audio Runtime、Audio Manager static、Chapter 4 combat parity）：PASS；Enemy 5 projectile regression：PASS。
- 舊 `prince-stage-config.js`、`enemy-visual-config.js` 檔案名稱、全域變數及 schema 版本不改名。

## NOT TESTED（需要使用者本機瀏覽器驗收）

- IndexedDB 上傳音訊實際匯入／關閉瀏覽器後重新載入。
- 實際音訊輸出裝置播放及所有音量手感。
- Audio Pack ZIP 解壓後真實瀏覽器載入自訂音檔。
- 主線 Chapter 1–3 以及 Chapter 4 的完整遊玩回歸。
- Stage Editor 修改音樂後由正式測試頁播放的 E2E。
- 另一台電腦／新瀏覽器來源部署 Audio Pack 的喇叭播放驗收。

瀏覽器自動化嘗試在目前環境逾時，未將其結果列作 PASS。
