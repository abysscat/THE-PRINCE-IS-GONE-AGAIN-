# Audio Manager V1 使用說明

## 1. 開啟

使用同一個 `localhost`／連接埠啟動工程，開啟 `audio_manager.html`。Stage Editor 及 Enemy Library 頂部均有 Audio Manager 入口；Enemy Editor 開發頁也有右上角入口。

## 2. 音效版本 Profile

- `原版音效` 是預設 Profile；音樂／音效欄位留空時，正式遊戲會使用舊程式原本的素材。
- 按「新版本」建立空白自訂版本；按「複製版本」可複製目前所有設定再修改。
- 修改名稱、切換版本或音量後，按「儲存設定」。Profile 與音量儲存在同一個瀏覽器來源的 LocalStorage。
- 各個 Editor／遊戲頁必須使用相同 hostname、port 及瀏覽器設定檔，才會讀取同一份本機設定。

## 3. 音樂選擇

可以分別設定首頁與 Chapter 1–6 預設音樂。Chapter 5／6 選項已預留，但目前遊戲章節 Runtime 尚未實作；欄位可以先保存，暫時不會在遊戲中生效。

指定關卡有兩種方式：

1. 在 Audio Manager 的「Stage 專屬音樂」輸入 Stage ID，例如 `chapter4_stage1`、`chapter4_stage2` 或主線 `level9`，選擇音樂、音量及循環方式後套用。
2. 在 Stage Editor 的「Stage Audio」直接選擇目前 Stage 音樂，並調整音量及 Loop；新 Stage 預設沿用 Chapter 4 原本約 0.28 的背景音樂音量。Stage 專屬欄位會寫入 `prince-stage-config.js`／JSON。

優先順序為：Audio Manager 的 Stage 覆寫 → Stage Editor 該 Stage 明確選擇的音樂 → Audio Manager 的 Chapter 預設音樂 → 舊遊戲原本的音樂設定。所有欄位留空時，舊版音樂完全沿用。

## 4. 音效選擇

已接入正式 Runtime 的音效事件：

- 玩家槍刺、盾擊、大絕蓄力及爆發。
- Chapter 3 雷暴閃電、觸手集氣及觸手攻擊。
- Chapter 2 蜘蛛 Boss 戰鬥循環、三連攻擊、最終攻擊、移動及死亡音效。
- Chapter 1 Boss 蓄力／衝撞音效。
- Chapter 4 敵人受擊、死亡、攻擊及投射物音效（需在 Profile 指定素材；原版沒有相應音效時保持靜音）。

`Boss 登場`與 `Boss Phase 1–5` 音效已接入 Chapter 4 Boss Runtime；Boss Editor 可逐 Phase 指定 SFX Key。Chapter 1–3 原 Boss Runtime 未統一接入 Phase 音效。Chapter 4 敵人受擊／死亡／攻擊／投射物沒有原版音效路徑，欄位留空就是靜音，需自行選取音訊。

## 5. 匯入自訂音訊

支援 OGG、MP3、WAV、M4A。匯入的音訊先存在瀏覽器 IndexedDB，並在目前工程的 Audio Manager 預覽。

要部署到另一份工程／電腦：

1. 按「儲存設定」。
2. 按「匯出 Audio Pack ZIP」。
3. 解壓後將 `js/prince-audio-config.js` 放到工程 `js/`，將 Audio Pack ZIP 內的 `audio/` 檔案合併到工程 `audio/`。新瀏覽器來源沒有舊 LocalStorage 設定時，正式 Runtime 會直接採用這份已匯出的設定。
4. 保留既有 `audio/` 內所有檔案。
5. 重新載入遊戲頁。

Audio Pack 不會重複打包原有 20 個音訊檔案，只會包含設定檔及新匯入的自訂音檔。

## 6. 向下相容

新增的 `js/prince-audio-config.js`、`js/prince-audio-runtime.js` 不會改名舊有 `audio/` 資產，也不會替換 `enemy-visual-config.js` 或 `prince-stage-config.js`。空白綁定會沿用原本音樂／音效路徑。

## 7. 限制

- 本機自動同步只適用於同一瀏覽器來源；跨電腦請匯出設定及自訂音檔。
- Audio Manager 設定在遊戲頁載入時讀取；已開啟的遊戲頁在外部更改 Profile 後需重新載入。
- 音效播放仍受瀏覽器自動播放政策限制，必須先點擊／按鍵解鎖音訊。
- 本版本已通過 Runtime 單元測試及靜態檢查；瀏覽器端 IndexedDB 匯入、實際喇叭播放與整章遊玩尚未完成實機驗收。
