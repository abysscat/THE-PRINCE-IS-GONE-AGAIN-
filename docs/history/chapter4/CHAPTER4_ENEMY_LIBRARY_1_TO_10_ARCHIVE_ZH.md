# Chapter 4 敵人素材庫擴充（Enemy 1–10）

## Enemy Editor
Enemy Visual Editor 的 Chapter 4 分頁現在列出 `chapter4_enemy_1` 至 `chapter4_enemy_10`。每隻敵人可獨立調整整體倍率、位置，以及 normal、idle、attack、hit、walk1–4 各動作倍率／位置。設定匯出仍使用原本 `js/enemy-visual-config.js` 流程。

## Stage Editor
新增敵人時，可在「選擇敵人種類」選單選 Enemy 1–10。選取既有敵人後，右側「敵人種類」亦可切換類型；切換時會同步更新 spriteRoot 與 projectilePath。原有 Stage 敵人類型會保留，不再被初始化流程強制改回 Enemy 1。

## 素材資料夾與檔名
每隻敵人使用獨立資料夾：`images/chapter4/enemies/chapter4_enemy_N/`。檔名格式為 `chapter4_enemy_N_normal.webp`、`_idle.webp`、`_attack.webp`、`_hit.webp`、`_walk1.webp` 至 `_walk4.webp`，投射物為 `_projectile.webp`。

Enemy 2–10 目前附有 Enemy 1 圖片的暫用副本，避免素材尚未製作時破圖；每個資料夾有 `README_素材替換說明.txt`。日後以相同檔名覆蓋即可，不需修改程式。

## 相容性
第一至第三章程式與素材沒有修改。第四章既有 Stage 1／Stage 2、敵人 AI、血條、受擊、C 技能、Q 絕招、主線交接及正式 HUD 保留。
