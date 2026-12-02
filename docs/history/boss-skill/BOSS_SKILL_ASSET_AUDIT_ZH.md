# 絕招素材核對報告

來源：本次整合採用的完整測試遊戲封存檔內 `new_game/images/hero/`。

檢查方法：逐一計算 `hero_big_skill3`、`hero_big_skill4`、`hero_big_skill5` 的 1.webp 至 7.webp SHA-256。

結果：三個資料夾同一影格的 SHA-256 均相同（共 7 組比較全部相同）。因此這三招目前有分開的資料夾、絕招 ID 及 JSON 參數，但圖像素材仍是重複內容。來源每個資料夾內亦包含 `ASSET_PLACEHOLDER.txt`。

處理：本整合包保留原素材，不自行替換、重畫或假設其真正外觀。請把對應招式的 7 張正確 WebP 分別放入 `hero_big_skill3`、`hero_big_skill4`、`hero_big_skill5` 後，再用 Editor 調整各格顯示。
