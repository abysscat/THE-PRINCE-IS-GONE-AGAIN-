/* Resolve Boss Skill visual scale from the same saved size settings used by the game editors.
 * Sources are read at runtime so a saved Boss Editor / Enemy Visual Editor / Stage Editor
 * change is reflected when Boss Skill Editor is reopened or refreshed.
 */
(() => {
  'use strict';

  const BOSS_REGISTRY_KEY = 'prince-game.enemy-registry.v2';
  const ENEMY_VISUAL_KEY = 'prince-game.enemy-visual-editor.v1';
  const STAGE_PROJECT_KEY = 'prince-game.stage-editor.v1';
  const DEFAULT_STAGE_BOSS_SIZE = 200;

  function readLocalJson(key) {
    try {
      const raw = window.localStorage?.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function clamp(value, min, max, fallback) {
    const number = Number(value);
    return Math.min(max, Math.max(min, Number.isFinite(number) ? number : fallback));
  }

  function getBossRecord(bossId) {
    const staticRecord = (window.PRINCE_BOSS_CONFIG?.bosses || []).find(row => row?.id === bossId) || null;
    const registry = readLocalJson(BOSS_REGISTRY_KEY);
    const localRecord = (registry?.enemies || []).find(row => row?.id === bossId) || null;
    if (!staticRecord && !localRecord) return null;
    return {
      ...(staticRecord || {}),
      ...(localRecord || {}),
      bossConfig: {
        ...(staticRecord?.bossConfig || {}),
        ...(localRecord?.bossConfig || {})
      },
      visualConfig: {
        ...(staticRecord?.visualConfig || {}),
        ...(localRecord?.visualConfig || {}),
        ...((localRecord?.visualConfig?.poses || staticRecord?.visualConfig?.poses)
          ? { poses: { ...(staticRecord?.visualConfig?.poses || {}), ...(localRecord?.visualConfig?.poses || {}) } }
          : {})
      }
    };
  }

  function getEnemyVisualEntry(bossId, record) {
    const staticEntry = window.ENEMY_VISUAL_CONFIG?.entries?.[bossId] || {};
    const savedEditor = readLocalJson(ENEMY_VISUAL_KEY);
    const draftEntry = savedEditor?.entries?.[bossId] || {};
    const registryEntry = record?.visualConfig || {};
    return {
      ...staticEntry,
      ...registryEntry,
      ...draftEntry,
      poses: {
        ...(staticEntry.poses || {}),
        ...(registryEntry.poses || {}),
        ...(draftEntry.poses || {})
      }
    };
  }

  function getStageBossInstance(bossId) {
    const local = readLocalJson(STAGE_PROJECT_KEY);
    const project = local && Array.isArray(local.stages) ? local : (window.PRINCE_STAGE_CONFIG || null);
    const stages = Array.isArray(project?.stages) ? project.stages : [];
    const stage = stages.find(row => row?.id === 'chapter4_stage4')
      || stages.find(row => (row?.enemies || []).some(enemy => enemy?.type === bossId));
    const enemy = (stage?.enemies || []).find(row => row?.type === bossId) || null;
    return { stage, enemy };
  }

  function resolve(skill) {
    const bossId = String(skill?.bossId || '');
    const record = getBossRecord(bossId);

    // Boss Editor's Size % is a true runtime size factor (e.g. 120 means 1.20x).
    const sizePercent = clamp(record?.bossConfig?.size ?? record?.normalSize ?? 100, 10, 1000, 100);
    const bossEditorMultiplier = sizePercent / 100;

    // Enemy Visual Editor has a shared base scale plus a per-pose scale.
    // Bosses normally display their normal pose; idle is used as a fallback for older assets.
    const visual = getEnemyVisualEntry(bossId, record);
    const visualBaseScale = clamp(visual?.scale ?? 1, 0.35, 3, 1);
    const normalPose = visual?.poses?.normal || visual?.poses?.idle || {};
    const visualPoseScale = clamp(normalPose.scale ?? 1, 0.35, 3, 1);
    const enemyVisualMultiplier = visualBaseScale * visualPoseScale;

    // Chapter 4's Stage Editor object has its own explicit size multiplier.
    // Width/height are collision/layout dimensions, so they are not treated as an extra art scale.
    let stageMultiplier = 1;
    let hasStageRecord = false;
    if (Number(skill?.chapter) === 4) {
      const { enemy } = getStageBossInstance(bossId);
      if (enemy) {
        hasStageRecord = true;
        stageMultiplier = clamp(enemy.sizeMultiplier ?? 1, 0.1, 5, 1);
      }
    }

    const multiplier = clamp(bossEditorMultiplier * enemyVisualMultiplier * stageMultiplier, 0.1, 10, 1);
    const source = [
      `Boss Editor ${sizePercent}%`,
      `Enemy Visual ${visualBaseScale.toFixed(2)}x × normal ${visualPoseScale.toFixed(2)}x`,
      ...(Number(skill?.chapter) === 4 ? [`Stage Editor ${stageMultiplier.toFixed(2)}x${hasStageRecord ? '' : '（預設）'}`] : [])
    ].join(' × ');

    return {
      multiplier: Number(multiplier.toFixed(6)),
      sizePercent,
      bossEditorMultiplier: Number(bossEditorMultiplier.toFixed(6)),
      enemyVisualMultiplier: Number(enemyVisualMultiplier.toFixed(6)),
      visualBaseScale,
      visualPoseScale,
      stageMultiplier,
      source,
      bossFound: Boolean(record)
    };
  }

  window.BossSkillEditorSizeSync = { resolve };
})();
