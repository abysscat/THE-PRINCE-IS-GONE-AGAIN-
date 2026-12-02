# Chapter 4 Enemy 12 修正測試報告

| 測試項目 | 結果 | 證據／限制 |
|---|---|---|
| `enemy-registry-v2-runtime.js` 語法 | PASS | `node --check` |
| `chapter4-stage-runtime.js` 語法 | PASS | `node --check` |
| `enemies.js` 語法 | PASS | `node --check` |
| `enemy-library-v2.js` 語法 | PASS | `node --check` |
| 可攜式 Registry fallback | PASS | 靜態入口及 localStorage / exported registry fallback 邏輯 |
| Registry ID 查找 | PASS | Node VM 測試可讀取 `chapter4_enemy_12` |
| Idle 沒有獨立影格時回退 Normal | PASS | Bridge unit test |
| Walk 多影格選擇 | PASS | Bridge unit test |
| Attack 影格選擇 | PASS | Bridge unit test |
| 6 個 HTML 入口基本解析 | PASS | Python HTMLParser |
| Registry script 載入順序 | PASS | Seed → Bridge → Runtime |
| Chromium 瀏覽器端實際畫面 | BLOCKED | 執行環境 Chromium 導航被 `ERR_BLOCKED_BY_ADMINISTRATOR` 阻擋 |
| 使用者實際 Enemy 12 素材 | NOT TESTED | 使用者瀏覽器 IndexedDB 素材未包含在上載 ZIP |
| 使用者 Chapter 4 完整遊玩 | NOT TESTED | 需在使用者本機素材與 Stage 專案中驗收 |

不得將 BLOCKED 或 NOT TESTED 當作 PASS。
