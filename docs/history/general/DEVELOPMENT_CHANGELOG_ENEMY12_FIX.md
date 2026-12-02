# Development Changelog — Enemy 12 Runtime Image Fix

- Added `asset://` → IndexedDB Blob URL bridge for DOM image elements.
- Added Registry-aware animation frame lookup.
- Removed Chapter 4 Runtime's hard fallback for unregistered `chapter4_enemy_N` IDs when a Registry record exists.
- Connected Chapter 4 Canvas image loader to the V2 asset bridge.
- Connected main game enemy sprite path resolver to V2 Registry data.
- Updated script order and cache-busting versions for game entry pages.
- Added local HTTP server launcher and Chinese operation/test reports.
- Preserved legacy `enemy-visual-config.js` and `prince-stage-config.js` names and globals.


## ENEMY VISUAL EDITOR V1.8 × Enemy Registry V2 同步修正

- V1.8 目標清單改為合併 Registry／portable JS／seed 資料；新 Enemy ID 不再必須手動加入固定 TARGETS。
- 將 Registry 動作影格映射為 V1.8 可編輯姿勢；walk 多影格會映射為 walk1、walk2…，每個影格保留獨立視覺控制。
- V1.8 支援 IndexedDB `asset://` 圖片預覽，並在 Registry 更新時同步更新敵人清單及動作。
- V1.8 `visualConfig` 雙向保存至 Registry；Registry 動作控制會讀取／更新同一份 visualConfig。
- Registry 儲存時合併其他分頁的最新 visualConfig，避免 V1.8 的設定被舊 Registry 記憶體資料覆蓋。
- 保留 `enemy-visual-config.js`、`window.ENEMY_VISUAL_CONFIG` 及 schemaVersion 2 匯出格式。
- 更新 V1.8 script cache token，避免瀏覽器繼續載入舊固定清單版本。
