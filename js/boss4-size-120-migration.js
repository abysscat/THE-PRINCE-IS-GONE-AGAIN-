/*
 * Chapter 4 Stage 4 Ice Queen migration.
 * Boss Editor Size (120%) is retained; Chapter 4 Stage 4 instance scale is 1x.
 * Migrate stale 5x browser drafts to 1x without changing the Boss Editor profile.
 */
(() => {
  'use strict';

  const REGISTRY_KEY = 'prince-game.enemy-registry.v2';
  const STAGE_PROJECT_KEY = 'prince-game.stage-editor.v1';
  const DONE_KEY = 'prince-game.chapter4-boss4-size-migration';
  const VERSION = 'boss4-profile120-stage1x-secondform-v4';

  const setProfileSize = (payload) => {
    if (!payload || !Array.isArray(payload.enemies)) return false;
    const queen = payload.enemies.find(row => row?.id === 'chapter4_boss_1');
    if (!queen) return false;

    queen.bossConfig ||= {};
    let size = Number(queen.bossConfig.size ?? queen.normalSize);
    if (!Number.isFinite(size) || size <= 0) size = 100;
    // Earlier broken builds wrote 100 as the default. The intended Boss Editor
    // profile is 120%; preserve any other deliberate custom percentage.
    if (size === 100) size = 120;
    const changed = Number(queen.bossConfig.size) !== size || Number(queen.normalSize) !== size;
    queen.bossConfig.size = size;
    queen.normalSize = size;
    return changed;
  };

  const setStageScale = (project) => {
    if (!project || !Array.isArray(project.stages)) return false;
    const stage = project.stages.find(row => row?.id === 'chapter4_stage4');
    const queen = stage?.enemies?.find(row => row?.type === 'chapter4_boss_1');
    if (!queen || Number(queen.sizeMultiplier) === 1) return false;
    // Stage 4 should use the normal 1x instance multiplier. The Boss Editor's
    // 120% profile remains an independent setting; migrate stale 5x drafts.
    queen.sizeMultiplier = 1;
    return true;
  };

  try {
    if (localStorage.getItem(DONE_KEY) === VERSION) return;

    try {
      const raw = localStorage.getItem(REGISTRY_KEY);
      if (raw) {
        const payload = JSON.parse(raw);
        if (setProfileSize(payload)) localStorage.setItem(REGISTRY_KEY, JSON.stringify(payload));
      }
    } catch (error) {
      console.warn('[Boss 4 size migration] Registry draft could not be migrated:', error);
    }

    // Normalize the bundled Stage config in memory as well, so fresh loads and
    // cached browser drafts both use 1x before the Runtime is initialized.
    try {
      if (setStageScale(window.PRINCE_STAGE_CONFIG)) {
        console.info('[Boss 4 size migration] Bundled Stage 4 Queen set to 1x.');
      }
    } catch (error) {
      console.warn('[Boss 4 size migration] Bundled Stage config could not be migrated:', error);
    }

    try {
      const raw = localStorage.getItem(STAGE_PROJECT_KEY);
      if (raw) {
        const project = JSON.parse(raw);
        if (setStageScale(project)) localStorage.setItem(STAGE_PROJECT_KEY, JSON.stringify(project));
      }
    } catch (error) {
      console.warn('[Boss 4 size migration] Stage draft could not be migrated:', error);
    }

    // The bundled config is also authoritative for a fresh browser profile.
    const bundled = window.PRINCE_BOSS_CONFIG?.bosses?.find(row => row?.id === 'chapter4_boss_1');
    if (bundled) {
      bundled.bossConfig ||= {};
      if (Number(bundled.bossConfig.size) === 100 || !Number.isFinite(Number(bundled.bossConfig.size))) {
        bundled.bossConfig.size = 120;
        bundled.normalSize = 120;
      }
    }

    localStorage.setItem(DONE_KEY, VERSION);
    console.info('[Boss 4 size migration] Boss Editor 120% + Stage 4 1x scale are active.');
  } catch (error) {
    console.warn('[Boss 4 size migration] Migration was skipped:', error);
  }
})();
