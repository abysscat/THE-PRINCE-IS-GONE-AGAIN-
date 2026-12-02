# 冰晶女王重新加入 Stage 的正確流程（2026-11-12）

## 重要區別

- Dynamic Enemy Library V2 儲存的是「角色定義及動畫素材」，不會自動在任何 Stage 建立出場實例。
- Stage Editor 的 `stage.enemies` 才是該關卡實際會出現的敵人清單。
- 冰晶女王的正式 ID 是 `chapter4_boss_1`。不要另建 `chapter4_enemy_N` 來代替她，否則會失去冰晶女王專用 Boss Runtime／技能設定。

## 重新放回第四章 Stage 4

1. 開啟 Dynamic Enemy Library V2，搜尋 `chapter4_boss_1`／「冰晶女王」。原有 Boss Config 已提供這個正式 ID；如要替換動畫，直接編輯同一筆角色資料並儲存，不要另建重複 ID。
2. 開啟或重新整理 Stage Editor，確認 Enemy Type 下拉選單有 `chapter4_boss_1 · 冰晶女王`。
3. 選擇「敵人」放置工具，在目標固定平台上點一下，建立新的 Stage enemy instance。
4. 儲存 Stage／匯出 JS。Boss 4 會保留 5 倍體積，並只會使用固定平台。

## 本次程式修正

- Chapter 4 Runtime 現在會優先使用 Dynamic Enemy Library V2 已登記的動畫影格（包括 IndexedDB `asset://` 素材）。若某個動作沒有 V2 素材，才回退到原本冰晶女王專用圖片路徑，保留舊專案相容性。
- 從 Stage Editor 重新放置 `chapter4_boss_1` 時，自動建立 Boss 類型資料並帶入 `sizeMultiplier: 5`。
- Stage Editor 預覽及選取範圍會按 5 倍體積顯示；實際 Runtime 碰撞寬高亦按 5 倍計算。
- 不會自動把冰晶女王放到移動平台；Runtime 仍會將她限制在固定平台。
