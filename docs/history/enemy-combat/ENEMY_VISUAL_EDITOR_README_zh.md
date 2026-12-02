# ENEMY VISUAL EDITOR V1.8

## 開啟
1. 解壓縮整個 ZIP。
2. 正式遊戲請開啟 `index.html`（不含 Enemy Editor）。
3. 需要調整敵人時，開啟 `index_Enemy Editor.html`，再按鍵盤上方數字列的 `2`，或右側數字鍵盤的 `2`，開啟／關閉編輯器。
   - 也可以按右上角的 `ENEMY EDITOR · 2` 按鈕。

## 調整
選擇 Chapter 與敵人，調整圖片倍率、左右位置、上下位置。調整只作用於圖片控制層，不會直接改變敵人外框、碰撞、HP、AI、移動速度或傷害。

## 設定保存及兩個入口同步（V1.5）
- `index.html` 與 `index_Enemy Editor.html` 都載入同一份 `js/enemy-visual-config.js`，並使用共用 `js/enemy-visual-controller.js` 套用尺寸。正式設定不會因入口不同而改變。
- **「儲存本機草稿」**：只保存在目前電腦的目前瀏覽器，不會改寫遊戲 JS。重新開啟 Editor 後，按「載入本機草稿」才會暫時套用到 Editor 預覽；正式遊戲版不會讀取本機草稿。
- **「匯出設定 JS」**：下載 `enemy-visual-config.js`，這是可攜帶的正式設定檔。
- 要正式同步兩個入口及不同電腦：匯出後，把下載的 `enemy-visual-config.js` 覆蓋遊戲 `js` 資料夾內同名檔案。之後兩個入口都會讀取該檔案；將整個遊戲資料夾／ZIP 複製到另一部電腦亦會一致。

## V1.3 全敵人二連擊硬直
- 所有普通敵人、Chapter 1 Boss、Chapter 2 蜘蛛 Boss、蜘蛛小弟、Chapter 3 Boss 及可受擊觸手，均支援短時間內連中兩次後觸發短暫硬直。
- 連擊時間窗：1100ms；硬直時間：260ms。
- 硬直期間停止追近、普通攻擊及敵人攻擊判定；結束後恢復原有 AI。
- 蜘蛛小弟若正蓄力三連毒液，硬直會中斷尚未發射的連射排程。
- Boss 的特殊技能、召喚及終極動畫不會被一般受擊動畫覆蓋；技能階段仍按原有規則執行。
- 不修改敵人 HP、玩家攻擊傷害、碰撞箱或技能門檻。

## 注意
`1.00x` 代表保持原遊戲既有外觀大小（不會把各 Boss 原本的特殊尺寸重設）。請保持 `images`、`audio`、`js`、`styles` 資料夾與 `index.html` 在同一層。


## V1.4 Chapter 2 Enemy 6 行走影格
- 已針對 `chapter2_enemy_6_walk1` 至 `walk4` 個別補償可見大小與底部透明留白，讓四幀行走時保持較一致的視覺高度及腳底基準。
- 只改圖片顯示，不改普通待機、攻擊、受擊、敵人外框、碰撞或 AI。

## V1.4 兩個入口
- `index.html`：正式遊戲版，沒有 Enemy Editor。
- `index_Enemy Editor.html`：開發版，包含 Enemy Editor，按數字鍵 `2` 開啟。


## V1.5 共用敵人尺寸設定
- 正式版與 Editor 版都載入同一份 `js/enemy-visual-config.js`。
- 共用控制器 `js/enemy-visual-controller.js` 會將設定套用到新生成及已存在的敵人。
- Editor 面板只在 `index_Enemy Editor.html` 顯示；正常版不載入 Editor 面板程式。
- 本機草稿需手動載入，避免在 Editor 裡的草稿無聲覆蓋正式設定，造成兩個入口看起來不同。


## Chapter 2 Enemy 6 行走幀補償（V1.6）

`js/enemy-visual-config.js` 的 `poseOverrides.chapter2_enemy_6` 現在集中保存 walk1–walk4 的獨立倍率及上下補償。共用控制器會監聽圖片 src，每次切換行走幀便將補償套用到 `.enemy-art-frame`，不再依賴脆弱的圖片 URL CSS 選擇器，也不會覆蓋圖片本身的 hit／attack 動畫。正式版和 Editor 版共用同一份設定及控制器。


## 章節快速開始（V1.7）

只有 `index_Enemy Editor.html` 開發版的標題畫面會顯示三個快速開始按鈕：
- Chapter 1：直接從第 1 關開始。
- Chapter 2：直接從第 5 關（第二章第一關）開始。
- Chapter 3：直接從第 9 關（水晶洞升降機）開始。

按一般「開始遊戲」仍會從 Chapter 1 第 1 關開始。正式版 `index.html` 不包含這組開發快捷按鈕。


