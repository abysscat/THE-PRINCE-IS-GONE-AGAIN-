/* Shared entry bootstrap: index.html and index_skill_test.html use identical game/runtime scripts. */
(async function loadPrinceGameRuntime() {
  const testMode = document.body?.dataset?.gameMode === 'test';
  window.GAME_SKILL_TEST_MODE = testMode;
  if (testMode) window.GAME_START_LEVEL = Number(window.GAME_START_LEVEL) || 1;
  await window.BOSS_SKILL_CONFIG_READY;
  const scripts = [
    'js/combat-hitbox-utils.js?v=20261202-x-bash-directional-centerfix-v4',
    'js/boss-skill-system.js?v=20261201-skeleton-cleanup-v1',
    'js/game.js?v=20261202-x-bash-directional-centerfix-v4',
    'js/mobile-joystick.js?v=20261208-virtual-stick-v1',
    'js/mobile-compat.js?v=20261021-mobile-zoom-enemy-flash',
    'js/enemy-visual-config.js?v=20261104-enemy-visual-v18',
    'js/enemy-visual-controller.js?v=20261104-enemy-visual-v18'
  ];
  if (testMode) scripts.push('js/game-test-tools.js?v=20261201-skeleton-cleanup-v1');
  for (const src of scripts) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error('無法載入 ' + src));
      document.body.appendChild(script);
    });
  }
})().catch(error => console.error('Game bootstrap failed:', error));
