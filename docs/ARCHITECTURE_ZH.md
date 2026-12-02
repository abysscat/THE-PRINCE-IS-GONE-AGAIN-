# 遊戲程式骨架

## 正式遊戲與測試版

`index.html` 和 `index_skill_test.html` 共用 `js/game-entry.js`。該入口依頁面 `data-game-mode` 決定是否追加 `js/game-test-tools.js`，但不分叉 `game.js`、`boss-skill-system.js` 或絕招 JSON。

## Editor 分工

- `stage_editor.html`：場景、平台、敵人放置及場景物件。
- `boss_skill_editor.html`：Boss 勝利獎勵絕招及動畫設定。
- `audio_manager.html`：音樂與音效設定。
- `boss_editor.html`：Boss 的尺寸、血量、Phase 及攻擊招式。
- `index_Enemy Editor.html`：一般怪物的尺寸、動畫及外觀。

## 戰鬥判定

`js/combat-hitbox-utils.js` 提供共用的矩形距離及雙向盾擊 hitbox。Chapter 1–3 DOM 遊戲與 Chapter 4 Canvas Runtime 都使用同一套左右對稱的 X 盾擊幾何；Z 槍刺仍採方向性判定。
