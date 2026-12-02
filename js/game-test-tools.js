/* Test-only toolbox. Loaded only by index_skill_test.html. */
(() => {
  'use strict';
  if (window.GAME_SKILL_TEST_MODE !== true) return;
  const style = document.createElement('style');
  style.textContent = `
    .game-test-tools{position:fixed;z-index:12000;right:12px;bottom:12px;width:min(320px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:rgba(16,22,31,.95);color:#f4f6fb;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:12px;box-shadow:0 10px 34px #0008;font:13px/1.45 system-ui,sans-serif}
    .game-test-tools summary{cursor:pointer;font-weight:800;font-size:14px}.game-test-tools .test-row{display:flex;gap:8px;align-items:center;margin-top:9px}.game-test-tools label{display:block;font-weight:700}.game-test-tools input[type=range]{width:100%;min-width:90px}.game-test-tools output{min-width:54px;text-align:right;font-variant-numeric:tabular-nums}.game-test-tools select,.game-test-tools button,.game-test-tools a{font:inherit;border-radius:7px;border:1px solid #65748a;padding:6px 8px;background:#273449;color:#fff}.game-test-tools button{cursor:pointer}.game-test-tools .test-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}.game-test-tools .test-links a{text-decoration:none}.game-test-tools .test-note{color:#bcc8d8;font-size:11px;margin-top:8px}
    @media(max-width:600px){.game-test-tools{right:8px;bottom:8px;padding:9px;width:min(290px,calc(100vw - 16px));}}
  `;
  document.head.appendChild(style);
  const panel = document.createElement('details');
  panel.className = 'game-test-tools';
  panel.open = true;
  panel.innerHTML = `
    <summary>INDEX TEST 工具｜玩家 HP・Boss 測試</summary>
    <div class="test-row"><label for="testPlayerHp">玩家血量</label><input id="testPlayerHp" type="range" min="1" max="100" step="1" value="100"><output id="testPlayerHpValue">100</output></div>
    <div class="test-row"><button type="button" id="testApplyHp">套用 HP</button><button type="button" id="testFullHp">回復 100</button></div>
    <div class="test-row"><label for="testLevel">測試關卡</label><select id="testLevel">${Array.from({length:15},(_,i)=>`<option value="${i+1}">Level ${i+1}${[4,8,15].includes(i+1)?' · Boss 關':''}</option>`).join('')}</select><button type="button" id="testGoLevel">進入</button></div>
    <div class="test-links">
      <a href="boss_editor.html" target="_blank" rel="noopener">Boss Editor（招式／Phase）</a>
      <a href="boss_skill_editor.html" target="_blank" rel="noopener">Boss 絕招 Editor</a>
      <a href="stage_editor.html" target="_blank" rel="noopener">Stage Editor</a>
      <a href="audio_manager.html" target="_blank" rel="noopener">Audio Manager</a>
      <a href="index_Enemy%20Editor.html" target="_blank" rel="noopener">Enemy Editor</a>
      <a href="chapter4_start.html?stage=chapter4_stage1&skillTest=1" target="_blank" rel="noopener">Chapter 4 測試</a>
    </div>
    <p class="test-note">測試版與 index 使用相同 game.js、Boss Skill Runtime 和 JSON。數字 1–5 切換全部絕招；C 施放。Boss 行為修改請進入 Boss Editor 儲存後，再重新載入測試關卡。</p>
  `;
  document.body.appendChild(panel);
  const hpSlider = panel.querySelector('#testPlayerHp');
  const hpOutput = panel.querySelector('#testPlayerHpValue');
  const readApi = () => window.PRINCE_GAME_TEST_API;
  hpSlider.addEventListener('input', () => { hpOutput.value = hpSlider.value; hpOutput.textContent = hpSlider.value; });
  panel.querySelector('#testApplyHp').addEventListener('click', () => {
    const api = readApi();
    if (!api) return window.alert('遊戲尚未完成初始化，請先按「開始遊戲」。');
    hpOutput.value = String(api.setPlayerHP(hpSlider.value));
    hpOutput.textContent = hpOutput.value;
  });
  panel.querySelector('#testFullHp').addEventListener('click', () => {
    const api = readApi(); if (!api) return;
    const hp = api.resetPlayerHP(); hpSlider.value = hp; hpOutput.value = String(hp); hpOutput.textContent = String(hp);
  });
  panel.querySelector('#testGoLevel').addEventListener('click', () => {
    const api = readApi();
    if (!api) { window.GAME_START_LEVEL = Number(panel.querySelector('#testLevel').value) || 1; window.location.reload(); return; }
    api.setLevel(panel.querySelector('#testLevel').value);
  });
  window.addEventListener('game-test-hp-change', event => {
    const hp = Number(event.detail?.hp); if (!Number.isFinite(hp)) return;
    hpSlider.value = String(hp); hpOutput.value = String(hp); hpOutput.textContent = String(hp);
  });
})();