## V1.8 Chapter → Enemy → 動作獨立控制（2026-11-04）
- 開啟 `index_Enemy Editor.html` 後按 `2`，先選 Chapter 1／2／3，再選 Enemy 或 Boss。
- 每張敵人卡片優先使用該角色的 `normal.webp` 作縮圖；每隻角色的動作清單按 ZIP 內實際存在、遊戲可用的圖片建立。
- 普通敵人可分別調整 `normal`（待機）、`attack`（攻擊）、`hit`（受擊）、`idle`（死亡）及 `walk1–4`。
- Boss 會另外列出其實際可用的行走、跳躍、技能、形態、離場、召喚／觸手等素材；獨立投射物、全畫面特效及閃電打擊不會誤當成 Boss 本體圖片。
- 每個動作可獨立設定 Size、左右 X、上下 Y；原有整隻敵人基本 Size／位置亦保留。Editor 倍率＝基本倍率 × 動作倍率；原有 Chapter 專用外層尺寸、腳底定位及動畫仍然保留並與 Editor 倍率疊加。
- 「重設此動作」只重設當前動作；「重設此敵人」才會重設該敵人的全部 Editor 設定。
- v1.7 的 26 組基本倍率已保留；舊本機草稿仍可載入。要套用正式遊戲，請匯出 `enemy-visual-config.js` 並覆蓋 `js/enemy-visual-config.js`。


## V1.8 × Enemy Registry V2 雙向同步（2026-11-09）

- V1.8 不再只依賴內置固定 TARGETS 清單；會讀取 `prince-game.enemy-registry.v2`、可攜式 `window.PRINCE_ENEMY_REGISTRY` 及 Seed Registry，按 Enemy ID 合併資料。
- 在 Enemy Registry 新增 `chapter4_enemy_12` 並儲存後，V1.8 會自動出現該敵人、Chapter 分類、名稱及已匯入的動作素材；`asset://` 圖片透過共用 IndexedDB Asset Loader 顯示。
- Registry 新增、改名、變更 Chapter、動作或素材後，已開啟的 V1.8 分頁會透過 `storage` event／BroadcastChannel 更新；重新開啟 V1.8 也會重新讀取 Registry。
- V1.8 的基本倍率、X／Y 偏移、個別動作倍率及攻擊視覺參數會寫回同一 Registry 記錄的 `visualConfig`。Enemy Registry 儲存時會保留來自 V1.8 的設定；Registry 動作 Size／X／Y 亦會回寫相應 `visualConfig`。
- 舊版正式遊戲格式仍保留：V1.8「匯出設定 JS」繼續輸出 `enemy-visual-config.js`、`window.ENEMY_VISUAL_CONFIG`、schemaVersion 2。新增 Registry 欄位不會取代舊格式。
- Chapter 4 Canvas Runtime 繼續以 `Enemy ID` 讀取 `ENEMY_VISUAL_CONFIG.entries[EnemyID]`，V1.8 在載入時會先將 Registry `visualConfig` 合併進共用設定。
- 如需在不同電腦／新瀏覽器工作，請先在 Enemy Library V2 匯出 Enemy Library ZIP，並依包內說明連同 `js/enemy-registry.js` 與 `images/enemies_v2/` 搬移；IndexedDB 內的 `asset://` Blob 不會自動跨裝置同步。

### 建議工作流程
1. 在 `enemy_library_v2.html` 新增／修改敵人並按儲存。
2. 回到 `index_Enemy Editor.html` 或 Chapter 4 頁面，按鍵盤 `2` 開啟 ENEMY VISUAL EDITOR V1.8。
3. 選擇相同 Chapter，便會看到相同 Enemy ID 及動作素材。
4. 調整視覺數值；設定會同步寫入 Registry。
5. 如需供舊版 Runtime／其他工程入口使用，仍按「匯出設定 JS」並覆蓋 `js/enemy-visual-config.js`。

## V1.8 受擊白光閃爍
- 敵人真正受擊時，角色圖片短暫變成白色剪影，再恢復原色；透明背景仍保持透明。
- 不會把血條、敵人容器、舞台背景或獨立技能特效變白。
- 普通敵人、蜘蛛小弟，以及 Chapter 1／2／3 Boss 和 Chapter 3 觸手的受擊流程均有相容處理；連續受擊會重新觸發，死亡狀態不持續閃白。
- 不改攻擊傷害、HP、AI、碰撞盒、移動速度或技能判定。

## V1.8 驗證備註
- 已核對 26 個可編輯目標及 228 個素材引用，所有圖片路徑均存在；v1.7 原有 26 組基本倍率逐一比對沒有更改。
- 已完成 12 個 JavaScript 檔案語法檢查及 HTML 本機 JS／CSS 引用檢查。
- 目前執行環境的 Chromium 啟動被系統限制，未能完成實際瀏覽器內的遊戲視覺／關卡測試；建議在本機 Chrome 逐章實測。

## Stage Editor（V1）

開啟 `index_Enemy Editor.html` 後，可在右上角按 **STAGE EDITOR** 進入關卡地圖編輯器；亦可直接開啟 `stage_editor.html`。Stage Editor 支援固定／移動平台、Loop 路徑、角色開始點，以及分開的關卡出口和轉場出生點。詳細使用方式見 `STAGE_EDITOR_README_ZH.md`。
