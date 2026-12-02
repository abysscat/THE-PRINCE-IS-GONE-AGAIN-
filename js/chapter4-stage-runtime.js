/* Chapter 4 Stage Test Runtime — consumes Stage Editor project data directly. */
(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const CANVAS_W = 2048, CANVAS_H = 712, VIEW_W = 1600, VIEW_SCALE = CANVAS_W / VIEW_W, VIEW_H = CANVAS_H / VIEW_SCALE;
  // Chapter 1–3 displayed the old 1774x248 background at the same screen-height
  // scale. Keep that exact camera crop size: the new 1774x1774 artwork simply has
  // seven times more vertical world, rather than being shrunk to fit the viewport.
  const LEGACY_BACKGROUND_HEIGHT = 248;
  const WORLD_SCALE = VIEW_H / LEGACY_BACKGROUND_HEIGHT;
  const HERO_H = 146, HERO_W = HERO_H * 512 / 460;
  const $ = id => document.getElementById(id);
  const audioRuntime = window.PrinceAudioRuntime || null;
  const audioPath = (key, fallback) => audioRuntime?.getSfxPath?.(key, fallback) || fallback;
  function playOptionalSfx(key, volume = .38) { const path = audioPath(key, ''); if (path && audioRuntime?.playSfx) audioRuntime.playSfx(key, '', { volume }); }
  function playCrystalBossSfx(key,fallback,volume=.42){
    if(audioRuntime?.getConfig?.().settings?.sfxEnabled===false)return;
    const path=audioPath(key,fallback);if(!path)return;
    const voice=new Audio(path);voice.preload='auto';voice.volume=audioRuntime?.getSfxVolume?.(volume)??volume;
    try{const promise=voice.play();if(promise?.catch)promise.catch(()=>{});}catch(_){/* Browser audio may require a user gesture. */}
  }
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const clone = v => JSON.parse(JSON.stringify(v));
  const imageCache = new Map();
  const sceneAudioCache = new Map();
  let externalAssetData = {};
  const keys = new Set();

  const sprites = {
    stand: 'images/hero/hero_stand.webp', jump: 'images/hero/hero_jump.webp',
    walk1: 'images/hero/hero_walk_1_right.webp', walk2: 'images/hero/hero_walk_2_right.webp',
    thrust: 'images/hero/hero_thrust.webp', bash: 'images/hero/hero_bash.webp',
    ice: 'images/hero/hero_ice.webp',
    enemy: 'images/chapter1/enemies/1/chapter1_enemy_1_normal.webp'
  };
  const bgm = new Audio('audio/fantasy_rpg_bgm.ogg');
  bgm.loop = true; bgm.volume = .28; bgm.preload = 'auto';
  // Campaign handoff from the Chapter 3 result screen. This transfers the player's
  // remaining HP/MP and music preference without changing the Chapter 1–3 runtime.
  let campaignState = null;
  try { campaignState = JSON.parse(localStorage.getItem('PRINCE_CHAPTER4_CAMPAIGN_STATE') || 'null'); } catch (error) { campaignState = null; }
  const hasCampaignHandoff = new URLSearchParams(window.location.search).get('campaign') === '1' && !!(campaignState && campaignState.completedChapter === 3);
  let campaignHandoffPending = hasCampaignHandoff;
  let hasStartedStage = false;
  const sfx = { thrust: new Audio(audioPath('playerThrust','audio/spear_thrust.ogg')), bash: new Audio(audioPath('playerBash','audio/shield_bash.ogg')) };
  Object.values(sfx).forEach(a => { a.preload = 'auto'; a.volume = audioRuntime?.getSfxVolume?.(.42) ?? .42; });
  // 舊版 Q 絕招資源保留作相容資料；現行操作不再綁定 Q。
  const ultimateFrames = [1, 2, 3, 4, 5, 6, 7, 1].map(frame => asset(`images/hero/hero_big_skill/skin/${frame}.webp`));
  const ultimateFrameScales = [1, 1, 2.325, 2.13, 2.025, 1.80, 1.68, 1.00];
  // Boss 專屬技能由技能收藏裝備，現行 C 快捷鍵只呼叫 activateBossSkill。
  // 七格圖包含女神本體及逐步顯現的巨型替身，因此施放時會以整張合成圖取代一般角色圖。
  const specialStandFrames = Array.from({length: 7}, (_, index) => asset(`images/hero/chapter4_special_stand/${index + 1}.webp`));
  const SPECIAL_STAND_DURATION_MS = 1180;
  const SPECIAL_STAND_IMPACT_MS = 625;
  const SPECIAL_STAND_FRAME_STARTS = [0, 150, 305, 460, 620, 790, 965];
  // Chapter 4 C 技能沿用原始替身圖集：第 1 格為 834×662，第 2–7 格為 834×749。
  // 原始畫布尺寸及逐格錨點刻意保留，與已統一成 834×662 的萬毒蛛域圖集分離。
  // 前景女神本體的高度以 hero_stand 的可見高度為基準；第 4–7 格上方增加的是後方替身。
  const SPECIAL_STAND_SOURCE_SCALE = 1.70 / 460;
  const BOSS_SKILL_FRAME_SCALES = [1, 1, 2.325, 2.13, 2.025, 1.80, 1.68];
  const SPECIAL_STAND_FRAME_ANCHORS = [
    { centerX: 433.5 / 834, bottom: 1, visibleScale: 329 / 329 },
    { centerX: 417 / 834, bottom: 1, visibleScale: 329 / 394 },
    { centerX: 434.5 / 834, bottom: 1, visibleScale: 329 / 458 },
    // 第 4–7 格上方逐漸增加的是「替身」；女神本體仍維持約 458px 高。
    // 比例只按前景女神本體計算，不把後方替身高度納入縮放。
    { centerX: 434 / 834, bottom: 1, visibleScale: 329 / 458 },
    { centerX: 417 / 834, bottom: 1, visibleScale: 329 / 458 },
    { centerX: 391 / 834, bottom: 1, visibleScale: 329 / 458 },
    { centerX: 424.5 / 834, bottom: 1, visibleScale: 329 / 458 }
  ];
  const ultimateChargeAudio = new Audio(audioPath('ultimateCharge','audio/holy_flame_charge.ogg'));
  ultimateChargeAudio.loop = true; ultimateChargeAudio.volume = audioRuntime?.getSfxVolume?.(.22) ?? .22; ultimateChargeAudio.preload = 'auto';
  const ultimateBlastAudio = new Audio(audioPath('ultimateBlast','audio/holy_flame_blast.ogg'));
  ultimateBlastAudio.volume = audioRuntime?.getSfxVolume?.(.40) ?? .40; ultimateBlastAudio.preload = 'auto';
  const ULTIMATE_CHARGE_MS = 800, ULTIMATE_RELEASE_MS = 360, ULTIMATE_COOLDOWN_MS = 12000;
  let ultimateActive = false, ultimateStartedAt = 0, ultimateCooldownUntil = 0, ultimatePoseUntil = 0;
  let ultimateBurstDone = false, ultimateBurstStartedAt = 0, ultimateBurstX = 0, ultimateBurstY = 0;
  const floatingTexts = [];
  function addFloatingText(text, x, y, duration = 950) { floatingTexts.push({ text, x, y, createdAt: performance.now(), duration }); }
  function stopUltimateChargeSound() { ultimateChargeAudio.pause(); ultimateChargeAudio.currentTime = 0; }
  function playUltimateAudio(audio) { if(audioRuntime?.getConfig?.().settings?.sfxEnabled===false)return; try { audio.pause(); audio.currentTime = 0; const promise = audio.play(); if (promise?.catch) promise.catch(() => {}); } catch (_) {} }

  const demoStage = {
    id: 'chapter4_stage1', name: 'Chapter 4 · Stage 1（內建測試地圖）',
    background: 'images/chapter4/bg1_test.webp', backgroundWidth: 1774, backgroundHeight: 1774, worldWidth: 1774, worldWidthManual: false, width: 1774, height: 1774,
    playerStart: { x: 145, y: 1090 },
    platforms: [
      { id: 'demo_P1', label: 'P1', kind: 'fixed', x1: 0, x2: 1774, y: 1090, imageSrc: '', imageHeight: 68, collisionThickness: 12 },
      { id: 'demo_P2', label: 'P2', kind: 'fixed', x1: 0, x2: 520, y: 970, imageSrc: '', imageHeight: 52, collisionThickness: 12 },
      { id: 'demo_P3', label: 'P3', kind: 'fixed', x1: 520, x2: 765, y: 810, imageSrc: '', imageHeight: 52, collisionThickness: 12 },
      { id: 'demo_P4', label: 'P4', kind: 'fixed', x1: 760, x2: 1080, y: 690, imageSrc: '', imageHeight: 52, collisionThickness: 12 },
      { id: 'demo_P5', label: 'P5', kind: 'fixed', x1: 1100, x2: 1360, y: 835, imageSrc: '', imageHeight: 52, collisionThickness: 12 },
      { id: 'demo_P6', label: 'P6', kind: 'moving', x1: 1280, x2: 1774, y: 610, imageSrc: '', imageHeight: 52, collisionThickness: 12, speed: 85, pauseSeconds: .25, loop: { from: { x: 1527, y: 610 }, to: { x: 1120, y: 500 } } },
      { id: 'demo_P7', label: 'P7', kind: 'fixed', x1: 0, x2: 420, y: 600, imageSrc: '', imageHeight: 52, collisionThickness: 12 },
      { id: 'demo_P8', label: 'P8', kind: 'fixed', x1: 570, x2: 820, y: 440, imageSrc: '', imageHeight: 52, collisionThickness: 12 },
      { id: 'demo_P9', label: 'P9', kind: 'fixed', x1: 850, x2: 1200, y: 300, imageSrc: '', imageHeight: 52, collisionThickness: 12 },
      { id: 'demo_P10', label: 'P10', kind: 'fixed', x1: 1280, x2: 1774, y: 160, imageSrc: '', imageHeight: 52, collisionThickness: 12 }
    ], enemies: [{ id:'demo_enemy_1', label:'E1', type:'chapter4_enemy_1', x:260, y:970, width:100, height:100, size:100, platformId:'demo_P2', patrol:{ points:[{u:.12},{u:.82}], speed:70, pauseSeconds:.5, mode:'pingpong' }, ai:{ alertRange:430, attackRange:230, attackCooldownMs:1450, damage:1, attackPoseMs:420 } }], exits: [], transitions: []
  };
  const exportedStageProject = window.PRINCE_STAGE_CONFIG && Array.isArray(window.PRINCE_STAGE_CONFIG.stages) && window.PRINCE_STAGE_CONFIG.stages.length
    ? clone(window.PRINCE_STAGE_CONFIG) : null;
  if (exportedStageProject?.assetLibrary) {
    for (const item of exportedStageProject.assetLibrary) if (item?.path && item?.dataUrl) externalAssetData[item.path] = item.dataUrl;
  }
  let project = exportedStageProject || { schemaVersion: 1, currentStageId: demoStage.id, stages: [clone(demoStage)] };
  let stage = null, worldW = 1774, worldH = 1158, bg = null, currentStageId = demoStage.id;
  let platformPoses = new Map(), motionTime = 0;
  let cameraX = 0, cameraY = 0, lastTime = performance.now();
  // Current frame camera shake is recorded so the Queen's rear background layer can remain steady.
  let chapter4CameraShakeX = 0, chapter4CameraShakeY = 0;
  let paused = false, musicEnabled = (hasCampaignHandoff ? campaignState.musicEnabled !== false : true) && audioRuntime?.getConfig?.().settings?.musicEnabled !== false, musicStarted = false;
  let jumpBuffer = 0, coyote = 0, attackCooldown = 0, specialCooldown = 0, bossSkillCast = null;
  let hitTimer = 0, combo = 0, walkTime = 0, transitionElapsed = 0, pendingTransition = null, transitionApplied = false, fallResetCooldown = 0;
  let heroComboStep=0,heroComboLastAt=0,heroComboMask=0;
  const enemySquadAttackLockByPlatform=new Map();
  let sourceMode = exportedStageProject ? 'js' : 'demo';
  let hero = makeHero();
  let enemies = [];
  const defeatedStageEnemyIds = new Set();
  const defeatedStageEnemyTypes = new Set();
  // Chapter 4 Stage 4 portal reveal timing, keyed by exit id.
  const bossExitRevealAt = new Map();
  let enemyTotal = 0;
  let enemyProjectiles = [];
  let enemyGroundAttacks = [];
  let enemyImpactParticles = [];
  // 冰晶女王專用技能效果；與一般敵人投射物分開，避免互相改變既有攻擊行為。
  let crystalBossShots = [];
  let crystalBossSpikes = [];
  let crystalBossBeams = [];
  let crystalBossWaves = [];
  let gameOver = false;
  let chapter4BossHitStopUntil = 0;
  const CH4_BOSS_ROOT = 'images/chapter4/enemies/chapter4_boss/';
  // Lower the Queen's rendered body and lotus artwork slightly without moving
  // her platform collision anchor or changing Boss Library size percentages.
  const CH4_CRYSTAL_BOSS_VISUAL_DROP = 24 * WORLD_SCALE;
  const CH4_CRYSTAL_BOSS_FINAL_CORE_WINDOW_MS = 7000;
  const CH4_CRYSTAL_BOSS_FINAL_RETURN_MS = 1250;
  // Failed 10% ultimate plays through the ice-prison reveal and a full 2s hold
  // before the Final Judgement / Game Over panel is allowed to appear.
  const CH4_CRYSTAL_BOSS_FINAL_FAILURE_PLATFORM_AT = 3900;
  const CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_GLOW_AT = 5200;
  const CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_TRANSFORM_AT = 5550;
  const CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_COMPLETE_AT = 6250;
  const CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_HOLD_MS = 2000;
  const CH4_CRYSTAL_BOSS_FINAL_FAILURE_MS = CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_COMPLETE_AT + CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_HOLD_MS;
  // A small visual-only downward adjustment; player collision/platform anchors stay unchanged.
  const CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_DROP = 40 * WORLD_SCALE;
  const CH4_BOSS_ASSETS = {
    background: `${CH4_BOSS_ROOT}chapter4_boss_background.webp`,
    bullet: `${CH4_BOSS_ROOT}chapter4_boss_1_bullet_.webp`,
    spike: `${CH4_BOSS_ROOT}chapter4_boss_skill2.webp`,
    beam: `${CH4_BOSS_ROOT}chapter4_boss_skill4.webp?v=20261115-lotus-core-warning-v4`,
    petals: Array.from({length: 6}, (_, i) => `${CH4_BOSS_ROOT}chapter4_boss_1_layer${i + 1}.webp`),
    core: `${CH4_BOSS_ROOT}chapter4_boss_1_layer7.webp`
  };
  let stageStartedAt = performance.now();
  let waveRuntime = new Map();
  let activeCheckpoint = null;
  let sceneObjectCooldowns = new Map();
  let sceneObjectActiveFrom = new Map();
  let sceneObjectActiveUntil = new Map();
  let activatedCheckpoints = new Set();
  let checkpointTouching = new Set();

  // Chapter 4 normal enemies now use the same hit feedback and body-spacing
  // rules as Chapter 1–3. These values mirror GAME_TUNING.enemyHitStun.
  const CH4_ENEMY_HIT_COMBO_GAP_MS = 1100;
  const CH4_ENEMY_HIT_STUN_MS = 260;
  const CH4_ENEMY_HIT_POSE_MS = 300;
  const CH4_ENEMY_HIT_FLASH_TIMER_MS = 180;

  function chapter4EnemyKeepOutGap(enemy) {
    // Equivalent to game.js getHeroEnemyKeepOutGap(), converted to Canvas units.
    return Math.max(62 * VIEW_SCALE, hero.w * .24 + enemy.w * .22 + 14 * VIEW_SCALE);
  }

  function keepChapter4HeroAndEnemyApart(enemy, minX, maxX) {
    if (!enemy || enemy.hp <= 0 || enemy.isBoss || !enemyOnSamePlatform(enemy)
        || hero.dash > 0 || performance.now() < hero.knockbackUntil) return;
    const verticalGap = Math.abs((hero.y + hero.h / 2) - (enemy.y + enemy.h / 2));
    if (verticalGap > Math.max(hero.h, enemy.h) * .55) return;
    const heroCenter = hero.x + hero.w / 2;
    const delta = enemy.x - heroCenter;
    const direction = Math.sign(delta) || hero.face || 1;
    const gap = chapter4EnemyKeepOutGap(enemy);
    if (Math.abs(delta) >= gap) return;

    // As in Chapters 1–3: stop the player when moving into an enemy; otherwise
    // let the approaching enemy yield back to the same safe center-to-center gap.
    if (Math.abs(hero.vx) > .05 && hero.vx * direction > 0) {
      const safeHeroCenter = enemy.x - direction * gap;
      hero.x = clamp(safeHeroCenter - hero.w / 2, 0, Math.max(0, worldW - hero.w));
      hero.vx = 0;
      return;
    }

    const nextEnemyX = clamp(heroCenter + direction * gap, minX, maxX);
    if (Math.abs(nextEnemyX - heroCenter) < gap - 1) {
      const safeHeroCenter = nextEnemyX - direction * gap;
      hero.x = clamp(safeHeroCenter - hero.w / 2, 0, Math.max(0, worldW - hero.w));
      hero.vx = 0;
    }
    enemy.x = nextEnemyX;
    enemy.y = enemySurfaceAt(enemy, platformPoses.get(enemy.platformId) || platformPose((stage?.platforms || []).find(p => p.id === enemy.platformId), motionTime)) - enemy.h;
  }

  // Bosses have their own AI update path, so they need a separate player
  // keep-out check. Keep a small center gap without changing Boss movement,
  // hitboxes, attacks, jumps, or airborne cinematic phases.
  function keepChapter4HeroAndBossApart(enemy) {
    if (!enemy || !enemy.isBoss || enemy.hp <= 0 || !hero.ground || hero.dash > 0
        || performance.now() < hero.knockbackUntil || !hero.platformId
        || hero.platformId !== enemy.platformId) return;
    const state = enemy.crystalBoss;
    if (state?.hop || state?.flight) return;
    const heroCenter = hero.x + hero.w / 2;
    const delta = enemy.x - heroCenter;
    const direction = Math.sign(delta) || hero.face || 1;
    const gap = Math.max(62 * VIEW_SCALE, hero.w * .24 + 14 * VIEW_SCALE);
    if (Math.abs(delta) >= gap) return;
    const safeHeroCenter = enemy.x - direction * gap;
    hero.x = clamp(safeHeroCenter - hero.w / 2, 0, Math.max(0, worldW - hero.w));
    hero.vx = 0;
  }

  function applyChapter4EnemyHitFeedback(enemy, now, kind = 'thrust') {
    if (!enemy || enemy.hp <= 0) return;
    const heavyHit = kind === 'bash' || kind === 'special' || kind === 'ultimate';
    enemy.hitPoseDuration = kind === 'ultimate' ? 360 : (enemy.type === 'chapter4_boss_1' ? (heavyHit ? 340 : 280) : CH4_ENEMY_HIT_POSE_MS);
    enemy.hitUntil = now + enemy.hitPoseDuration;
    enemy.flashDuration = enemy.type === 'chapter4_boss_1' ? (heavyHit ? 240 : 190) : CH4_ENEMY_HIT_FLASH_TIMER_MS;
    enemy.flash = enemy.flashDuration;
    enemy.actionUntil = 0;
    enemy.pose = 'hit';
    enemy.isWalking = false;
    if(enemy.type==='chapter4_boss_1'&&enemy.crystalBoss){
      // Boss 1–3 style feedback: strong sprite flash, visible recoil, impact sparks,
      // and a short hit-stop. Only the rendered pose reacts; the Queen's platform,
      // world X and feet anchor remain fixed (no knockback into another platform).
      const state=enemy.crystalBoss;
      state.hitLockUntil=enemy.hitUntil;
      state.hitFlashUntil=now+enemy.flashDuration;
      state.hitRecoilStartedAt=now;
      state.hitRecoilUntil=now+(heavyHit?250:205);
      state.hitRecoilDirection=Math.sign(enemy.x-(hero.x+hero.w/2))||1;
      state.hitRecoilStrength=heavyHit?1.45:1;
      state.hitStopUntil=now+(heavyHit?72:42);
      chapter4BossHitStopUntil=Math.max(chapter4BossHitStopUntil,state.hitStopUntil);
      state.hitCameraShakeUntil=now+(heavyHit?160:95);
      state.hitCameraShakeStrength=heavyHit?7:3.5;
      if(now-(Number(state.hitComboLastAt)||0)>CH4_ENEMY_HIT_COMBO_GAP_MS)state.hitComboCount=0;
      state.hitComboLastAt=now;
      state.hitComboCount=(Number(state.hitComboCount)||0)+1;
      if(state.hop||state.flight){
        state.hop=null;
        state.flight=null;
        const platform=crystalBossFixedPlatform(enemy.platformId);
        if(platform){
          enemy.y=(crystalBossSurface(platform,enemy.x)??(enemy.y+enemy.h))-enemy.h;
          enemy.lastPose=crystalBossPlatformPose(platform);
        }
        state.hopNextAt=Math.max(Number(state.hopNextAt)||0,enemy.hitUntil+900);
      }
      spawnEnemyImpactBurst(enemy.x,enemy.y+enemy.h*.46);
      return;
    }

    // Match Chapter 1–3 hit displacement: thrust 5%, bash 8%, special 11%,
    // and Goddess ultimate 3.5% of the visible stage width.
    const ratio = kind === 'bash' ? .08 : kind === 'special' ? .11 : kind === 'ultimate' ? .035 : .05;
    const direction = Math.sign(enemy.x - (hero.x + hero.w / 2)) || hero.face || 1;
    const pose = platformPoses.get(enemy.platformId) || platformPose((stage?.platforms || []).find(p => p.id === enemy.platformId), motionTime);
    const bounds = enemyPlatformBounds(enemy, pose);
    enemy.x = clamp(enemy.x + direction * VIEW_W * ratio * VIEW_SCALE, bounds.min, bounds.max);

    // The main game pauses an ordinary enemy's chase/attack on every second hit
    // inside an 1100ms combo window. The hit pose/flash/knockback still happen
    // on every hit, independently of this short AI stun.
    if (now - (Number(enemy.hitComboLastAt) || 0) > CH4_ENEMY_HIT_COMBO_GAP_MS) enemy.hitComboCount = 0;
    enemy.hitComboLastAt = now;
    enemy.hitComboCount = (Number(enemy.hitComboCount) || 0) + 1;
    if (enemy.hitComboCount % 2 === 0) {
      enemy.hitStunUntil = now + CH4_ENEMY_HIT_STUN_MS;
      enemy.lastAttack = now;
      enemy.actionUntil = enemy.hitStunUntil;
    }
  }

  function makeHero() {
    return { x: 145, y: 1090 - HERO_H, vx: 0, vy: 0, w: HERO_W, h: HERO_H,
      ground: false, platformId: null, face: 1, dash: 0, dashCooldown: 0, airDashUsed: false, airDashHitDone: false,
      attack: 0, bashAnim: 0, specialAnim: 0, specialEffect: 0,
      specialHitDone: true, specialFacing: 1,
      hp: 100, mp: 65, gems: 3, invuln: 0,
      // 受敵人攻擊時：閃爍兩次、向攻擊者反方向擊退，短暫鎖定操作。
      hitFlashStartedAt: 0, hitFlashUntil: 0, inputLockUntil: 0, attackMoveLockUntil: 0, knockbackUntil: 0 };
  }
  function asset(src) {
    if (!src) return null;
    if (imageCache.has(src)) return imageCache.get(src);
    const img = new Image(); imageCache.set(src, img);
    if (String(src).startsWith('asset://')) {
      const bridge = window.PrinceEnemyRegistryV2;
      if (bridge?.resolveSource) {
        bridge.resolveSource(src).then(url => { if (url && !img.src) img.src = url; else if (url) img.src = url; })
          .catch(error => { img.dataset.assetError = error?.message || 'Enemy asset unavailable'; console.error(`Chapter 4 enemy image load failed: ${src}`, error); });
      } else {
        img.dataset.assetError = 'Enemy Registry V2 bridge is not loaded';
        console.error(`Chapter 4 enemy image cannot load without Registry bridge: ${src}`);
      }
    } else {
      img.src = externalAssetData[src] || src;
    }
    return img;
  }
  // Preload the 10% defeat artwork before the cinematic starts so the heroine
  // cannot fade out before hero_ice finishes downloading.
  asset(sprites.ice);
  function setStatus(message) { const el = $('status'); if (el) el.textContent = message; const stageStatus = $('stageStatus'); if (stageStatus) stageStatus.textContent = message; }
  function playAudio(audio) { if(audioRuntime?.getConfig?.().settings?.sfxEnabled===false)return; try { audio.pause(); audio.currentTime = 0; const p = audio.play(); if (p?.catch) p.catch(() => {}); } catch (_) {} }
  // Stage scene sounds are independent from the hitbox and are loaded from the
  // chapter-scoped audio asset path exported by Stage Editor.
  function playSceneObjectAudio(object) {
    const src = String(object?.audioSrc || '').trim();
    if (!src || audioRuntime?.getConfig?.().settings?.sfxEnabled === false) return;
    let audio = sceneAudioCache.get(src);
    if (!audio) {
      audio = new Audio(externalAssetData[src] || src);
      audio.preload = 'auto';
      sceneAudioCache.set(src, audio);
    } else if (externalAssetData[src] && audio.src !== externalAssetData[src]) {
      audio.src = externalAssetData[src];
    }
    audio.volume = clamp(Number(object.audioVolume ?? 80), 0, 100) / 100;
    playAudio(audio);
  }
  function startMusic() { if (!musicEnabled) return; const row=audioRuntime?.applyMusic?.(bgm,{chapter:4,stageId:currentStageId,stageMusic:stage?.music||'',loop:stage?.musicLoop!==false},'audio/fantasy_rpg_bgm.ogg',stage?.musicVolume??.28); if(!audioRuntime){bgm.volume=.28;if(stage?.music&&bgm.src!==new URL(stage.music,document.baseURI).href){bgm.src=stage.music;bgm.load();}} try { const p = bgm.play(); if (p?.then) p.then(() => { musicStarted = true; }).catch(() => {}); } catch (_) {} }
  function unlockAudio() { if (musicEnabled && !musicStarted) startMusic(); }
  function stageById(id) { return project.stages.find(s => s.id === id) || null; }
  const ENEMY_TYPES = Object.fromEntries(Array.from({length:11},(_,index)=>{const id=`chapter4_enemy_${index+1}`;return [id,{root:`images/chapter4/enemies/${id}/${id}_`,projectile:`images/chapter4/enemies/${id}/${id}_projectile.webp`}];}));
  function enemyRegistryRecord(type) {
    return window.PrinceEnemyRegistryV2?.get?.(type)
      || window.PRINCE_ENEMY_REGISTRY?.enemies?.find?.(record => record.id === type)
      || window.PRINCE_ENEMY_REGISTRY_SEED?.find?.(record => record.id === type)
      || window.PRINCE_BOSS_CONFIG?.bosses?.find?.(record => record.id === type)
      || null;
  }
  function resolveEnemyProjectilePath(source,type,typeDef,registryRecord) {
    const configured=String(source.projectilePath||'').trim();
    const exactProjectile=registryRecord?.animations?.projectile?.frames?.[0]?.path
      || registryRecord?.animations?.projectile?.frames?.[0]?.src
      || '';
    const normalFrame=registryRecord?.animations?.normal?.frames?.[0]?.path
      || registryRecord?.animations?.normal?.frames?.[0]?.src
      || '';
    const normalLegacy=`${source.spriteRoot||typeDef.root||''}normal.webp`;
    // Repair Stage configs previously exported while Registry's generic pose
    // fallback incorrectly returned normal.webp for a missing projectile action.
    if(configured && (configured===normalFrame || configured===normalLegacy)) {
      return exactProjectile || typeDef.projectile || '';
    }
    return configured || exactProjectile || typeDef.projectile || '';
  }
  function syncRegisteredEnemyTypes() {
    const rows=[...(window.PrinceEnemyRegistryV2?.list?.() || window.PRINCE_ENEMY_REGISTRY?.enemies || []),...(window.PRINCE_BOSS_CONFIG?.bosses||[])];
    rows.forEach(record => {
      if(!record?.id || !/^chapter4_(?:enemy|boss)_\d+$/.test(record.id)) return;
      const old=ENEMY_TYPES[record.id] || {};
      ENEMY_TYPES[record.id]={
        root:old.root || `images/enemies_v2/${record.id}/`,
        projectile:record.animations?.projectile?.frames?.[0]?.path || old.projectile || '',
        registry:true
      };
    });
  }
  syncRegisteredEnemyTypes();
  function registrySpritePath(type, pose='normal', timeMs) {
    const bridge=window.PrinceEnemyRegistryV2;
    const frame=String(pose).startsWith('walk') ? bridge?.frameFor?.(type,'walk',timeMs) : (bridge?.frameForExact?.(type,pose,timeMs)||bridge?.frameFor?.(type,pose,timeMs));
    return frame?.path || frame?.src || null;
  }
  function enemySpritePath(typeOrEnemy, pose='normal', timeMs) {
    const type=typeof typeOrEnemy==='string'?typeOrEnemy:typeOrEnemy?.type;
    if(type==='chapter4_boss_1'){
      const record=enemyRegistryRecord(type);
      const walkAction=record?.animations?.walk;
      const walkFrames=Array.isArray(walkAction?.frames)?walkAction.frames:[];
      if(pose==='walk'){
        // Never collapse the Queen's gait to four frames because a stale V2
        // browser record contains an incomplete walk action. Use registered art
        // only when all eight frames are present; otherwise use the verified set.
        const fps=Math.max(1,Math.min(60,Number(walkAction?.fps)||8));
        const frameIndex=Math.floor(Math.max(0,Number(timeMs)||0)*fps/1000)%8;
        if(walkFrames.length===8){const frame=walkFrames[frameIndex];return frame?.path||frame?.src||`images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk${frameIndex+1}.webp`;}
        return `images/chapter4/enemies/chapter4_boss/chapter4_boss_1_walk${frameIndex+1}.webp`;
      }
      const registered=registrySpritePath(type,pose,timeMs);
      if(registered)return registered;
      const root='images/chapter4/enemies/chapter4_boss/chapter4_boss_1_';
      if(pose==='attack' || pose==='attack_1' || pose==='hit' || pose==='idle' || pose==='normal') return `${root}${pose}.webp`;
      return `${root}normal.webp`;
    }
    // Other enemies continue to use the shared Dynamic Enemy Library V2 resolver.
    const registered=registrySpritePath(type,pose,timeMs);
    if(registered)return registered;
    // Registry frames are full file paths (including asset:// IDs); never append a pose suffix to them.
    const def=ENEMY_TYPES[type]||ENEMY_TYPES.chapter4_enemy_1;
    const spriteRoot=typeof typeOrEnemy==='object'?(typeOrEnemy.spriteRoot||def.root):def.root;
    return `${spriteRoot}${pose}.webp`;
  }
  function enemySurfaceAt(enemy, pose) {
    const platform=(stage?.platforms||[]).find(p=>p.id===enemy.platformId);
    if(!platform)return Number(enemy.y||0)*WORLD_SCALE;
    const segment=getStandSegment(platform,pose||platformPoses.get(platform.id)||platformPose(platform,motionTime));
    const minX=Math.min(segment[0].x,segment[1].x),maxX=Math.max(segment[0].x,segment[1].x);
    return lineYAtX(segment,clamp(enemy.x,minX,maxX));
  }
  function enemyPlatformBounds(enemy,pose) {
    const platform=(stage?.platforms||[]).find(p=>p.id===enemy.platformId);
    if(!platform)return {min:0,max:worldW};
    const seg=getStandSegment(platform,pose||platformPoses.get(platform.id)||platformPose(platform,motionTime));
    const span=Math.max(1,Math.abs(seg[1].x-seg[0].x));
    const margin=enemy.type==='chapter4_boss_1'?Math.min(span*.42,Math.max(10,enemy.w*.35)):Math.max(10,enemy.w*.35);
    const lo=Math.min(seg[0].x,seg[1].x),hi=Math.max(seg[0].x,seg[1].x);
    return {min:lo+margin,max:Math.max(lo+margin,hi-margin)};
  }

  function platformPose(p, timeMs) {
    let dx = 0, dy = 0;
    if (p.kind === 'moving' && p.loop?.from && p.loop?.to) {
      const ax = Number(p.loop.from.x) * WORLD_SCALE, ay = Number(p.loop.from.y) * WORLD_SCALE;
      const bx = Number(p.loop.to.x) * WORLD_SCALE, by = Number(p.loop.to.y) * WORLD_SCALE;
      const dist = Math.hypot(bx - ax, by - ay);
      if (dist > 1) {
        const speed = Math.max(1, Number(p.speed || 80) * WORLD_SCALE), pause = Math.max(0, Number(p.pauseSeconds) || 0);
        const oneWay = dist / speed, cycle = Math.max(.001, oneWay * 2 + pause * 2), t = (timeMs / 1000) % cycle;
        let ratio;
        if (t < oneWay) ratio = t / oneWay;
        else if (t < oneWay + pause) ratio = 1;
        else if (t < oneWay * 2 + pause) ratio = 1 - (t - oneWay - pause) / oneWay;
        else ratio = 0;
        dx = (bx - ax) * ratio; dy = (by - ay) * ratio;
      }
    }
    return { x1: Number(p.x1) * WORLD_SCALE + dx, x2: Number(p.x2) * WORLD_SCALE + dx, y: Number(p.y) * WORLD_SCALE + dy, dx, dy };
  }
  function computePoses(timeMs) {
    const map = new Map();
    (stage?.platforms || []).forEach(p => map.set(p.id, platformPose(p, timeMs)));
    return map;
  }
  function platformVisualMetrics(p,pose) {
    const image=p.imageSrc?asset(p.imageSrc):null,span=Math.max(20,pose.x2-pose.x1);
    const width=image?.complete&&image.naturalWidth?span*clamp(Number(p.imageScale??100),10,300)/100:span;
    const height=image?.complete&&image.naturalWidth&&image.naturalHeight?width*image.naturalHeight/image.naturalWidth:Math.max(20,Number(p.imageHeight)||52)*WORLD_SCALE;
    return {cx:(pose.x1+pose.x2)/2+Number(p.imageOffsetX||0)*WORLD_SCALE,cy:pose.y+Number(p.imageOffsetY||0)*WORLD_SCALE+height/2,width,height,rotation:(Number(p.imageRotation)||0)*Math.PI/180};
  }
  function imagePointToWorld(point,m) {
    const lx=(point.x-.5)*m.width,ly=(point.y-.5)*m.height,c=Math.cos(m.rotation),sn=Math.sin(m.rotation);
    return {x:m.cx+c*lx-sn*ly,y:m.cy+sn*lx+c*ly};
  }
  function getStandSegment(p,pose) {
    if(!p.standLine)return [{x:pose.x1,y:pose.y},{x:pose.x2,y:pose.y}];
    const m=platformVisualMetrics(p,pose);
    return [imagePointToWorld({x:p.standLine.x1,y:p.standLine.y1},m),imagePointToWorld({x:p.standLine.x2,y:p.standLine.y2},m)];
  }
  function lineYAtX(segment,x) {
    const [a,b]=segment,dx=b.x-a.x;
    if(Math.abs(dx)<.001)return (a.y+b.y)/2;
    const t=clamp((x-a.x)/dx,0,1);return a.y+(b.y-a.y)*t;
  }
  // The same support threshold is used for slope attachment and fresh landings.
  // Narrow platforms remain usable, while a tiny edge overlap cannot cause flicker.
  function heroPlatformSupport(segment) {
    const minX=Math.min(segment[0].x,segment[1].x),maxX=Math.max(segment[0].x,segment[1].x);
    const footLeft=hero.x+hero.w*.2,footRight=hero.x+hero.w*.8;
    const overlapLeft=Math.max(footLeft,minX),overlapRight=Math.min(footRight,maxX);
    const platformWidth=Math.max(0,maxX-minX);
    const required=Math.min(hero.w*.30,Math.max(8,platformWidth*.45));
    if(overlapRight-overlapLeft<required)return null;
    return {footX:clamp(hero.x+hero.w*.5,overlapLeft,overlapRight),overlapLeft,overlapRight};
  }
  // Match the original Chapter 1–3 background scale. The old 1774x248 art was
  // enlarged to the fixed camera height. Keep that exact pixel-to-camera scale
  // for the new square image: its width keeps the old horizontal travel distance,
  // while its extra image height creates vertical platforming space.
  function prepareSideScrollStage(sourceStage) {
    const prepared = clone(sourceStage);
    const backgroundWidth = Math.max(1, Number(prepared.backgroundWidth) || Number(prepared.width) || 1774);
    const backgroundHeight = Math.max(1, Number(prepared.backgroundHeight) || Number(prepared.height) || 1774);
    const authoredWidth = Math.max(1, Number(prepared.worldWidth) || Number(prepared.width) || backgroundWidth);
    const manualWorldWidth = prepared.worldWidthManual === true;
    const worldWidthSource = manualWorldWidth ? Math.max(backgroundWidth, authoredWidth) : backgroundWidth;
    const worldWidth = worldWidthSource * WORLD_SCALE;
    const worldHeight = backgroundHeight * WORLD_SCALE;
    prepared.worldWidthManual = manualWorldWidth;
    prepared.backgroundWidth = backgroundWidth;
    prepared.backgroundHeight = backgroundHeight;
    prepared.sourceWorldWidth = worldWidthSource;
    prepared.worldWidth = Math.round(worldWidth);
    prepared.width = prepared.worldWidth;
    prepared.height = Math.round(worldHeight);
    prepared.runtimeWorldScale = WORLD_SCALE;
    return { stage: prepared, worldWidth: worldWidth, worldHeight: worldHeight };
  }
  function drawWorldBackground(image) {
    if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return;
    // Draw the single tall image at the same scale as the old short BG. The
    // fixed camera crops a window from it; there is no fit-to-screen or tiling.
    ctx.drawImage(image, 0, 0, image.naturalWidth * WORLD_SCALE, image.naturalHeight * WORLD_SCALE);
  }
  function runtimeAIConfig(id){return window.PRINCE_ENEMY_AI_CONFIG?.enemies?.find?.(item=>item.id===id)||null;}
  function runtimeBossConfig(record, source={}) {
    return source.bossConfig || record?.bossConfig || window.PRINCE_BOSS_CONFIG?.bosses?.find?.(b=>b.id===record?.id)?.bossConfig || null;
  }
  function buildRuntimeEnemy(source,index=0) {
    const requestedType=String(source.type||'chapter4_enemy_1');
    const registryRecord=enemyRegistryRecord(requestedType);
    if (/^chapter[56]_(?:enemy|boss)_\d+$/.test(requestedType)) {
      setStatus(`${requestedType} 尚未有 Chapter 5／6 正式 Runtime；此版本只接通 Chapter 4 自訂敵人。`);
      return null;
    }
    const type=(ENEMY_TYPES[requestedType] || registryRecord || requestedType==='chapter4_boss_1')?requestedType:'chapter4_enemy_1';
    const record=enemyRegistryRecord(type);
    const exportedAI=runtimeAIConfig(type)||{};
    const typeDef=ENEMY_TYPES[type]||ENEMY_TYPES.chapter4_enemy_1;
    const bossConfig=runtimeBossConfig(record,source);
    const isBoss=source.isBoss===true||source.isBoss===1||source.boss===true||source.boss===1||source.boss==='1'||source.category==='boss'||source.enemyType==='boss'||record?.type==='boss'||/boss/i.test(type);
    let platformId=source.platformId||'';
    let platform=(stage.platforms||[]).find(p=>p.id===platformId);
    if(type==='chapter4_boss_1'&&platform?.kind!=='fixed'){
      platform=(stage.platforms||[]).find(p=>p.kind==='fixed')||null;
      platformId=platform?.id||'';
    }
    if(!platform&&stage.platforms?.length){
      platform=type==='chapter4_boss_1'?(stage.platforms.find(p=>p.kind==='fixed')||null):(stage.platforms.find(p=>p.label==='P2')||stage.platforms[1]||stage.platforms[0]);
      platformId=platform?.id||'';
    }
    // Boss Library size (%) remains the base size. Chapter 4 Stage 4's Ice Queen
    // uses a 1x instance multiplier; Boss Editor's 120% profile is separate.
    // Apply the instance multiplier to BOTH sprite and collision dimensions.
    const isStage4Queen = type==='chapter4_boss_1' && stage?.id==='chapter4_stage4';
    const stage4QueenScale = isStage4Queen ? clamp(Number(source.sizeMultiplier)||1,1,5) : 1;
    const bossProfileScale = clamp(Number(bossConfig?.size)||100,10,1000)/100;
    // Stage 4's saved per-instance width/height are the base dimensions (200 in
    // the current project); Boss Editor's Size field is a percentage of that base.
    const baseSize=isStage4Queen
      ? Math.max(40,Number(source.width||source.size||record?.normalSize||100)*bossProfileScale)
      : Math.max(40,Number(isBoss?(bossConfig?.size||record?.normalSize||source.width||source.size||100):(source.width||source.size||bossConfig?.size||record?.normalSize||100)));
    const normalSize=baseSize*stage4QueenScale;
    const w=normalSize*WORLD_SCALE,h=normalSize*WORLD_SCALE;
    const maxHp=Math.max(1,Number(source.maxHp ?? source.maxHP ?? source.hp ?? bossConfig?.maxHp ?? record?.hp ?? 3)||3);
    const currentHp=clamp(Number(source.hp ?? maxHp)||maxHp,0,maxHp);
    const resolvedSpriteRoot=(!source.spriteRoot||(type!=='chapter4_enemy_1'&&source.spriteRoot==='images/chapter4/enemies/chapter4_enemy_1/chapter4_enemy_1_'))?typeDef.root:source.spriteRoot;
    const aiSource=source.ai||{};
    const attackModeRaw=aiSource.attackMode ?? bossConfig?.attackMode ?? exportedAI.attackMode ?? record?.attackMode;
    const storedAIType=aiSource.aiType||exportedAI.aiType||record?.aiType||(isBoss?'boss':'legacy-runtime');
    const aiType=(storedAIType==='not-connected'||storedAIType==='custom')?(record?.legacy?'legacy-runtime':'chase'):storedAIType;
    const enemy={id:source.id||`enemy_${index+1}`,label:source.label||record?.name||`E${index+1}`,displayName:bossConfig?.healthBarLabel||source.displayName||source.label||record?.name||`E${index+1}`,
      type,spriteRoot:resolvedSpriteRoot,projectilePath:resolveEnemyProjectilePath({...source,spriteRoot:resolvedSpriteRoot},type,typeDef,record),registryRecordId:record?.id||null,sizeMultiplier:stage4QueenScale,
      x:Number(source.x??80)*WORLD_SCALE,y:Number(source.y??0)*WORLD_SCALE,w,h,platformId,
      isBoss,hp:currentHp,maxHp,flash:0,hitUntil:0,hitPoseDuration:CH4_ENEMY_HIT_POSE_MS,hitStunUntil:0,hitComboCount:0,hitComboLastAt:0,actionUntil:0,lastAttack:0,deathAt:null,pose:'normal',facing:source.facing||'left',
      bossConfig:bossConfig?clone(bossConfig):null,phaseIndex:-1,phaseConfig:null,spawnedAt:performance.now(),phaseStartedAt:0,introStartedAt:0,introUntil:0,deathDurationMs:Math.max(500,Number(bossConfig?.deathDurationMs)||2450),
      patrol:{points:Array.isArray(source.patrol?.points)?clone(source.patrol.points):[],speed:Math.max(1,Number(source.patrol?.speed ?? record?.movementSpeed)||70)*WORLD_SCALE,pauseSeconds:Math.max(0,Number(source.patrol?.pauseSeconds??.5)),mode:source.patrol?.mode||'pingpong'},
      ai:{aiType,attackMode:[1,2,3].includes(Number(attackModeRaw))?Number(attackModeRaw):null,
        alertRange:Math.max(50,Number(aiSource.alertRange ?? exportedAI.detectionRange ?? record?.detectionRange ?? bossConfig?.detectionRange)||430)*WORLD_SCALE,
        attackRange:Math.max(30,Number(aiSource.attackRange ?? exportedAI.attackRange ?? bossConfig?.attackRange ?? record?.attackRange)||230)*WORLD_SCALE,
        attackCooldownMs:Math.max(100,Number(aiSource.attackCooldownMs ?? exportedAI.attackCooldownMs ?? bossConfig?.cooldownMs)||1450),
        damage:Math.max(0,Number(aiSource.damage ?? exportedAI.damage ?? bossConfig?.damage ?? record?.attackDamage)||1),
        attackPoseMs:Math.max(100,Number(aiSource.attackPoseMs)||430),
        movementSpeed:Math.max(1,Number(aiSource.movementSpeed ?? exportedAI.movementSpeed ?? bossConfig?.movementSpeed ?? record?.movementSpeed)||150)*WORLD_SCALE,
        keepDistance:Math.max(30,Number(aiSource.keepDistance ?? exportedAI.keepDistance ?? bossConfig?.attackRange ?? record?.attackRange)||190)*WORLD_SCALE},
      routeIndex:0,routeDir:1,routePause:0,patrolMin:0,patrolMax:0,lastPlatformX1:null,initialX:Number(source.x??80)*WORLD_SCALE,waveId:source.waveId||null};
    if(type==='chapter4_boss_1'){
      const now=performance.now();
      enemy.crystalBoss={lastPhaseIndex:-1,hop:null,hopNextAt:now+3000,nextAttackAt:now+1600,lastSpikeAt:now+4800,
        backgroundCycleStartedAt:0,backgroundPersistent:false,finalMode:false,finalStartedAt:0,finalSequence:'',
        finalDetonationAt:0,finalWon:false,finalFailed:false,coreExposedAt:0,coreExposedUntil:0,coreWeakpointDamage:0,
        coreHitCount:0,coreGrowthFrom:1,coreGrowthTo:1,coreGrowthStartedAt:0,coreGrowthDuration:240,coreBreakPendingUntil:0,
        coreCameraShakeStartedAt:0,coreCameraShakeUntil:0,coreCameraShakeStrength:11.5,
        coreHitPulseUntil:0,coreHitPulseAt:0,attackSequence:null,platformSpikeCursor:0,sideStormNextSide:-1,
        pendingCoreExposureAt:0,flight:null,phaseName:'冰晶初醒',
        nextGlobalFootAt:now+2100,beamThresholdCursor:90,nextFrostRoadAt:0,frostRoadCursor:0};
    }
    if(bossConfig?.introMs>0){enemy.introStartedAt=performance.now();enemy.introUntil=enemy.introStartedAt+Number(bossConfig.introMs);enemy.pose=bossConfig.introAction||'intro';if(bossConfig.introSfx)playOptionalSfx(bossConfig.introSfx,.55);}
    if(platform){const pose=platformPose(platform,0),bounds=enemyPlatformBounds(enemy,pose);enemy.patrolMin=bounds.min;enemy.patrolMax=bounds.max;enemy.x=clamp(enemy.x,bounds.min,bounds.max);enemy.y=enemySurfaceAt(enemy,pose)-enemy.h;enemy.lastPlatformX1=pose.x1;}
    return enemy;
  }
  function stageRectOverlap(object){
    const x=Number(object.x||0)*WORLD_SCALE,y=Number(object.y||0)*WORLD_SCALE,w=Math.max(1,Number(object.width||70))*WORLD_SCALE,h=Math.max(1,Number(object.height||70))*WORLD_SCALE;
    return hero.x<x+w/2&&hero.x+hero.w>x-w/2&&hero.y<y+h/2&&hero.y+hero.h>y-h/2;
  }
  function drawSceneObjectArt(object, now, fallbackWidth) {
    const frames = (Array.isArray(object.imageFrames) && object.imageFrames.length
      ? object.imageFrames : (object.imageSrc ? [object.imageSrc] : [])).filter(Boolean);
    if (!frames.length) return false;
    const frameMs = clamp(Number(object.animationFrameMs ?? 120), 50, 1000);
    const framePath = frames.length > 1 ? frames[Math.floor(now / frameMs) % frames.length] : frames[0];
    const image = framePath ? asset(framePath) : null;
    if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return false;
    const visualWidth = Number(object.visualWidth || fallbackWidth || object.width || 120);
    const drawW = Math.max(1, visualWidth) * WORLD_SCALE * clamp(Number(object.imageScale ?? 100), 10, 300) / 100;
    const drawH = drawW * image.naturalHeight / image.naturalWidth;
    const x = Number(object.x || 0) * WORLD_SCALE + Number(object.imageOffsetX || 0) * WORLD_SCALE;
    const y = Number(object.y || 0) * WORLD_SCALE + Number(object.imageOffsetY || 0) * WORLD_SCALE;
    ctx.save();
    ctx.globalAlpha = clamp(Number(object.imageOpacity ?? 100), 0, 100) / 100;
    ctx.translate(x, y);
    ctx.rotate((Number(object.imageRotation) || 0) * Math.PI / 180);
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return true;
  }
  function exitIsUnlocked(exit){
    if(!exit || exit.unlockCondition!=='bossDefeated') return true;
    const requiredId=String(exit.requiredBossEnemyId||'');
    if(!requiredId) return false;
    const boss=enemies.find(e=>e.id===requiredId);
    if(boss && boss.hp<=0){defeatedStageEnemyIds.add(boss.id);defeatedStageEnemyTypes.add(boss.type);}
    return defeatedStageEnemyIds.has(requiredId);
  }
  // Stage 4: the Queen's corpse must finish fading before any portal effect begins.
  // Then show a brief magical glow that fades away, followed by the portal reveal.
  function bossExitVisualState(exit,now){
    if(!exit||exit.unlockCondition!=='bossDefeated')return {ready:true,glowAlpha:0,portalAlpha:1};
    const requiredId=String(exit.requiredBossEnemyId||'');
    const boss=enemies.find(e=>e.id===requiredId);
    if(boss&&boss.hp<=0&&boss.deathAt!==null&&boss.deathAt!==undefined){
      const corpseEnd=Number(boss.deathAt)+(Number(boss.deathDurationMs)||2450);
      bossExitRevealAt.set(exit.id,corpseEnd);
    }
    const revealAt=bossExitRevealAt.get(exit.id);
    if(!Number.isFinite(revealAt)||now<revealAt)return {ready:false,glowAlpha:0,portalAlpha:0};
    const elapsed=now-revealAt,glowDuration=850,portalFadeDuration=650;
    if(elapsed<glowDuration){
      const t=clamp(elapsed/glowDuration,0,1);
      return {ready:false,glowAlpha:1-t,portalAlpha:0};
    }
    const portalAlpha=clamp((elapsed-glowDuration)/portalFadeDuration,0,1);
    return {ready:portalAlpha>=1,glowAlpha:0,portalAlpha};
  }
  function drawBossExitGlow(exit,alpha){
    if(alpha<=0)return;
    const x=Number(exit.x||0)*WORLD_SCALE,y=Number(exit.y||0)*WORLD_SCALE;
    const w=Math.max(1,Number(exit.width||72))*WORLD_SCALE,h=Math.max(1,Number(exit.height||112))*WORLD_SCALE;
    const radius=Math.max(w,h)*1.35;
    // Keep only a soft diffuse glow. Do not draw the old white elliptical ring
    // that looked like an unexplained circular/oval frame around the exit.
    ctx.save();ctx.globalAlpha=clamp(alpha,0,1);
    const gradient=ctx.createRadialGradient(x,y,Math.max(2,radius*.06),x,y,radius);
    gradient.addColorStop(0,'rgba(230,250,255,.62)');
    gradient.addColorStop(.24,'rgba(118,224,255,.42)');
    gradient.addColorStop(.62,'rgba(91,145,255,.16)');
    gradient.addColorStop(1,'rgba(91,145,255,0)');
    ctx.fillStyle=gradient;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    ctx.restore();
  }
  function drawStageObjects(now){
    const groups=[['checkpoints','checkpoint'],['hazards','hazard'],['traps','trap'],['teleports','teleport'],['exits','exit'],['transitions','transition']];
    for(const [key,type] of groups){
      for(const o of stage?.[key]||[]){
        if(o.enabled===false)continue;
        let exitVisual=null;
        if(type==='exit'){
          if(!exitIsUnlocked(o))continue;
          exitVisual=bossExitVisualState(o,now);
          if(exitVisual.glowAlpha>0){drawBossExitGlow(o,exitVisual.glowAlpha);continue;}
          if(!exitVisual.ready&&exitVisual.portalAlpha<=0)continue;
        }
        const x=Number(o.x||0)*WORLD_SCALE,y=Number(o.y||0)*WORLD_SCALE;
        const w=Math.max(1,Number(o.width||70))*WORLD_SCALE,h=Math.max(1,Number(o.height||70))*WORLD_SCALE;
        ctx.save();
        const pulse=.72+.28*Math.sin(now/180);ctx.globalAlpha=.9;
        if(type==='checkpoint'){
          ctx.fillStyle=activatedCheckpoints.has(o.id)?'#70ffb0':'#39d98a';ctx.strokeStyle='#eafff4';ctx.shadowColor='#39d98a';ctx.shadowBlur=14*WORLD_SCALE;
          ctx.fillRect(x-w/2,y-h/2,w,h);ctx.strokeRect(x-w/2,y-h/2,w,h);
          ctx.fillStyle='#082d20';ctx.font=`bold ${16*WORLD_SCALE}px sans-serif`;ctx.textAlign='center';ctx.fillText('CP',x,y+5*WORLD_SCALE);
        } else {
          // Decorative images are rendered separately from collision / trigger areas.
          // A configured image replaces the default marker without changing its hitbox.
          const artObject=type==='exit'&&exitVisual&&exitVisual.portalAlpha<1
            ? {...o,imageOpacity:(Number(o.imageOpacity??100)*exitVisual.portalAlpha)}:o;
          const hasArt=drawSceneObjectArt(artObject,now,type==='transition'?100:(type==='exit'?120:Number(o.width||120)));
          if(!hasArt){
            if(type==='hazard'){
              // No default damage-box art: a missing decorative image must not
              // expose the invisible damage area as a visible rectangle.
            } else if(type==='trap'){
              const startsAt=sceneObjectActiveFrom.has(o.id)?sceneObjectActiveFrom.get(o.id):Infinity;
              const active=now>=startsAt&&(sceneObjectActiveUntil.get(o.id)||0)>=now;
              ctx.fillStyle=o.kind==='fire'?'#ff6b25':o.kind==='electric'?'#ffe04d':'#d99a36';
              ctx.strokeStyle=active?'#ffffff':'#fff1d2';ctx.lineWidth=(active?4:2)*WORLD_SCALE;ctx.globalAlpha=active?1:pulse;
              ctx.fillRect(x-w/2,y-h/2,w,h);ctx.strokeRect(x-w/2,y-h/2,w,h);
              ctx.fillStyle='#fff';ctx.font=`bold ${12*WORLD_SCALE}px sans-serif`;ctx.textAlign='center';ctx.fillText(active?'ACTIVE':'TRAP',x,y+4*WORLD_SCALE);
            } else if(type==='teleport'){
              ctx.strokeStyle='#6beaff';ctx.fillStyle='rgba(36,190,255,.20)';ctx.lineWidth=4*WORLD_SCALE;ctx.shadowColor='#28dfff';ctx.shadowBlur=20*WORLD_SCALE;
              ctx.beginPath();ctx.ellipse(x,y,w*.42,h*.42,0,0,Math.PI*2);ctx.fill();ctx.stroke();
              ctx.beginPath();ctx.ellipse(x,y,w*.22,h*.22,0,0,Math.PI*2);ctx.stroke();
            } else if(type==='exit'){
              // A configured portal image can still be loading on its first visible frame.
              // Do not flash the old rectangular placeholder while that image loads.
              const hasConfiguredPortalArt=(Array.isArray(o.imageFrames)&&o.imageFrames.some(Boolean))||!!o.imageSrc;
              if(!hasConfiguredPortalArt){
                ctx.strokeStyle='#c7a3ff';ctx.fillStyle='rgba(160,120,224,.18)';ctx.lineWidth=3*WORLD_SCALE;
                ctx.fillRect(x-w/2,y-h/2,w,h);ctx.strokeRect(x-w/2,y-h/2,w,h);
                ctx.beginPath();ctx.moveTo(x-10*WORLD_SCALE,y);ctx.lineTo(x+10*WORLD_SCALE,y);ctx.moveTo(x+3*WORLD_SCALE,y-8*WORLD_SCALE);ctx.lineTo(x+11*WORLD_SCALE,y);ctx.lineTo(x+3*WORLD_SCALE,y+8*WORLD_SCALE);ctx.stroke();
              }
            } else if(type==='transition'){
              const r=18*WORLD_SCALE;ctx.strokeStyle='#54e6e9';ctx.fillStyle='rgba(57,182,189,.16)';ctx.lineWidth=3*WORLD_SCALE;
              ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.42,0,Math.PI*2);ctx.stroke();
            }
          }
        }
        ctx.restore();
      }
    }
  }
  function updateStageObjects(now){
    for(const cp of stage?.checkpoints||[]){
      const overlapping=cp.enabled!==false&&stageRectOverlap(cp);
      if(!overlapping){checkpointTouching.delete(cp.id);continue;}
      if(checkpointTouching.has(cp.id))continue;
      checkpointTouching.add(cp.id);
      const used=activatedCheckpoints.has(cp.id);if(cp.once&&used)continue;
      activeCheckpoint={x:Number(cp.x),y:Number(cp.y)+Math.max(0,Number(cp.height)||72)/2,facing:cp.facing||'right',id:cp.id};
      activatedCheckpoints.add(cp.id);
      const heal=clamp(Number(cp.healPercent)||0,0,100);if(heal>0)hero.hp=Math.min(100,hero.hp+heal);
      setStatus(`已啟用 ${cp.label||'Checkpoint'}；重生點已更新。`);updateHud();
    }
    for(const o of stage?.hazards||[]){if(o.enabled===false||!stageRectOverlap(o))continue;const cooldown=Math.max(100,Number(o.cooldownMs)||850),next=sceneObjectCooldowns.get(o.id)||0;if(now<next)continue;sceneObjectCooldowns.set(o.id,now+cooldown);playSceneObjectAudio(o);takeEnemyDamage(Math.max(0,Number(o.damage)||1),o.label||'危險區域',Number(o.x)*WORLD_SCALE);}
    for(const trap of stage?.traps||[]){
      if(trap.enabled===false||!stageRectOverlap(trap)||(trap.trigger&&trap.trigger!=='touch'))continue;
      let activeFrom=sceneObjectActiveFrom.get(trap.id),activeUntil=sceneObjectActiveUntil.get(trap.id);
      // Touching a trap arms its active window once. The delay is a real warning
      // period; damage is only applied while the active window is live.
      if(activeFrom===undefined||now>=(activeUntil||0)){ 
        const delay=Math.max(0,Number(trap.activationDelayMs)||0);
        activeFrom=now+delay;
        activeUntil=activeFrom+Math.max(100,Number(trap.activeDurationMs)||900);
        sceneObjectActiveFrom.set(trap.id,activeFrom);
        sceneObjectActiveUntil.set(trap.id,activeUntil);
        playSceneObjectAudio(trap);
      }
      if(now<activeFrom||now>activeUntil)continue;
      const cooldown=Math.max(100,Number(trap.cooldownMs)||900),next=sceneObjectCooldowns.get(trap.id)||0;
      if(now<next)continue;
      sceneObjectCooldowns.set(trap.id,now+cooldown);
      takeEnemyDamage(Math.max(0,Number(trap.damage)||1),trap.label||'陷阱',Number(trap.x)*WORLD_SCALE);
    }
    for(const tp of stage?.teleports||[]){if(tp.enabled===false||!stageRectOverlap(tp)||now<(sceneObjectCooldowns.get(tp.id)||0))continue;sceneObjectCooldowns.set(tp.id,now+Math.max(250,Number(tp.cooldownMs)||1000));playSceneObjectAudio(tp);const x=Number(tp.destinationX??tp.x)*WORLD_SCALE,y=Number(tp.destinationY??tp.y)*WORLD_SCALE,face=tp.facing==='left'?-1:1;
      if(tp.destinationStageId&&tp.destinationStageId!==currentStageId&&stageById(tp.destinationStageId)){pendingTransition={stageId:tp.destinationStageId,transitionId:tp.destinationTransitionId||'',teleport:{x,y,face}};transitionElapsed=1;transitionApplied=false;setStatus(`傳送至 ${tp.destinationStageId}……`);return;}
      hero.x=clamp(x-hero.w/2,0,Math.max(0,worldW-hero.w));hero.y=y-hero.h;hero.vx=0;hero.vy=0;hero.ground=false;hero.platformId=null;hero.face=face;setStatus(`${tp.label||'傳送點'} 已啟動。`);
    }
  }
  function spawnWaveEnemy(wave,entry,spawnIndex){
    const id=String(entry.enemyId||entry.type||'chapter4_enemy_1');
    if(!/^chapter4_(?:enemy|boss)_\d+$/.test(id)){setStatus(`Wave ${wave.label||wave.id} 使用的 ${id} 尚未支援 Chapter 4 Runtime。`);return false;}
    const record=enemyRegistryRecord(id);if(!record&&!ENEMY_TYPES[id]){setStatus(`Wave 找不到 Enemy Registry：${id}`);return false;}
    const source={id:`${wave.id}_${id}_${spawnIndex+1}`,label:record?.name||id,type:id,x:Number(entry.x??300)+spawnIndex*Number(entry.spacing??55),y:Number(entry.y??900),width:record?.normalSize||100,height:record?.normalSize||100,platformId:entry.platformId||'',waveId:wave.id,ai:{aiType:record?.aiType||((record?.type==='boss')?'boss':'chase'),attackMode:record?.attackMode,alertRange:record?.detectionRange,attackRange:record?.attackRange,damage:record?.attackDamage,movementSpeed:record?.movementSpeed}};
    const enemy=buildRuntimeEnemy(source,enemies.length);if(!enemy)return false;enemies.push(enemy);enemyTotal++;updateHud();return true;
  }
  function updateWaves(now){
    const waves=stage?.waves||[];if(!waves.length)return;
    waves.forEach((wave,index)=>{
      let state=waveRuntime.get(wave.id);if(!state){state={status:'pending',entryIndex:0,spawnedInEntry:0,totalSpawned:0,lastSpawnAt:0,failed:false};waveRuntime.set(wave.id,state);}
      if(wave.enabled===false||state.status==='cleared'||state.status==='failed')return;
      const trigger=wave.trigger||{type:'stageStart'};let triggered=false;
      if(trigger.type==='stageStart')triggered=true;
      else if(trigger.type==='delay')triggered=now-stageStartedAt>=Math.max(0,Number(trigger.delayMs)||0);
      else if(trigger.type==='playerEnter'){const pseudo={x:Number(trigger.x??180),y:Number(trigger.y??180),width:Number(trigger.width??260),height:Number(trigger.height??220)};triggered=stageRectOverlap(pseudo);}
      else if(trigger.type==='previousWaveCleared')triggered=index===0||waves.slice(0,index).every(prev=>{const st=waveRuntime.get(prev.id);return prev.enabled===false||st?.status==='cleared';});
      if(state.status==='pending'&&triggered){state.status='spawning';state.lastSpawnAt=0;setStatus(`${wave.label||wave.id} 開始！`);}
      if(state.status==='spawning'&&now-state.lastSpawnAt>=Math.max(0,Number(wave.spawnIntervalMs)||650)){
        const entries=wave.entries||[];if(state.entryIndex>=entries.length){state.status='waiting-clear';}
        else {const entry=entries[state.entryIndex],count=Math.max(1,Math.floor(Number(entry.count)||1));if(spawnWaveEnemy(wave,entry,state.spawnedInEntry)){state.spawnedInEntry++;state.totalSpawned++;state.lastSpawnAt=now;if(state.spawnedInEntry>=count){state.entryIndex++;state.spawnedInEntry=0;}}else{state.failed=true;state.status='failed';}}
      }
      if(state.status==='spawning'&&state.entryIndex>=(wave.entries||[]).length)state.status='waiting-clear';
      if(state.status==='waiting-clear'&&!enemies.some(e=>e.waveId===wave.id&&e.hp>0)){state.status='cleared';setStatus(`${wave.label||wave.id} 已清除。`);}
    });
  }
  function updateBossPhase(enemy,now){
    const phases=enemy.bossConfig?.phases;if(!enemy.isBoss||!Array.isArray(phases)||!phases.length)return;
    if(enemy.type==='chapter4_boss_1'&&enemy.crystalBoss?.finalMode)return;
    const ratio=enemy.hp/Math.max(1,enemy.maxHp)*100;
    const nextIndex=enemy.phaseIndex+1;
    const nextPhase=phases[nextIndex];
    if(!nextPhase)return;
    const triggerType=nextPhase.triggerType||'hpPercent';
    const phaseTriggered=triggerType==='elapsedMs'
      ? now-(enemy.spawnedAt||now)>=Math.max(0,Number(nextPhase.triggerValue??nextPhase.timeMs)||0)
      : triggerType==='afterPreviousPhase'
        ? (nextIndex===0 ? now>=(enemy.spawnedAt||now) : enemy.phaseIndex===nextIndex-1)
        : ratio<=Number(nextPhase.threshold??80);
    if(phaseTriggered&&now>=(enemy.nextPhaseAt||0)){
      const phase=nextPhase;enemy.phaseIndex=nextIndex;enemy.phaseConfig=phase;enemy.activeSkillId=phase.skillId||'';
      enemy.ai.attackMode=[1,2,3].includes(Number(phase.attackMode))?Number(phase.attackMode):enemy.ai.attackMode;
      enemy.ai.damage=Math.max(0,Number(phase.damage??enemy.ai.damage));
      enemy.ai.attackCooldownMs=Math.max(100,Number(phase.cooldownMs)||enemy.ai.attackCooldownMs);
      enemy.ai.movementSpeed=Math.max(1,Number(phase.movementSpeed)||enemy.ai.movementSpeed/WORLD_SCALE)*WORLD_SCALE;
      enemy.ai.attackRange=Math.max(30,Number(phase.attackRange)||enemy.ai.attackRange/WORLD_SCALE)*WORLD_SCALE;
      enemy.phaseStartedAt=now;enemy.actionUntil=now+Math.max(100,Number(phase.attackPoseMs)||700);enemy.pose=phase.animation||phase.skillId||'attack';
      const phaseDelay=Number(phase.transitionDelayMs);enemy.nextPhaseAt=now+(Number.isFinite(phaseDelay)?clamp(phaseDelay,0,60000):1200);
      playOptionalSfx(phase.sfxKey||'bossPhase',.55);addFloatingText(`PHASE ${nextIndex+1}`,enemy.x,enemy.y-35,1200);setStatus(`${enemy.label} 進入 Phase ${nextIndex+1}${phase.skillId?` · Skill ${phase.skillId}`:''}！`);
    }
  }
  const CRYSTAL_BOSS_PHASE_NAMES = ['冰晶初醒','冰輪風暴','寒冰審判','冰晶蓮花覺醒','終極覺醒'];
  const CRYSTAL_BOSS_BACKGROUND_CYCLES = [
    {opacity:.30,fadeIn:300,hold:520,fadeOut:360,interval:4300},
    {opacity:.20,fadeIn:360,hold:980,fadeOut:420,interval:4900},
    {opacity:.10,fadeIn:420,hold:1450,fadeOut:480,interval:5600},
    {opacity:.09,fadeIn:480,hold:2050,fadeOut:540,interval:6300}
  ];
  function crystalBossPlatform(id){return (stage?.platforms||[]).find(p=>p.id===id)||null;}
  function crystalBossFixedPlatform(id){const p=crystalBossPlatform(id);return p?.kind==='fixed'?p:null;}
  function crystalBossPlatformPose(platform){return platform?(platformPoses.get(platform.id)||platformPose(platform,motionTime)):null;}
  function crystalBossSurface(platform,x){if(!platform)return null;const pose=crystalBossPlatformPose(platform),seg=getStandSegment(platform,pose);return lineYAtX(seg,clamp(x,Math.min(seg[0].x,seg[1].x),Math.max(seg[0].x,seg[1].x)));}
  function crystalBossTargetBounds(platform,enemy){
    const pose=crystalBossPlatformPose(platform),seg=getStandSegment(platform,pose),lo=Math.min(seg[0].x,seg[1].x),hi=Math.max(seg[0].x,seg[1].x),margin=Math.min((hi-lo)*.42,Math.max(12*WORLD_SCALE,enemy.w*.38));
    return {min:lo+margin,max:Math.max(lo+margin,hi-margin),center:(lo+hi)/2};
  }
  function crystalBossFixedBounds(platform,clearance=0){
    if(!platform||platform.kind!=='fixed')return null;
    const pose=crystalBossPlatformPose(platform),seg=getStandSegment(platform,pose),lo=Math.min(seg[0].x,seg[1].x),hi=Math.max(seg[0].x,seg[1].x),span=Math.max(1,hi-lo);
    const margin=Math.min(span*.22,Math.max(7*WORLD_SCALE,clearance));
    return {min:lo+margin,max:Math.max(lo+margin,hi-margin),center:(lo+hi)/2,lo,hi,span,segment:seg};
  }
  function nearestCrystalBossFixedPlatform(x,y){
    const rows=(stage?.platforms||[]).filter(p=>p.kind==='fixed').map(platform=>{
      const bounds=crystalBossFixedBounds(platform,8*WORLD_SCALE);if(!bounds)return null;
      const px=clamp(x,bounds.min,bounds.max),py=crystalBossSurface(platform,px);
      return {platform,x:px,y:py,score:Math.abs(px-x)+Math.abs(py-y)*.38};
    }).filter(Boolean).sort((a,b)=>a.score-b.score);
    return rows[0]||null;
  }
  function startCrystalBossHop(enemy,now){
    const state=enemy.crystalBoss;if(!state||state.finalMode||state.flight)return false;
    const current=crystalBossFixedPlatform(enemy.platformId);if(!current)return false;
    const currentSurface=crystalBossSurface(current,enemy.x)??(enemy.y+enemy.h);
    const heroCenter=hero.x+hero.w/2;
    const candidates=[];
    for(const platform of stage?.platforms||[]){
      if(platform.id===enemy.platformId||platform.kind!=='fixed')continue;
      const raw=crystalBossTargetBounds(platform,enemy),bounds={
        min:Math.max(raw.min,enemy.w*.55),max:Math.min(raw.max,worldW-enemy.w*.55),center:clamp(raw.center,enemy.w*.55,worldW-enemy.w*.55)
      };
      if(bounds.min>bounds.max)continue;
      const targetX=bounds.min+Math.random()*Math.max(0,bounds.max-bounds.min);
      const targetY=crystalBossSurface(platform,targetX);
      if(!Number.isFinite(targetY))continue;
      const dx=Math.abs(targetX-enemy.x),dy=Math.abs(targetY-currentSurface);
      // Limit each leap to a reachable portion of the current arena and keep the Boss
      // reasonably close to the player's camera; this prevents off-screen wandering.
      if(dx>VIEW_W*.88||dy>VIEW_H*.88||Math.abs(targetX-heroCenter)>VIEW_W*.47)continue;
      candidates.push({platform,targetX,targetY,distance:Math.hypot(dx,dy)});
    }
    if(!candidates.length){state.hopNextAt=now+900;return false;}
    // Prefer a genuinely different platform, with a small random choice among reachable ledges.
    const weighted=candidates.sort((a,b)=>a.distance-b.distance).slice(0,Math.max(3,Math.ceil(candidates.length*.72)));
    const choice=weighted[Math.floor(Math.random()*weighted.length)];
    const duration=clamp(760+choice.distance/2.1,900,1550);
    const rise=clamp(95*WORLD_SCALE+Math.abs(choice.targetY-currentSurface)*.26,105*WORLD_SCALE,230*WORLD_SCALE);
    state.hop={startedAt:now,duration,fromX:enemy.x,fromY:enemy.y,toX:choice.targetX,toY:choice.targetY-enemy.h,
      targetPlatformId:choice.platform.id,arcHeight:rise,angle:0};
    enemy.isWalking=false;enemy.pose='normal';enemy.facing=choice.targetX<enemy.x?'left':'right';
    return true;
  }
  function spawnCrystalBossShot(enemy,now,options={}){
    const cx=enemy.x,cy=enemy.y+CH4_CRYSTAL_BOSS_VISUAL_DROP+enemy.h*.44;
    const targetX=Number.isFinite(options.targetX)?options.targetX:hero.x+hero.w/2;
    const targetY=Number.isFinite(options.targetY)?options.targetY:hero.y+hero.h*.45;
    const angle=options.angle??Math.atan2(targetY-cy,targetX-cx);
    const speed=(options.speed||4.9)*WORLD_SCALE;
    crystalBossShots.push({x:cx,y:cy,angle,speed,createdAt:now,life:options.life||3900,damage:options.damage||8,
      mode:options.orbit?'orbit':'seek',orbitUntil:options.orbit?now+(options.orbitMs||580):0,
      orbitStartedAt:now,orbitAngle:angle,orbitRadius:(options.orbitRadius||58)*WORLD_SCALE,
      outwardUntil:0,homingUntil:now+(options.homingMs||1300),targetX,targetY,lockTarget:options.lockTarget===true,
      sourceX:enemy.x,size:(options.size||26)*WORLD_SCALE,rotation:Math.random()*Math.PI*2,spin:(Math.random()<.5?-1:1)*(.052+Math.random()*.020)});
    return crystalBossShots[crystalBossShots.length-1];
  }
  function spawnCrystalBossRing(enemy,now,count=6,options={}){
    const base=Math.random()*Math.PI*2;
    for(let i=0;i<count;i++){
      const phase=Math.floor(i/Math.max(1,Number(options.batchSize)||2));
      const bullet=spawnCrystalBossShot(enemy,now,{...options,angle:base+i*Math.PI*2/count,orbit:true,
        orbitMs:(options.orbitMs??620)+phase*(options.staggerMs??170),orbitRadius:options.orbitRadius??68,
        speed:(options.speed||4.9)*(1+((i%3)-1)*.055)});
      if(bullet)bullet.batchIndex=i;
    }
  }
  function spawnCrystalBossSideStorm(enemy,now,countPerSide=3,onlySide=null){
    const sides=onlySide===-1||onlySide===1?[onlySide]:[-1,1];
    for(const side of sides)for(let i=0;i<countPerSide;i++){
      const x=cameraX+(side<0?52:VIEW_W-52),y=cameraY+VIEW_H*(.22+Math.random()*.52);
      const targetX=hero.x+hero.w/2,targetY=hero.y+hero.h*.45;
      const angle=Math.atan2(targetY-y,targetX-x)+(Math.random()-.5)*.16;
      crystalBossShots.push({x,y,angle,speed:(4.55+Math.random()*.55)*WORLD_SCALE,createdAt:now+(i%2)*120,life:3600,damage:10,
        mode:'seek',orbitUntil:0,orbitStartedAt:now,orbitAngle:angle,orbitRadius:0,outwardUntil:0,homingUntil:now+800,
        targetX,targetY,lockTarget:true,sourceX:enemy.x,size:27*WORLD_SCALE,rotation:Math.random()*Math.PI*2,spin:(Math.random()<.5?-1:1)*(.052+Math.random()*.020)});
    }
  }
  function spawnCrystalBossSpikeAt(enemy,platformId,x,now,options={}){
    const platform=crystalBossFixedPlatform(platformId);if(!platform)return false;
    const bounds=crystalBossFixedBounds(platform,(options.radius||52)*WORLD_SCALE*.8);if(!bounds)return false;
    const strikeX=clamp(Number(x)||bounds.min+(bounds.max-bounds.min)*.5,bounds.min,bounds.max);
    crystalBossSpikes.push({platformId:platform.id,x:strikeX,createdAt:now,warningMs:Math.max(350,Number(options.warningMs)||850),
      activeMs:Math.max(250,Number(options.activeMs)||650),radius:(options.radius||58)*WORLD_SCALE,
      damage:Math.max(1,Number(options.damage)||12),sourceX:enemy.x,hit:false});
    return true;
  }
  function spawnCrystalBossSpikes(enemy,now,count=1,options={}){
    const heroX=hero.x+hero.w/2,heroY=hero.y+hero.h;
    const selected=options.platformId?crystalBossFixedPlatform(options.platformId):null;
    const nearby=nearestCrystalBossFixedPlatform(heroX,heroY);
    const targetPlatform=selected||crystalBossFixedPlatform(hero.platformId)||nearby?.platform||crystalBossFixedPlatform(enemy.platformId);
    if(!targetPlatform)return;
    const bounds=crystalBossFixedBounds(targetPlatform,(options.radius||58)*WORLD_SCALE*.8);if(!bounds)return;
    for(let i=0;i<count;i++){
      let x=count===1?clamp(heroX,bounds.min,bounds.max):bounds.min+Math.random()*Math.max(1,bounds.max-bounds.min);
      if(options.centerOnHero&&count>1)x=clamp(heroX+(Math.random()-.5)*Math.min(300*WORLD_SCALE,bounds.max-bounds.min),bounds.min,bounds.max);
      spawnCrystalBossSpikeAt(enemy,targetPlatform.id,x,now,{...options,warningMs:(options.warningMs||850)+i*140});
    }
  }
  function spawnCrystalBossAllFixedPlatformSpikes(enemy,now){
    const fixed=(stage?.platforms||[]).filter(platform=>platform.kind==='fixed');
    if(!fixed.length)return;
    const heroX=hero.x+hero.w/2;
    fixed.forEach((platform,index)=>{
      const bounds=crystalBossFixedBounds(platform,48*WORLD_SCALE);if(!bounds)return;
      let x=bounds.min+Math.random()*Math.max(1,bounds.max-bounds.min);
      if(hero.platformId===platform.id&&hero.ground)x=clamp(heroX,bounds.min,bounds.max);
      else if(index%3===0)x=clamp(heroX+(Math.random()-.5)*160*WORLD_SCALE,bounds.min,bounds.max);
      const batch=Math.floor(index/3);
      // 3-platform batches are separated in time; warnings remain independent,
      // while at least most fixed ledges remain safe during every volley.
      spawnCrystalBossSpikeAt(enemy,platform.id,x,now+batch*720,{warningMs:900,activeMs:520,radius:43,damage:13});
    });
  }
  function spawnCrystalBossShockwave(enemy,now){
    const heroX=hero.x+hero.w/2,heroY=hero.y+hero.h;
    const selected=crystalBossFixedPlatform(hero.platformId)||nearestCrystalBossFixedPlatform(heroX,heroY)?.platform||crystalBossFixedPlatform(enemy.platformId);
    if(!selected)return;
    const bounds=crystalBossFixedBounds(selected,28*WORLD_SCALE);if(!bounds||bounds.max-bounds.min<50*WORLD_SCALE)return;
    const direction=Math.random()<.5?1:-1;
    const startX=direction>0?bounds.min:bounds.max;
    crystalBossWaves.push({platformId:selected.id,startX,frontX:startX,direction,fromX:bounds.min,toX:bounds.max,
      createdAt:now,warningMs:680,activeMs:1550,speed:Math.max(5.5, (bounds.max-bounds.min)/1.35/16.67),
      rotation:0,rotationSpeed:direction*.0065,width:42*WORLD_SCALE,damage:15,sourceX:enemy.x,hit:false});
  }
  function spawnCrystalBossBeam(enemy,now){
    const heroX=hero.x+hero.w/2,heroY=hero.y+hero.h;
    const selected=crystalBossFixedPlatform(hero.platformId)||nearestCrystalBossFixedPlatform(heroX,heroY)?.platform||crystalBossFixedPlatform(enemy.platformId);
    if(!selected)return;
    const bounds=crystalBossFixedBounds(selected,42*WORLD_SCALE);if(!bounds)return;
    const x=clamp(heroX+(Math.random()-.5)*100*WORLD_SCALE,bounds.min,bounds.max);
    crystalBossBeams.push({platformId:selected.id,x,createdAt:now,warningMs:1050,activeMs:850,width:66*WORLD_SCALE,
      damage:17,sourceX:enemy.x,hit:false});
  }
  function beginCrystalBossFinalReturn(enemy,now){
    const state=enemy?.crystalBoss;if(!state)return false;
    // Stage 4 P2 is a fixed platform. Prefer its stable id, then its editor label.
    const target=(stage?.platforms||[]).find(p=>p.id==='platform_2'&&p.kind==='fixed')
      ||(stage?.platforms||[]).find(p=>p.label==='P2'&&p.kind==='fixed');
    if(!target){
      state.finalReturn=null;state.finalReturnUnavailable=true;
      setStatus('找不到第四章 P2 固定平台，女王無法返回指定位置。');
      return false;
    }
    const bounds=crystalBossFixedBounds(target,Math.max(34*WORLD_SCALE,enemy.w*.38));
    if(!bounds)return false;
    const platformCenter=Number.isFinite(bounds.center)?bounds.center:(bounds.lo+bounds.hi)/2;
    const toX=clamp(platformCenter,bounds.min,bounds.max);
    const surfaceY=crystalBossSurface(target,toX);
    const toY=(Number.isFinite(surfaceY)?surfaceY:(Number(target.y)||0)*WORLD_SCALE)-enemy.h;
    if(!Number.isFinite(toX)||!Number.isFinite(toY)){
      state.finalReturn=null;state.finalReturnUnavailable=true;
      setStatus('P2 平台座標無效，已取消冰晶女王返回，避免 Boss 消失。');
      return false;
    }
    state.finalReturn={platformId:target.id,startedAt:now,duration:CH4_CRYSTAL_BOSS_FINAL_RETURN_MS,
      fromX:enemy.x,fromY:enemy.y,toX,toY};
    state.finalReturnUnavailable=false;
    return true;
  }
  function crystalBossPhaseChanged(enemy,now){
    const state=enemy.crystalBoss;if(!state||state.lastPhaseIndex===enemy.phaseIndex)return;
    state.lastPhaseIndex=enemy.phaseIndex;
    if(enemy.phaseIndex<0)return;
    state.phaseName=CRYSTAL_BOSS_PHASE_NAMES[enemy.phaseIndex]||'冰晶覺醒';
    state.backgroundCycleStartedAt=now;
    // The user's reference lotus transformation begins at 40% HP (phase index 2),
    // not at the later 20% phase. Keep one timestamp so its six petals unfold once.
    if(enemy.phaseIndex===2&&!state.lotusAwakeningStartedAt)state.lotusAwakeningStartedAt=now;
    if(enemy.phaseIndex>=3&&!state.lotusAwakeningStartedAt)state.lotusAwakeningStartedAt=now-1800;
    state.attackSequence=null;
    state.pendingCoreExposureAt=0;
    state.coreExposedAt=0;state.coreExposedUntil=0;state.coreHitPulseUntil=0;state.coreHitPulseAt=0;
    state.hop=null;state.flight=null;
    crystalBossShots=[];crystalBossSpikes=[];crystalBossBeams=[];crystalBossWaves=[];
    const anchoredPlatform=crystalBossFixedPlatform(enemy.platformId);
    if(anchoredPlatform){
      enemy.y=(crystalBossSurface(anchoredPlatform,enemy.x)??(enemy.y+enemy.h))-enemy.h;
      enemy.lastPose=crystalBossPlatformPose(anchoredPlatform);
    }
    addFloatingText(state.phaseName,enemy.x,enemy.y-54*WORLD_SCALE,1350);
    if(enemy.phaseIndex===4){
      // Final form returns to Stage 4's fixed P2 platform before core exposure.
      // All normal hopping, moving-platform targets and ordinary skills stop here.
      state.backgroundPersistent=true;state.finalMode=true;state.finalStartedAt=now;state.finalSequence='awakening';
      state.finalDetonationAt=0;state.finalBurstDone=false;state.coreWeakpointDamage=0;state.coreHitCount=0;
      state.coreGrowthFrom=1;state.coreGrowthTo=1;state.coreGrowthStartedAt=0;state.coreGrowthDuration=240;state.coreBreakPendingUntil=0;
      state.coreCameraShakeStartedAt=0;state.coreCameraShakeUntil=0;state.coreExposedAt=0;state.coreExposedUntil=0;
      state.hop=null;state.flight=null;state.attackSequence=null;state.hopNextAt=Number.MAX_SAFE_INTEGER;
      state.nextAttackAt=Number.MAX_SAFE_INTEGER;state.skillLockUntil=Number.MAX_SAFE_INTEGER;
      state.finalReturn=null;if(!beginCrystalBossFinalReturn(enemy,now))state.finalCameraReturnAt=now+1000;
      enemy.isWalking=false;enemy.pose='attack';
      crystalBossShots=[];crystalBossSpikes=[];crystalBossBeams=[];crystalBossWaves=[];
      playCrystalBossSfx('bossPhase5','audio/Boss fighting_sound effect.ogg',.48);
      playCrystalBossSfx('enemyCharge','audio/crash2.mp3',.48);
      setStatus('冰晶女王最終覺醒！冰晶蓮花展開，必殺技正在集氣！');
    }else{
      state.nextAttackAt=now+900;state.hopNextAt=Math.max(state.hopNextAt,now+1600);
      if(enemy.phaseIndex===0)setStatus('冰晶初醒：三拍追殺！');
      else if(enemy.phaseIndex===1)setStatus('冰輪風暴：六顆冰晶分批擴散！');
      else if(enemy.phaseIndex===2)setStatus('40% 冰晶蓮花開始展開：寒冰審判！');
      else if(enemy.phaseIndex===3)setStatus('冰晶蓮花完全展開：八方冰晶與冰霜衝擊波！');
    }
  }
  function beginCrystalBossTriad(enemy,now){
    const state=enemy.crystalBoss,heroX=hero.x+hero.w/2,heroY=hero.y+hero.h;
    const selected=crystalBossFixedPlatform(hero.platformId)||nearestCrystalBossFixedPlatform(heroX,heroY)?.platform||crystalBossFixedPlatform(enemy.platformId);
    const bounds=selected?crystalBossFixedBounds(selected,52*WORLD_SCALE):null;
    state.attackSequence={kind:'triad',startedAt:now,shotIndex:0,nextShotAt:now,spikeAt:0,
      spikePlatformId:selected?.id||'',spikeX:bounds?clamp(heroX,bounds.min,bounds.max):heroX};
    enemy.actionUntil=now+2300;enemy.pose='attack';state.skillLockUntil=now+2700;
    state.nextAttackAt=now+4550;
  }
  function updateCrystalBossAttackSequence(enemy,now){
    const state=enemy.crystalBoss,sequence=state?.attackSequence;if(!sequence||sequence.kind!=='triad')return;
    if(sequence.shotIndex<3&&now>=sequence.nextShotAt){
      const index=sequence.shotIndex,tx=hero.x+hero.w/2,ty=hero.y+hero.h*.45;
      const base=Math.atan2(ty-(enemy.y+CH4_CRYSTAL_BOSS_VISUAL_DROP+enemy.h*.44),tx-enemy.x);
      // Each projectile snapshots the player's position at its own launch time.
      spawnCrystalBossShot(enemy,now,{angle:base+(index-1)*.13,targetX:tx,targetY:ty,lockTarget:true,
        damage:8,speed:4.5+index*.18,homingMs:950,size:25});
      sequence.shotIndex++;sequence.nextShotAt=now+430;
      if(sequence.shotIndex===3)sequence.spikeAt=sequence.nextShotAt+520;
    }
    if(sequence.shotIndex>=3&&sequence.spikeAt&&now>=sequence.spikeAt){
      if(crystalBossFixedPlatform(sequence.spikePlatformId))spawnCrystalBossSpikeAt(enemy,sequence.spikePlatformId,sequence.spikeX,now,{warningMs:920,activeMs:700,radius:52,damage:12});
      sequence.spikeAt=0;state.attackSequence=null;
    }
  }
  function updateCrystalBossFinal(enemy,now){
    const state=enemy.crystalBoss;if(!state?.finalMode)return;
    if(state.finalReturn){
      const move=state.finalReturn,target=crystalBossFixedPlatform(move.platformId);
      if(target){
        const bounds=crystalBossFixedBounds(target,Math.max(34*WORLD_SCALE,enemy.w*.38));
        const toX=bounds?clamp(move.toX,bounds.min,bounds.max):move.toX;
        const toY=(crystalBossSurface(target,toX)??move.toY+enemy.h)-enemy.h;
        const t=clamp((now-move.startedAt)/Math.max(1,move.duration),0,1),ease=t*t*(3-2*t);
        enemy.x=move.fromX+(toX-move.fromX)*ease;
        enemy.y=move.fromY+(toY-move.fromY)*ease;
        if(t>=1){
          enemy.platformId=target.id;enemy.x=toX;enemy.y=toY;
          enemy.lastPose=crystalBossPlatformPose(target);state.finalReturn=null;state.finalReturnedToP2=true;
          state.finalCameraReturnAt=now+1000;
          addFloatingText('冰晶女王返回 P2！',enemy.x,enemy.y-58*WORLD_SCALE,1100);
        }
      }else{
        state.finalReturn=null;state.finalReturnUnavailable=true;state.finalCameraReturnAt=now+1000;
      }
    }else{
      const platform=crystalBossFixedPlatform(enemy.platformId);
      if(platform){const pose=crystalBossPlatformPose(platform);if(enemy.lastPose)enemy.x+=pose.x1-enemy.lastPose.x1;enemy.lastPose={x1:pose.x1,y:pose.y};enemy.y=crystalBossSurface(platform,enemy.x)-enemy.h;}
    }
    enemy.isWalking=false;
    if(now<(enemy.hitUntil||0))enemy.pose='hit';else enemy.pose='attack';
    if(state.finalSequence==='core-break'){
      if(now>=(state.coreBreakPendingUntil||0))completeCrystalBossWeakpointBreak(enemy,now);
      return;
    }
    if(state.finalSequence==='awakening'&&now-state.finalStartedAt>=1900){
      state.finalSequence='core-window';state.coreExposedAt=now;state.coreExposedUntil=now+CH4_CRYSTAL_BOSS_FINAL_CORE_WINDOW_MS;state.coreWeakpointDamage=0;
      // Start the synchronized body + petal shrink as soon as the 12-hit window opens.
      // Progress is communicated by the CORE HITS counter and bar; no floating tutorial prompt.
    }else if(state.finalSequence==='core-window'&&now>=state.coreExposedUntil){
      beginCrystalBossFinalFailure(enemy,now);
    }else if(state.finalSequence==='failure-sequence'&&now>=(state.finalFailureEndAt||0)&&!state.finalFailed){
      state.finalFailed=true;triggerCrystalBossFinalGameOver(enemy,now);
    }
  }
  // Boss 4 global pattern scheduler: attacks are tied to HP milestones rather than
  // only the five broad animation phases, so every 10% beam milestone is respected.
  function spawnCrystalBossBeamOnPlatform(enemy,now,platform){
    const bounds=crystalBossFixedBounds(platform,42*WORLD_SCALE);if(!bounds)return false;
    const x=bounds.min+Math.random()*Math.max(1,bounds.max-bounds.min);
    crystalBossBeams.push({platformId:platform.id,x,createdAt:now,warningMs:1050,activeMs:850,
      width:66*WORLD_SCALE,damage:17,sourceX:enemy.x,hit:false});
    return true;
  }
  function spawnCrystalBossFrostRoad(enemy,now){
    const fixed=(stage?.platforms||[]).filter(p=>p.kind==='fixed'&&crystalBossFixedBounds(p,24*WORLD_SCALE));
    if(fixed.length<2)return false;
    // Randomize the starting ledge, then walk the nearest-neighbour chain so the
    // moving frost front reads as one ordered route across separate platforms.
    const remaining=fixed.slice(),ordered=[];
    let current=remaining.splice(Math.floor(Math.random()*remaining.length),1)[0];
    ordered.push(current);
    while(remaining.length){
      const a=crystalBossFixedBounds(current,0);
      remaining.sort((p,q)=>{
        const b=crystalBossFixedBounds(p,0),c=crystalBossFixedBounds(q,0);
        return Math.abs(b.center-a.center)+Math.abs(crystalBossSurface(p,b.center)-crystalBossSurface(current,a.center))*.55
          -(Math.abs(c.center-a.center)+Math.abs(crystalBossSurface(q,c.center)-crystalBossSurface(current,a.center))*.55);
      });
      current=remaining.shift();ordered.push(current);
    }
    ordered.forEach((platform,index)=>{
      const bounds=crystalBossFixedBounds(platform,28*WORLD_SCALE);if(!bounds)return;
      const direction=Math.random()<.5?1:-1;
      const startX=direction>0?bounds.min:bounds.max;
      const delay=index*430;
      crystalBossWaves.push({platformId:platform.id,startX,frontX:startX,direction,fromX:bounds.min,toX:bounds.max,
        createdAt:now+delay,warningMs:620,activeMs:1550,speed:Math.max(5.5,(bounds.max-bounds.min)/1.35/16.67),
        rotation:0,rotationSpeed:direction*.0065,width:48*WORLD_SCALE,damage:15,sourceX:enemy.x,hit:false});
    });
    return true;
  }
  function updateCrystalBossGlobalHazards(enemy,now){
    const state=enemy.crystalBoss,ratio=enemy.hp/Math.max(1,enemy.maxHp)*100;
    if(ratio<=10||ratio>100)return;
    const fixed=(stage?.platforms||[]).filter(p=>p.kind==='fixed'&&crystalBossFixedBounds(p,42*WORLD_SCALE));
    // A single floor-spike warning rotates across every fixed platform throughout
    // the ordinary boss fight (100% down to just above the 10% finale).
    if(fixed.length&&now>=(state.nextGlobalFootAt||0)){
      const index=(state.frostRoadCursor||0)%fixed.length,platform=fixed[index];
      const bounds=crystalBossFixedBounds(platform,46*WORLD_SCALE);
      if(bounds){
        const x=bounds.min+Math.random()*Math.max(1,bounds.max-bounds.min);
        spawnCrystalBossSpikeAt(enemy,platform.id,x,now,{warningMs:880,activeMs:650,radius:48,damage:12});
        state.frostRoadCursor=index+1;
      }
      state.nextGlobalFootAt=now+2850;
    }
    // One beam for each 10% milestone: 90, 80, 70 ... 20.
    while(state.beamThresholdCursor>=20&&ratio<=state.beamThresholdCursor){
      const threshold=state.beamThresholdCursor;
      const platform=fixed.length?fixed[Math.floor(Math.random()*fixed.length)]:null;
      if(platform)spawnCrystalBossBeamOnPlatform(enemy,now+(90-threshold)*170,platform);
      state.beamThresholdCursor-=10;
    }
    // At 60% and below, the frost-road wave crosses all fixed platforms in order.
    if(ratio<=60&&now>=(state.nextFrostRoadAt||0)){
      if(spawnCrystalBossFrostRoad(enemy,now)){
        state.nextFrostRoadAt=now+9200;
        setStatus('冰霜雪球路：寒冰沿固定平台依序蔓延！');
      }
    }
  }
  function updateCrystalBoss(enemy,dt,now){
    const state=enemy.crystalBoss;if(!state)return;
    // Bosses take a separate update path from normal enemies, so their hit flash
    // timer must be advanced here or it stays stuck outside the render threshold.
    enemy.flash=Math.max(0,(enemy.flash||0)-dt);
    if(state.finalMode){updateCrystalBossFinal(enemy,now);return;}
    updateCrystalBossGlobalHazards(enemy,now);
    // Hit pose never moves or hops the Queen; the platform anchor is refreshed only.
    if(now<(enemy.hitUntil||0)){
      const platform=crystalBossFixedPlatform(enemy.platformId);
      if(platform){const pose=crystalBossPlatformPose(platform);if(enemy.lastPose)enemy.x+=pose.x1-enemy.lastPose.x1;enemy.lastPose={x1:pose.x1,y:pose.y};enemy.y=(crystalBossSurface(platform,enemy.x)??(enemy.y+enemy.h))-enemy.h;}
      enemy.isWalking=false;enemy.pose='hit';return;
    }
    crystalBossPhaseChanged(enemy,now);
    if(state.finalMode){updateCrystalBossFinal(enemy,now);return;}
    if(state.pendingCoreExposureAt&&now>=state.pendingCoreExposureAt){state.coreExposedAt=now;state.coreExposedUntil=now+1850;state.pendingCoreExposureAt=0;addFloatingText('核心暴露！',enemy.x,enemy.y-44*WORLD_SCALE,950);}
    if(state.attackSequence){updateCrystalBossAttackSequence(enemy,now);enemy.isWalking=false;return;}
    if(state.hop){
      const hop=state.hop,t=clamp((now-hop.startedAt)/hop.duration,0,1),platform=crystalBossFixedPlatform(hop.targetPlatformId);
      if(platform){const bounds=crystalBossTargetBounds(platform,enemy);hop.toX=clamp(hop.toX,bounds.min,bounds.max);hop.toY=(crystalBossSurface(platform,hop.toX)??hop.toY+enemy.h)-enemy.h;}
      const eased=t*t*(3-2*t);enemy.x=hop.fromX+(hop.toX-hop.fromX)*eased;enemy.y=hop.fromY+(hop.toY-hop.fromY)*eased-Math.sin(Math.PI*t)*hop.arcHeight;
      enemy.facing=hop.toX<hop.fromX?'left':'right';enemy.isWalking=false;
      if(t>=1&&platform){enemy.platformId=platform.id;enemy.x=hop.toX;enemy.y=hop.toY;enemy.lastPose=crystalBossPlatformPose(platform);state.hop=null;state.hopNextAt=now+3000;}
      return;
    }
    if(state.flight){
      const flight=state.flight,elapsed=now-flight.startedAt,t=clamp(elapsed/flight.duration,0,1);
      const riseT=clamp(elapsed/550,0,1),fallT=clamp((elapsed-1550)/700,0,1);
      if(elapsed<550)enemy.y=flight.baseY-flight.height*(riseT*riseT*(3-2*riseT));
      else if(elapsed<1550)enemy.y=flight.baseY-flight.height;
      else enemy.y=flight.baseY-flight.height*(1-fallT*fallT*(3-2*fallT));
      enemy.x=flight.baseX;enemy.isWalking=false;
      if(!flight.beamFired&&elapsed>=650){flight.beamFired=true;spawnCrystalBossBeam(enemy,now);spawnCrystalBossAllFixedPlatformSpikes(enemy,now+300);}
      if(t>=1){enemy.y=flight.baseY;state.flight=null;state.nextAttackAt=now+1800;state.hopNextAt=now+3000;state.coreExposedUntil=now+1800;}
      return;
    }
    let platform=crystalBossFixedPlatform(enemy.platformId);
    if(!platform){const nearest=nearestCrystalBossFixedPlatform(enemy.x,enemy.y+enemy.h);platform=nearest?.platform||null;if(platform){enemy.platformId=platform.id;enemy.x=nearest.x;enemy.lastPose=crystalBossPlatformPose(platform);}}
    if(platform){const pose=crystalBossPlatformPose(platform);if(enemy.lastPose)enemy.x+=pose.x1-enemy.lastPose.x1;enemy.lastPose={x1:pose.x1,y:pose.y};enemy.y=crystalBossSurface(platform,enemy.x)-enemy.h;}
    enemy.isWalking=false;
    if(now>=(state.hopNextAt||0)&&now>=(state.skillLockUntil||0))startCrystalBossHop(enemy,now);
    if(enemy.phaseIndex<0){
      // 100%–80% opening: ordinary ice crystals keep pressure on the player
      // before the first major phase transition.
      if(enemy.hp/Math.max(1,enemy.maxHp)*100>80&&now>=(state.nextAttackAt||0)){
        const tx=hero.x+hero.w/2,ty=hero.y+hero.h*.45;
        const angle=Math.atan2(ty-(enemy.y+CH4_CRYSTAL_BOSS_VISUAL_DROP+enemy.h*.44),tx-enemy.x);
        spawnCrystalBossShot(enemy,now,{angle,targetX:tx,targetY:ty,lockTarget:true,damage:8,speed:4.35,homingMs:700,size:25});
        enemy.actionUntil=now+520;enemy.pose='attack';state.nextAttackAt=now+2450;
      }
      return;
    }
    if(now<(state.nextAttackAt||0))return;
    if(enemy.phaseIndex===0){
      // 80%：立即、+430ms、+860ms 三拍發射；第三擊後鎖定原位置召喚冰刺。
      beginCrystalBossTriad(enemy,now);
    }else if(enemy.phaseIndex===1){
      // 60%：六晶繞行後分批釋放，分批鎖定玩家發射時的位置；風暴交錯左右兩側。
      enemy.actionUntil=now+1850;enemy.pose='attack';state.skillLockUntil=now+2400;
      spawnCrystalBossRing(enemy,now,6,{orbitMs:650,staggerMs:210,batchSize:2,orbitRadius:88,damage:11,speed:4.85,homingMs:900,size:28});
      spawnCrystalBossSideStorm(enemy,now,2);
      spawnCrystalBossSpikes(enemy,now,2,{centerOnHero:true,warningMs:920,activeMs:620,damage:12,radius:48});
      state.nextAttackAt=now+4650;
    }else if(enemy.phaseIndex===2){
      const baseY=crystalBossSurface(platform,enemy.x)-enemy.h;
      enemy.actionUntil=now+2450;enemy.pose='attack';
      state.flight={startedAt:now,duration:2450,baseY,height:240*WORLD_SCALE,baseX:enemy.x,beamFired:false};
      state.nextAttackAt=now+5900;state.skillLockUntil=now+3300;
    }else if(enemy.phaseIndex===3){
      enemy.actionUntil=now+1850;enemy.pose='attack';state.skillLockUntil=now+2600;
      // Eight petals open progressively; eight crystals release in staggered batches.
      spawnCrystalBossRing(enemy,now,8,{orbitMs:500,staggerMs:190,batchSize:2,orbitRadius:104,damage:13,speed:5.25,homingMs:850,size:29});
      const side=state.sideStormNextSide;spawnCrystalBossSideStorm(enemy,now,2,side);state.sideStormNextSide=-side;
      // Nearby fixed-ledge freeze hazards leave moving platforms and several safe routes clear.
      const fixed=(stage?.platforms||[]).filter(p=>p.kind==='fixed');
      const first=state.platformSpikeCursor%Math.max(1,fixed.length);let spawned=0;
      for(let step=0;step<fixed.length&&spawned<3;step++){
        const candidate=fixed[(first+step)%fixed.length];if(!crystalBossFixedPlatform(candidate.id))continue;
        const bounds=crystalBossFixedBounds(candidate,42*WORLD_SCALE);if(!bounds)continue;
        const x=bounds.min+Math.random()*Math.max(1,bounds.max-bounds.min);
        spawnCrystalBossSpikeAt(enemy,candidate.id,x,now,{warningMs:820+spawned*240,activeMs:550,radius:46,damage:12});spawned++;
      }
      state.platformSpikeCursor=(first+Math.max(1,spawned))%Math.max(1,fixed.length);
      spawnCrystalBossShockwave(enemy,now);
      state.nextAttackAt=now+4650;state.pendingCoreExposureAt=now+1850;
    }
  }
  function updateCrystalBossEffects(dt,now){
    for(let i=crystalBossShots.length-1;i>=0;i--){
      const p=crystalBossShots[i];
      if(now<p.createdAt)continue;
      const elapsed=now-p.createdAt;
      p.rotation=(p.rotation||0)+(p.spin||0)*dt/16.67;
      if(elapsed>p.life){crystalBossShots.splice(i,1);continue;}
      const owner=enemies.find(e=>e.type==='chapter4_boss_1');
      if(p.mode==='orbit'&&now<p.orbitUntil&&owner?.hp>0){
        const a=p.orbitAngle+elapsed*.0048;p.x=owner.x+Math.cos(a)*p.orbitRadius;p.y=owner.y+owner.h*.44+Math.sin(a)*p.orbitRadius*.58;continue;
      }
      if(p.mode==='orbit'){
        p.mode='outward';p.angle=p.orbitAngle;p.speed*=1.05;p.outwardUntil=now+420;
        // Staggered orbit releases each snapshot a different player location.
        if(!p.lockTarget){p.targetX=hero.x+hero.w/2;p.targetY=hero.y+hero.h*.45;p.lockTarget=true;}
      }
      if(p.mode==='outward'&&now>=p.outwardUntil){p.mode='seek';p.homingUntil=now+850;}
      if(p.mode==='seek'&&now<p.homingUntil){
        const targetX=p.lockTarget?p.targetX:hero.x+hero.w/2,targetY=p.lockTarget?p.targetY:hero.y+hero.h*.45;
        const desired=Math.atan2(targetY-p.y,targetX-p.x);let d=((desired-p.angle+Math.PI*3)%(Math.PI*2))-Math.PI;
        p.angle+=clamp(d,-.055*dt/16.67,.055*dt/16.67);
      }
      p.x+=Math.cos(p.angle)*p.speed*dt/16.67;p.y+=Math.sin(p.angle)*p.speed*dt/16.67;
      const hx=hero.x+hero.w/2,hy=hero.y+hero.h/2,r=p.size*.34;
      if(Math.abs(p.x-hx)<hero.w*.43+r&&Math.abs(p.y-hy)<hero.h*.42+r){const x=p.x,y=p.y;crystalBossShots.splice(i,1);spawnEnemyImpactBurst(x,y);takeEnemyDamage(p.damage,'冰晶追蹤彈',p.sourceX);continue;}
      if(p.x<cameraX-220||p.x>cameraX+VIEW_W+220||p.y<cameraY-220||p.y>cameraY+VIEW_H+220)crystalBossShots.splice(i,1);
    }
    for(let i=crystalBossSpikes.length-1;i>=0;i--){
      const spike=crystalBossSpikes[i];if(now<spike.createdAt)continue;
      const elapsed=now-spike.createdAt,total=spike.warningMs+spike.activeMs;
      const platform=crystalBossFixedPlatform(spike.platformId);if(!platform||elapsed>total){crystalBossSpikes.splice(i,1);continue;}
      const y=crystalBossSurface(platform,spike.x);
      if(elapsed>=spike.warningMs&&!spike.hit&&elapsed<total){
        const hx=hero.x+hero.w/2,near=Math.abs(hx-spike.x)<spike.radius*.82;
        const same=hero.platformId===spike.platformId&&hero.ground;
        const inVertical=hero.y+hero.h>y-hero.h*.85;
        if(near&&same&&inVertical){spike.hit=true;takeEnemyDamage(spike.damage,'地面冰刺',spike.sourceX);}
      }
    }
    for(let i=crystalBossBeams.length-1;i>=0;i--){
      const beam=crystalBossBeams[i];if(now<beam.createdAt)continue;
      const elapsed=now-beam.createdAt,total=beam.warningMs+beam.activeMs;
      const platform=crystalBossFixedPlatform(beam.platformId);if(!platform||elapsed>total){crystalBossBeams.splice(i,1);continue;}
      const floorY=crystalBossSurface(platform,beam.x);
      if(elapsed>=beam.warningMs&&!beam.hit&&elapsed<total){
        const hx=hero.x+hero.w/2,hy=hero.y+hero.h*.5;
        if(hero.platformId===beam.platformId&&Math.abs(hx-beam.x)<beam.width*.5+hero.w*.2&&hy>floorY-VIEW_H*.68){beam.hit=true;takeEnemyDamage(beam.damage,'寒冰審判光束',beam.sourceX);}
      }
    }
    for(let i=crystalBossWaves.length-1;i>=0;i--){
      const wave=crystalBossWaves[i],elapsed=now-wave.createdAt,total=wave.warningMs+wave.activeMs;
      const platform=crystalBossFixedPlatform(wave.platformId);if(!platform||elapsed>total){crystalBossWaves.splice(i,1);continue;}
      if(elapsed<wave.warningMs)continue;
      const travel=clamp((elapsed-wave.warningMs)/wave.activeMs,0,1);
      wave.frontX=wave.startX+(wave.toX-wave.fromX)*wave.direction*travel;
      wave.rotation=(elapsed-wave.warningMs)*Number(wave.rotationSpeed||0);
      if(!wave.hit&&hero.ground&&hero.platformId===wave.platformId){
        const heroX=hero.x+hero.w/2,feet=hero.y+hero.h,frontY=crystalBossSurface(platform,wave.frontX),heroY=crystalBossSurface(platform,heroX);
        if(Math.abs(heroX-wave.frontX)<=wave.width&&Math.abs(feet-heroY)<hero.h*.35&&Math.abs(frontY-heroY)<hero.h*.45){
          wave.hit=true;takeEnemyDamage(wave.damage,'冰霜衝擊波',wave.sourceX);
        }
      }
    }
  }
  function drawCrystalBossBackground(enemy,now){
    const state=enemy.crystalBoss;if(!state)return;
    let alpha=0;
    if(state.backgroundPersistent&&state.finalMode){
      // No hit-triggered flashing: keep the rear background steady until all
      // twelve core hits are complete, then fade it out by hiding it.
      const hits=clamp(Number(state.coreHitCount)||0,0,12);
      alpha=hits>=12?0:1;
    }
    else if(enemy.phaseIndex>=0&&enemy.phaseIndex<4&&state.backgroundCycleStartedAt){
      const cfg=CRYSTAL_BOSS_BACKGROUND_CYCLES[enemy.phaseIndex],cycleElapsed=(now-state.backgroundCycleStartedAt)%cfg.interval;
      const fadeEnd=cfg.fadeIn+cfg.hold;
      if(cycleElapsed<cfg.fadeIn)alpha=cfg.opacity*clamp(cycleElapsed/Math.max(1,cfg.fadeIn),0,1);
      else if(cycleElapsed<fadeEnd)alpha=cfg.opacity;
      else if(cycleElapsed<fadeEnd+cfg.fadeOut)alpha=cfg.opacity*(1-clamp((cycleElapsed-fadeEnd)/Math.max(1,cfg.fadeOut),0,1));
    }
    if(alpha<=0)return;
    const image=asset(CH4_BOSS_ASSETS.background);if(!image?.complete||!image.naturalWidth)return;
    const w=enemy.w*3.35*.5,h=enemy.h*4.15*.5;
    // The rear artwork is not part of the hit/shake assembly: counter the frame camera
    // shake and add only a slow vertical breathing drift. Keep the boss/world camera follow.
    const breathingY=Math.sin(now*.0021)*5.5*WORLD_SCALE;
    ctx.save();ctx.translate(-chapter4CameraShakeX,-chapter4CameraShakeY+breathingY);
    drawImageFit(image,enemy.x-w/2,enemy.y+CH4_CRYSTAL_BOSS_VISUAL_DROP+enemy.h*.5-h*.52,w,h,false,alpha);ctx.restore();
  }
  function crystalBossPetalOpening(enemy,now){
    const state=enemy?.crystalBoss;
    if(!state?.lotusAwakeningStartedAt)return 0;
    if(state.finalMode||state.finalFailureStartedAt)return 1;
    const elapsed=Math.max(0,now-state.lotusAwakeningStartedAt);
    const t=clamp(elapsed/1900,0,1);
    return t*t*(3-2*t);
  }
  function crystalBossCoreGrowthScale(state,now){
    if(!state?.finalMode)return 1;
    const hitCount=clamp(Number(state.coreHitCount)||0,0,12);
    const target=1+2*(hitCount/12); // 1x initially, exactly 3x on the 12th successful hit.
    const from=Number.isFinite(Number(state.coreGrowthFrom))?Number(state.coreGrowthFrom):1;
    const to=Number.isFinite(Number(state.coreGrowthTo))?Number(state.coreGrowthTo):target;
    const started=Number(state.coreGrowthStartedAt)||0,duration=Math.max(1,Number(state.coreGrowthDuration)||240);
    if(!started||now>=started+duration)return target;
    const t=clamp((now-started)/duration,0,1),ease=1-Math.pow(1-t,3);
    return from+(to-from)*ease;
  }
  function crystalBossFinalAssemblyScale(state,now){
    // Once the final 12-hit core window opens, shrink only the Queen's body and
    // six lotus petals to 5% over 700ms. Layer 7 (the core) is drawn separately
    // and deliberately does not use this scale, so it stays fully visible.
    if(!state?.finalMode||!state.coreExposedAt||!['core-window','core-break','failure-sequence','failure-complete'].includes(state.finalSequence))return 1;
    const t=clamp((now-state.coreExposedAt)/700,0,1),ease=t*t*(3-2*t);
    return 1-.95*ease;
  }
  function crystalBossCoreGeometry(enemy,now){
    const state=enemy.crystalBoss,opening=crystalBossPetalOpening(enemy,now),pulse=1+.018*Math.sin(now*.008);
    // The core belongs slightly below the geometric centre of the flower, as in
    // the supplied reference. In the 10% finale, Layer 7 is deliberately reduced
    // to 60% of its original rendered size so the rear boss-background remains visible.
    const centerX=enemy.x;
    const centerY=enemy.y+CH4_CRYSTAL_BOSS_VISUAL_DROP+enemy.h*.48+enemy.h*.085*opening;
    const elapsed=state?.lotusAwakeningStartedAt?Math.max(0,now-state.lotusAwakeningStartedAt):0;
    const t=state?.finalMode||state?.finalFailureStartedAt?1:clamp((elapsed-520)/1050,0,1);
    const coreReveal=t*t*(3-2*t),coreScale=.22+.78*coreReveal;
    // At the 40% lotus stage, narrow the core an additional 20% (0.8 -> 0.64)
    // so the six petals remain visibly uncovered. The 10% finale enlarges the
    // core independently: it is larger than the 40% core and remains readable.
    const finalCoreScale=(state?.finalMode||state?.finalFailureStartedAt)?1.1:1;
    const coreNarrowScale=.64;
    const lotusOverallScale=.5; // Requested 50% reduction for the complete lotus assembly.
    const size=enemy.w*.76*opening*coreScale*finalCoreScale*coreNarrowScale*pulse*lotusOverallScale;
    return {centerX,centerY,size,x:centerX-size*.27,y:centerY-size*.27,w:size*.54,h:size*.54,opening,coreReveal};
  }
  function drawCrystalBossPetalLeaves(enemy,now){
    const state=enemy.crystalBoss,opening=crystalBossPetalOpening(enemy,now);if(!state||opening<=0)return;
    const geometry=crystalBossCoreGeometry(enemy,now);
    const finalAssemblyScale=crystalBossFinalAssemblyScale(state,now);
    const base=enemy.w*.5,grow=.18+.82*opening,petalSizeBoost=.9*finalAssemblyScale; // Final core window: petals shrink to 5%.
    const coreRadius=geometry.size*.5;
    // Each artwork keeps its authored direction. The inner root of every petal
    // is anchored just outside the core, recreating the six-point radial lotus.
    // Motion follows the red arrows in the supplied reference: top/bottom move
    // vertically; the four side petals move diagonally away from/toward the core.
    const parts=[
      {i:5,w:.78,h:.60,rootU:.97,rootV:.76,dirX:-.9165,dirY:-.4000,phase:.35,tilt:-1}, // upper-left / Layer 6
      {i:1,w:.78,h:.60,rootU:.03,rootV:.76,dirX:.9165,dirY:-.4000,phase:1.55,tilt:1},  // upper-right / Layer 2
      {i:4,w:.75,h:.55,rootU:.97,rootV:.13,dirX:-.9165,dirY:.4000,phase:2.75,tilt:1},   // lower-left / Layer 5
      {i:2,w:.75,h:.55,rootU:.03,rootV:.13,dirX:.9165,dirY:.4000,phase:3.95,tilt:-1},  // lower-right / Layer 3
      {i:0,w:.66,h:.88,rootU:.50,rootV:.99,dirX:0,dirY:-1,phase:5.05,tilt:0},           // top crown / Layer 1
      {i:3,w:.74,h:.96,rootU:.50,rootV:.02,dirX:0,dirY:1,phase:6.15,tilt:0}             // bottom petal / Layer 4
    ];
    // Every 4 seconds: prepare, then orbit all six petals around the fixed
    // Layer 7 center through exactly 2160 degrees (six full turns). The
    // smootherstep curve creates slow -> fast -> slow rotation.
    const spinCycle=((now-(state.lotusAwakeningStartedAt||now))%4000+4000)%4000;
    const prepare=clamp(spinCycle/160,0,1);
    const spinProgress=clamp((spinCycle-160)/1640,0,1);
    const easedSpin=spinProgress*spinProgress*spinProgress*(spinProgress*(spinProgress*6-15)+10);
    const spinAngle=Math.PI*12*easedSpin;
    const preparing=1-prepare;
    for(const part of parts){
      const image=asset(CH4_BOSS_ASSETS.petals[part.i]);if(!image?.complete||!image.naturalWidth||!image.naturalHeight)continue;
      const boxW=base*part.w*grow*petalSizeBoost,boxH=base*part.h*grow*petalSizeBoost;
      const fitScale=Math.min(boxW/image.naturalWidth,boxH/image.naturalHeight);
      const imageW=image.naturalWidth*fitScale,imageH=image.naturalHeight*fitScale;
      const rootX=geometry.centerX+part.dirX*coreRadius;
      const rootY=geometry.centerY+part.dirY*coreRadius;
      const phase=now*.0028+part.phase;
      // Exaggerated independent drift along each petal's red-arrow direction.
      const radialOffset=Math.sin(phase)*16*WORLD_SCALE*opening;
      let x=rootX-(part.rootU-.5)*imageW+part.dirX*radialOffset;
      let y=rootY-(part.rootV-.5)*imageH+part.dirY*radialOffset;
      // Briefly pull each petal inward as the rotation prepares to start.
      const pullIn=1-.10*preparing;
      x=geometry.centerX+(x-geometry.centerX)*pullIn;
      y=geometry.centerY+(y-geometry.centerY)*pullIn;
      // Orbit both the petal position and artwork around the exact core center.
      const dx=x-geometry.centerX,dy=y-geometry.centerY;
      const orbitX=geometry.centerX+dx*Math.cos(spinAngle)-dy*Math.sin(spinAngle);
      const orbitY=geometry.centerY+dx*Math.sin(spinAngle)+dy*Math.cos(spinAngle);
      // Collapse each petal's offset toward Layer 7 as well as its artwork size,
      // keeping the central core clear while the petals reduce to 5%.
      const petalX=geometry.centerX+(orbitX-geometry.centerX)*finalAssemblyScale;
      const petalY=geometry.centerY+(orbitY-geometry.centerY)*finalAssemblyScale;
      const tilt=Math.sin(phase*.72)*.018*part.tilt;
      // Never mirror the left pair: Layers 5 and 6 already point outward.
      ctx.save();ctx.translate(petalX,petalY);ctx.rotate(spinAngle+tilt);
      drawImageFit(image,-boxW/2,-boxH/2,boxW,boxH,false,.98*clamp(opening*3.5,0,1));ctx.restore();
    }
  }
  function drawCrystalBossCore(enemy,now){
    const state=enemy.crystalBoss;if(!state)return;
    const geometry=crystalBossCoreGeometry(enemy,now);if(geometry.opening<=0||geometry.coreReveal<=0)return;
    const core=asset(CH4_BOSS_ASSETS.core);if(!core?.complete||!core.naturalWidth)return;
    const exposed=state.coreExposedUntil>now,attackSoon=state.nextAttackAt-now<900;
    const hitCount=clamp(Number(state.coreHitCount)||0,0,12);
    const charge=hitCount/12;
    const coreSize=geometry.size*crystalBossCoreGrowthScale(state,now);
    const hitAge=state.coreHitPulseAt?now-state.coreHitPulseAt:-1;
    // A single bright pulse happens on every successful hit. Stored weakpoint
    // damage adds permanent charge, so the core becomes more luminous toward 12.
    const hitPulse=hitAge>=0&&hitAge<260?Math.sin(clamp(hitAge/260,0,1)*Math.PI):0;
    const glowRadius=coreSize*(.72+.24*charge+.24*hitPulse);
    ctx.save();
    const aura=ctx.createRadialGradient(geometry.centerX,geometry.centerY,Math.max(1,coreSize*.08),
      geometry.centerX,geometry.centerY,Math.max(2,glowRadius));
    aura.addColorStop(0,`rgba(220,252,255,${.14+.22*charge+.34*hitPulse})`);
    aura.addColorStop(.42,`rgba(74,213,255,${.10+.24*charge+.30*hitPulse})`);
    aura.addColorStop(1,'rgba(45,160,255,0)');
    ctx.globalAlpha=geometry.coreReveal;ctx.fillStyle=aura;
    ctx.fillRect(geometry.centerX-glowRadius,geometry.centerY-glowRadius,glowRadius*2,glowRadius*2);
    ctx.shadowColor=hitPulse>.02?'#e9ffff':(exposed||state.finalSequence==='core-window'?'#ffffff':'#8ceeff');
    ctx.shadowBlur=(14+charge*44+hitPulse*58+(exposed?12:0))*WORLD_SCALE;
    drawImageFit(core,geometry.centerX-coreSize/2,geometry.centerY-coreSize/2,
      coreSize,coreSize,false,geometry.coreReveal);ctx.restore();
    if(state.finalSequence==='core-window'||state.finalSequence==='core-break'){
      const progress=charge,barW=Math.max(72*WORLD_SCALE,enemy.w*.86),barH=8*WORLD_SCALE,bx=geometry.centerX-barW/2,by=geometry.centerY-coreSize*.72;
      ctx.save();
      ctx.textAlign='center';ctx.textBaseline='bottom';ctx.font=`bold ${14*WORLD_SCALE}px sans-serif`;
      ctx.fillStyle='#eafaff';ctx.shadowColor='#55dfff';ctx.shadowBlur=8*WORLD_SCALE;
      ctx.fillText(`CORE HITS ${hitCount}/12`,geometry.centerX,by-5*WORLD_SCALE);
      ctx.fillStyle='rgba(3,20,39,.86)';ctx.fillRect(bx,by,barW,barH);
      ctx.fillStyle='#7eeeff';ctx.shadowColor='#a8f7ff';ctx.shadowBlur=12*WORLD_SCALE;ctx.fillRect(bx,by,barW*progress,barH);
      ctx.strokeStyle='#e5fbff';ctx.lineWidth=1.5*WORLD_SCALE;ctx.strokeRect(bx,by,barW,barH);
      ctx.restore();
    }
    // No white circular prompt ring around the core.
  }
  function drawCrystalBossPetals(enemy,now){drawCrystalBossPetalLeaves(enemy,now);drawCrystalBossCore(enemy,now);}
  function drawCrystalBossEffects(now){
    for(const spike of crystalBossSpikes){if(now<spike.createdAt)continue;const elapsed=now-spike.createdAt,platform=crystalBossFixedPlatform(spike.platformId);if(!platform)continue;const y=crystalBossSurface(platform,spike.x);
      if(elapsed<spike.warningMs){const pulse=.5+.5*Math.sin(elapsed*.035),fast=elapsed>spike.warningMs-260,visible=!fast||Math.floor(elapsed/65)%2===0;ctx.save();ctx.globalAlpha=visible?.48+.42*pulse:0;ctx.strokeStyle='#ff2424';ctx.shadowColor='#ff1717';ctx.shadowBlur=13*WORLD_SCALE;ctx.lineWidth=(4+1.5*pulse)*WORLD_SCALE;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(spike.x-spike.radius*.92,y-3*WORLD_SCALE);ctx.lineTo(spike.x+spike.radius*.92,y-3*WORLD_SCALE);ctx.stroke();ctx.restore();}
      else{const image=asset(CH4_BOSS_ASSETS.spike),w=spike.radius*3.0,h=spike.radius*2.6;ctx.save();ctx.globalAlpha=clamp((spike.warningMs+spike.activeMs-elapsed)/150,0,1);drawImageFit(image,spike.x-w/2,y-h,w,h,false,.98*clamp((spike.warningMs+spike.activeMs-elapsed)/150,0,1));ctx.restore();}
    }
    for(const beam of crystalBossBeams){if(now<beam.createdAt)continue;const elapsed=now-beam.createdAt,platform=crystalBossFixedPlatform(beam.platformId);if(!platform)continue;
      const y=crystalBossSurface(platform,beam.x);
      if(elapsed<beam.warningMs){const pulse=.5+.5*Math.sin(elapsed*.04),visible=elapsed<beam.warningMs-250||Math.floor(elapsed/60)%2===0;ctx.save();ctx.globalAlpha=visible?.5+.4*pulse:0;ctx.strokeStyle='#ff2020';ctx.shadowColor='#ff1111';ctx.shadowBlur=18*WORLD_SCALE;ctx.lineWidth=(5+2*pulse)*WORLD_SCALE;ctx.beginPath();ctx.moveTo(beam.x-beam.width*.9,y);ctx.lineTo(beam.x+beam.width*.9,y);ctx.stroke();ctx.restore();}
      else{
        const image=asset(CH4_BOSS_ASSETS.beam),fade=clamp((beam.warningMs+beam.activeMs-elapsed)/220,0,1);
        // chapter4_boss_skill4 is a narrow vertical ice crystal. Its source file is
        // alpha-trimmed so the visible crystal fills this taller, larger attack frame.
        const crystalH=VIEW_H*.36,crystalW=beam.width*1.8;
        ctx.save();ctx.globalAlpha=fade;ctx.shadowColor='#8deaff';ctx.shadowBlur=28*WORLD_SCALE;
        drawImageFit(image,beam.x-crystalW/2,y-crystalH,crystalW,crystalH,false,.99*fade);ctx.restore();
      }
    }
    for(const wave of crystalBossWaves){const elapsed=now-wave.createdAt,platform=crystalBossFixedPlatform(wave.platformId);if(!platform)continue;
      const bounds=crystalBossFixedBounds(platform,0);if(!bounds)continue;const y1=crystalBossSurface(platform,bounds.min),y2=crystalBossSurface(platform,bounds.max);
      ctx.save();
      if(elapsed<wave.warningMs){
        // Snowball/frost-road warning is a horizontal platform danger stripe,
        // matching the existing under-foot attack warning instead of a vertical marker.
        const pulse=.5+.5*Math.sin(elapsed*.035),visible=elapsed<wave.warningMs-220||Math.floor(elapsed/65)%2===0;
        ctx.globalAlpha=visible?.48+.42*pulse:0;ctx.strokeStyle='#ff2424';ctx.shadowColor='#ff1717';
        ctx.shadowBlur=13*WORLD_SCALE;ctx.lineWidth=(4+1.5*pulse)*WORLD_SCALE;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(bounds.min,y1-3*WORLD_SCALE);ctx.lineTo(bounds.max,y2-3*WORLD_SCALE);ctx.stroke();
      }
      else{
        const progress=clamp((elapsed-wave.warningMs)/wave.activeMs,0,1),distance=Math.abs(wave.frontX-wave.startX);
        const direction=Math.sign(wave.frontX-wave.startX)||wave.direction||1;
        const spikeArt=asset(CH4_BOSS_ASSETS.spike),orbArt=asset(CH4_BOSS_ASSETS.bullet);
        // Replace the old white beam with repeated chapter4_boss_skill2 crystal clusters.
        if(spikeArt?.complete&&spikeArt.naturalWidth){
          const spacing=37*WORLD_SCALE,imageW=58*WORLD_SCALE,imageH=48*WORLD_SCALE;
          const pieces=Math.max(1,Math.floor(distance/spacing));
          for(let i=0;i<=pieces;i++){
            const offset=Math.min(distance,i*spacing),x=wave.startX+direction*offset,y=crystalBossSurface(platform,x);
            const alpha=.78+.18*Math.sin((now*.012)+i*.8);
            ctx.save();ctx.globalAlpha=alpha;ctx.shadowColor='#65dfff';ctx.shadowBlur=13*WORLD_SCALE;
            drawImageFit(spikeArt,x-imageW/2,y-imageH+5*WORLD_SCALE,imageW,imageH,direction<0,.94);ctx.restore();
          }
        }
        // The old circular endpoint is now the actual ice-bullet image.
        if(orbArt?.complete&&orbArt.naturalWidth){
          const frontY=crystalBossSurface(platform,wave.frontX),size=42*WORLD_SCALE;
          // The front crystal spins continuously while travelling along the platform.
          ctx.save();ctx.translate(wave.frontX,frontY-size*.42);ctx.rotate(wave.rotation||0);
          ctx.shadowColor='#6beaff';ctx.shadowBlur=20*WORLD_SCALE;
          drawImageFit(orbArt,-size/2,-size/2,size,size,false,.98);ctx.restore();
        }
      }
      ctx.restore();
    }
    for(const p of crystalBossShots){if(now<p.createdAt)continue;const image=asset(CH4_BOSS_ASSETS.bullet);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle+Math.PI/2+(p.rotation||0));ctx.shadowColor='#6beaff';ctx.shadowBlur=13*WORLD_SCALE;drawImageFit(image,-p.size/2,-p.size/2,p.size,p.size,false,.98);ctx.restore();}
  }

  function drawCrystalBossFinalFailureWorld(enemy,now){
    const state=enemy?.crystalBoss;if(!state||!['failure-sequence','failure-complete'].includes(state.finalSequence))return;
    const elapsed=now-(state.finalFailureStartedAt||now),core=crystalBossCoreGeometry(enemy,now),orb=asset(CH4_BOSS_ASSETS.bullet);
    // Scene 1: all floating crystals spiral inward and gather around the exposed core.
    if(orb?.complete&&orb.naturalWidth&&elapsed>=500&&elapsed<1700){
      const t=clamp((elapsed-500)/1200,0,1),ease=t*t*(3-2*t),count=14;
      for(let i=0;i<count;i++){
        const angle=i*Math.PI*2/count+now*.0028,radius=enemy.w*(1.45-.98*ease),x=core.centerX+Math.cos(angle)*radius,y=core.centerY+Math.sin(angle)*radius*.72;
        const size=(19+8*ease)*WORLD_SCALE;ctx.save();ctx.translate(x,y);ctx.rotate(angle+now*.0018);
        ctx.globalAlpha=.72+.25*Math.sin(now*.012+i);ctx.shadowColor='#7cecff';ctx.shadowBlur=18*WORLD_SCALE;
        drawImageFit(orb,-size/2,-size/2,size,size,false,.98);ctx.restore();
      }
    }
    // Scene 2: a large ring of ice crystals erupts outward from the core.
    if(orb?.complete&&orb.naturalWidth&&elapsed>=1700&&elapsed<2500){
      const t=clamp((elapsed-1700)/800,0,1),radius=enemy.w*(.18+2.25*(1-Math.pow(1-t,2.2))),count=18;
      for(let i=0;i<count;i++){
        const angle=i*Math.PI*2/count+Math.PI/18,x=core.centerX+Math.cos(angle)*radius,y=core.centerY+Math.sin(angle)*radius*.72;
        const size=(31+10*Math.sin(Math.PI*t))*WORLD_SCALE;ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI/2);
        ctx.globalAlpha=1-.18*t;ctx.shadowColor='#74eaff';ctx.shadowBlur=25*WORLD_SCALE;drawImageFit(orb,-size/2,-size/2,size,size,false,1);ctx.restore();
      }
      ctx.save();ctx.globalAlpha=(1-t)*.82;ctx.strokeStyle='#d9fbff';ctx.shadowColor='#64eaff';ctx.shadowBlur=28*WORLD_SCALE;ctx.lineWidth=(8-4*t)*WORLD_SCALE;
      ctx.beginPath();ctx.arc(core.centerX,core.centerY,radius*.56,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    // Scene 3: repeated multi-directional barrages are launched from the Queen's core.
    if(orb?.complete&&orb.naturalWidth&&elapsed>=2500&&elapsed<3900){
      const waveOffsets=[0,450,900],waveDuration=500,count=16;
      waveOffsets.forEach((offset,waveIndex)=>{
        const age=elapsed-2500-offset;if(age<0||age>waveDuration)return;
        const t=clamp(age/waveDuration,0,1),distance=enemy.w*(.32+2.9*t);
        for(let i=0;i<count;i++){
          const angle=i*Math.PI*2/count+waveIndex*.11,x=core.centerX+Math.cos(angle)*distance,y=core.centerY+Math.sin(angle)*distance*.76;
          const size=(23+7*(1-t))*WORLD_SCALE;ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI/2);
          ctx.globalAlpha=1-.22*t;ctx.shadowColor='#78edff';ctx.shadowBlur=16*WORLD_SCALE;drawImageFit(orb,-size/2,-size/2,size,size,false,.98);ctx.restore();
        }
      });
    }
    // Scene 4: chapter4_boss_skill2 grows across every platform's actual standLine,
    // including moving platforms. These are cinematic visuals, not collision attacks.
    if(elapsed>=CH4_CRYSTAL_BOSS_FINAL_FAILURE_PLATFORM_AT){
      const art=asset(CH4_BOSS_ASSETS.spike),reveal=clamp((elapsed-CH4_CRYSTAL_BOSS_FINAL_FAILURE_PLATFORM_AT)/480,0,1);
      if(art?.complete&&art.naturalWidth){
        for(const platform of stage?.platforms||[]){
          const pose=platformPoses.get(platform.id)||platformPose(platform,motionTime),segment=getStandSegment(platform,pose);
          const lo=Math.min(segment[0].x,segment[1].x),hi=Math.max(segment[0].x,segment[1].x),span=hi-lo;
          if(span<12*WORLD_SCALE)continue;
          const count=clamp(Math.ceil(span/(92*WORLD_SCALE)),2,10),w=48*WORLD_SCALE,h=61*WORLD_SCALE;
          for(let i=0;i<count;i++){
            const x=lo+(i+.5)*span/count,y=lineYAtX(segment,x),pulse=.88+.12*Math.sin(now*.009+i+lo*.001);
            ctx.save();ctx.globalAlpha=reveal*pulse;ctx.shadowColor='#7beaff';ctx.shadowBlur=20*WORLD_SCALE;
            drawImageFit(art,x-w/2,y-h+5*WORLD_SCALE,w,h,false,.96);ctx.restore();
          }
        }
      }
    }
    // The six lotus petals stay fully open; their subtle independent idle drift remains visible.
  }
  function crystalBossFinalFailureElapsed(enemy,now){
    const startedAt=Number(enemy?.crystalBoss?.finalFailureStartedAt)||0;
    return startedAt?Math.max(0,now-startedAt):-1;
  }
  function crystalBossFinalFailureIceProgress(enemy,now){
    const elapsed=crystalBossFinalFailureElapsed(enemy,now);
    // Keep the regular heroine visible until the replacement illustration is ready.
    const image=asset(sprites.ice);if(!image?.complete||!image.naturalWidth)return 0;
    if(elapsed<CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_TRANSFORM_AT)return 0;
    return clamp((elapsed-CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_TRANSFORM_AT)/
      (CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_COMPLETE_AT-CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_TRANSFORM_AT),0,1);
  }
  function drawCrystalBossFinalFailureGlow(enemy,now){
    const elapsed=crystalBossFinalFailureElapsed(enemy,now);
    if(elapsed<CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_GLOW_AT)return;
    const build=clamp((elapsed-CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_GLOW_AT)/350,0,1);
    const progress=crystalBossFinalFailureIceProgress(enemy,now);
    const pulse=.78+.22*Math.sin(now*.018),cx=hero.x+hero.w/2,cy=hero.y+hero.h*.52;
    const radiusX=hero.w*(1.05+.55*build),radiusY=hero.h*(.88+.58*build);
    ctx.save();
    const glow=ctx.createRadialGradient(cx,cy,2,cx,cy,Math.max(radiusX,radiusY));
    glow.addColorStop(0,`rgba(231,253,255,${.68*build*pulse})`);
    glow.addColorStop(.48,`rgba(104,221,255,${.34*build*pulse})`);
    glow.addColorStop(1,'rgba(79,190,255,0)');
    ctx.fillStyle=glow;ctx.fillRect(cx-radiusX,cy-radiusY,radiusX*2,radiusY*2);
    ctx.globalAlpha=build*(.55+.25*pulse);
    ctx.strokeStyle='#d8fbff';ctx.shadowColor='#8beeff';ctx.shadowBlur=30*WORLD_SCALE;
    ctx.lineWidth=(2.5+2.5*(1-progress))*WORLD_SCALE;
    ctx.beginPath();ctx.ellipse(cx,cy,hero.w*(.72+.28*build),hero.h*(.58+.52*build),0,0,Math.PI*2);ctx.stroke();
    // Small ice motes rise around the heroine as the light gathers.
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4+now*.0016,r=hero.w*(.78+.18*Math.sin(now*.006+i));
      const x=cx+Math.cos(angle)*r,y=cy+Math.sin(angle)*r*.82;
      const size=(3.5+2.5*Math.sin(now*.012+i))*WORLD_SCALE;
      ctx.globalAlpha=build*(.45+.35*Math.sin(now*.01+i));ctx.fillStyle='#e7fcff';
      ctx.fillRect(x-size/2,y-size/2,size,size);
    }
    ctx.restore();
  }
  function drawCrystalBossFinalFailureIceHero(enemy,now){
    const progress=crystalBossFinalFailureIceProgress(enemy,now);
    if(progress<=0)return progress;
    const image=asset(sprites.ice);if(!image?.complete||!image.naturalWidth)return progress;
    const ease=progress*progress*(3-2*progress);
    // The supplied illustration includes its own crystal prison; scale it around
    // the heroine's feet instead of drawing the old separate skill3 cage sprites.
    const imageH=hero.h*(2.40+.24*ease),imageW=imageH*(1235/1274);
    const x=hero.x+hero.w/2-imageW/2,y=hero.y+hero.h-imageH+CH4_CRYSTAL_BOSS_FINAL_FAILURE_ICE_DROP;
    ctx.save();ctx.shadowColor='#8beeff';ctx.shadowBlur=(18+22*ease)*WORLD_SCALE;
    ctx.filter='brightness(1.08) saturate(1.12)';
    drawImageFit(image,x,y,imageW,imageH,false,ease);
    ctx.restore();
    return progress;
  }
  function drawCrystalBossFinalFailureOverlay(enemy,now){
    const elapsed=crystalBossFinalFailureElapsed(enemy,now);if(elapsed<0)return;
    // Full-scene darkness fades in over the first 0.5 seconds and stays in place
    // until the final panel. The heroine and her ice glow are rendered above it.
    const alpha=.68*clamp(elapsed/500,0,1);
    ctx.save();ctx.fillStyle=`rgba(1,5,19,${alpha})`;ctx.fillRect(cameraX,cameraY,VIEW_W,VIEW_H);ctx.restore();
  }

  function setStage(stageId, arrivalTransitionId = '', options = {}) {
    stopUltimateChargeSound(); ultimateActive = false; ultimateBurstDone = false; ultimateBurstStartedAt = 0; ultimatePoseUntil = 0;
    bossExitRevealAt.clear();
    gameOver=false;chapter4BossHitStopUntil=0;const gameOverPanel=$('finalGameOver');if(gameOverPanel)gameOverPanel.hidden=true;
    const next = stageById(stageId);
    if (!next) { setStatus(`找不到目的關卡：${stageId || '未設定'}`); return false; }
    const prepared = prepareSideScrollStage(next);
    stage = prepared.stage; currentStageId = next.id;
    worldW = prepared.worldWidth; worldH = prepared.worldHeight;
    bg = asset(stage.background || 'images/chapter4/bg1_test.webp');
    motionTime = 0; platformPoses = computePoses(0);
    const carriedPlayerState = !options.resetPlayerState && hasStartedStage && hero
      ? { hp: hero.hp, mp: hero.mp, gems: hero.gems }
      : null;
    hero = makeHero();
    if (campaignHandoffPending) {
      const hpValue = Number(campaignState.hp), mpValue = Number(campaignState.mp), gemValue = Number(campaignState.gems);
      hero.hp = clamp(Number.isFinite(hpValue) ? hpValue : 100, 0, 100);
      hero.mp = clamp(Number.isFinite(mpValue) ? mpValue : 65, 0, 100);
      hero.gems = clamp(Number.isFinite(gemValue) ? gemValue : 3, 0, 3);
      campaignHandoffPending = false;
    } else if (carriedPlayerState) {
      hero.hp = clamp(Number(carriedPlayerState.hp) || 0, 0, 100);
      hero.mp = clamp(Number(carriedPlayerState.mp) || 0, 0, 100);
      hero.gems = clamp(Number(carriedPlayerState.gems) || 0, 0, 3);
    }
    hasStartedStage = true;
    heroComboStep=0;heroComboLastAt=0;heroComboMask=0;enemySquadAttackLockByPlatform.clear();
    floatingTexts.length = 0;
    const arrival = arrivalTransitionId ? (stage.transitions || []).find(t => t.id === arrivalTransitionId) : null;
    const start = arrival || stage.playerStart;
    if (arrival) playSceneObjectAudio(arrival);
    if (start) { hero.x = Number(start.x) * WORLD_SCALE - hero.w / 2; hero.y = Number(start.y) * WORLD_SCALE - hero.h; if (start.facing === 'left') hero.face = -1; }
    else if (stage.platforms?.length) {
      const spawnPlatform = [...stage.platforms].sort((a,b) => Number(b.y)-Number(a.y))[0];
      const spawnPose = platformPose(spawnPlatform, 0), spawnSurface = getStandSegment(spawnPlatform, spawnPose);
      hero.x = (spawnPose.x1 + spawnPose.x2) / 2 - hero.w / 2; hero.y = lineYAtX(spawnSurface, hero.x + hero.w / 2) - hero.h;
    } else { hero.x = 80; hero.y = worldH - hero.h - 12; }
    hero.x = clamp(hero.x, 0, Math.max(0, worldW - hero.w));
    hero.platformId = null; hero.ground = false;
    syncRegisteredEnemyTypes();
    stageStartedAt=performance.now();waveRuntime=new Map();sceneObjectCooldowns=new Map();sceneObjectActiveFrom=new Map();sceneObjectActiveUntil=new Map();activatedCheckpoints=new Set();checkpointTouching=new Set();
    activeCheckpoint=stage.playerStart?{x:Number(stage.playerStart.x),y:Number(stage.playerStart.y),facing:'right',id:'playerStart'}:null;
    defeatedStageEnemyIds.clear(); defeatedStageEnemyTypes.clear();
    enemies = (stage.enemies || []).map((source,index)=>buildRuntimeEnemy(source,index)).filter(Boolean);
    for(const wave of stage.waves||[])waveRuntime.set(wave.id,{status:'pending',entryIndex:0,spawnedInEntry:0,totalSpawned:0,lastSpawnAt:0,failed:false});
    const bossTestId=new URLSearchParams(window.location.search).get('bossTest');
    if(bossTestId && stage.id && /^chapter4_boss_\d+$/.test(bossTestId)){
      const testPlatform=(stage.platforms||[]).find(p=>p.id===hero.platformId)||(stage.platforms||[])[0];
      const queenStageInstance=stage.id==='chapter4_stage4'&&bossTestId==='chapter4_boss_1'?(stage.enemies||[]).find(e=>e.type==='chapter4_boss_1'):null;
      const testBaseSize=Number(queenStageInstance?.width||enemyRegistryRecord(bossTestId)?.bossConfig?.size||160);
      const testBoss=buildRuntimeEnemy({id:'boss_test_runtime',type:bossTestId,isBoss:true,x:Math.min(worldW/WORLD_SCALE-180,hero.x/WORLD_SCALE+330),y:testPlatform?.y||hero.y/WORLD_SCALE+hero.h/WORLD_SCALE,width:testBaseSize,height:Number(queenStageInstance?.height||testBaseSize),sizeMultiplier:queenStageInstance?Number(queenStageInstance.sizeMultiplier)||1:1,platformId:testPlatform?.id||''},enemies.length);
      if(testBoss){enemies.push(testBoss);setStatus(`Boss Test Mode：${testBoss.label} 已生成。`);}
    }
    enemyTotal = enemies.length;
    enemyProjectiles=[];enemyGroundAttacks=[];enemyImpactParticles=[];crystalBossShots=[];crystalBossSpikes=[];crystalBossBeams=[];crystalBossWaves=[];
    window.dispatchEvent(new CustomEvent('chapter4:stagechange', { detail: { id: currentStageId, name: stage?.name || currentStageId, enemyCount: enemies.length } }));
    if (musicEnabled && musicStarted) startMusic();
    cameraX = clamp(hero.x - VIEW_W * .45, 0, Math.max(0, worldW - VIEW_W));
    cameraY = clamp(hero.y + hero.h / 2 - VIEW_H * .55, 0, Math.max(0, worldH - VIEW_H));
    updateStageUi(); updateHud();
    const sideScrollMessage = `背景 ${Math.round(stage.backgroundWidth)} × ${Math.round(stage.backgroundHeight)}；沿用 Chapter 1–3 原背景顯示倍率 ${WORLD_SCALE.toFixed(2)}x，固定鏡頭只顯示局部`; 
    if (!stage.platforms?.length) setStatus('目前 Stage 尚未建立平台；請返回 Stage Editor 放置平台後再測試。');
    else setStatus(`${sideScrollMessage}；平台與碰撞依原圖比例對齊，角色操作尺寸及速度保持舊設定。`);
    return true;
  }
  function updateStageUi() {
    const displayName = stage?.name || stage?.id || 'Stage';
    const stageTitle = $('stageTitle');
    if (stageTitle) stageTitle.textContent = displayName;
    const count = $('count');
    if (count) count.textContent = `第四章 · ${displayName}`;
    // Stage 選單及來源資訊只存在於獨立測試頁；正式主線頁不顯示開發工具。
    const picker = $('stagePicker');
    if (picker) {
      picker.innerHTML = project.stages.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name || s.id)} — ${escapeHtml((s.background||'').split('/').pop())}</option>`).join('');
      picker.value = currentStageId;
    }
    const sourceStatus = $('sourceStatus');
    if (sourceStatus) {
      const scrollInfo = `世界 ${Math.round(worldW)} × ${Math.round(worldH)}px · 原圖座標 × ${WORLD_SCALE.toFixed(2)} · 固定鏡頭`;
      sourceStatus.textContent = (sourceMode === 'editor' ? '已接收 Stage Editor 最新工程' : sourceMode === 'json' ? '已載入 Stage JSON' : sourceMode === 'js' ? '已載入 JS 關卡資料' : '內建橫向捲動示範地圖') + ` · ${scrollInfo}`;
    }
  }
  function updateHud() {
    $('hpbar').style.width = `${hero.hp}%`; $('mpbar').style.width = `${hero.mp}%`;
    $('gems').textContent = '◆ '.repeat(Math.max(0, hero.gems)).trim();
    const boss=enemies.find(e=>e.isBoss&&e.hp>0),panel=$('bossHealthPanel');
    if(panel){panel.hidden=!boss;if(boss){const ratio=clamp(boss.hp/Math.max(1,boss.maxHp),0,1);$('bossHealthName').textContent=boss.displayName||boss.label||'Boss';$('bossHealthPercent').textContent=`${Math.ceil(ratio*100)}%`;$('bossHealthFill').style.width=`${ratio*100}%`;$('bossHealthFill').style.background='linear-gradient(180deg,#b9f6ff,#1699d3 55%,#15518f)';}}
    const alive=enemies.filter(e=>e.hp>0).length;
    const clueCount = Array.isArray(campaignState?.clues) ? campaignState.clues.length : 0;
    $('clueBook').textContent = enemyTotal ? `${hasCampaignHandoff ? `線索 ${clueCount}/6 · ` : ''}敵人 ${enemyTotal-alive}/${enemyTotal}` : (hasCampaignHandoff ? `線索 ${clueCount}/6` : '平台測試');
  }
  function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  function drawImageFit(image, x, y, w, h, flip = false, alpha = 1) {
    if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return;
    const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight);
    const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
    ctx.save(); ctx.globalAlpha = alpha;
    if (flip) { ctx.translate(dx + dw / 2, 0); ctx.scale(-1, 1); ctx.drawImage(image, -dw / 2, dy, dw, dh); }
    else ctx.drawImage(image, dx, dy, dw, dh);
    ctx.restore();
  }
  // C 技能：使用獨立保存的 Chapter 4 女神替身原始圖集；萬毒蛛域的 hero_big_skill2 可獨立統一為 834×662。
  // 每張圖均包含女神本體；用 alpha bounds 對齊腳底，交疊淡化不同尺寸畫布，避免角色跳位／忽大忽小。
  function drawSpecialStandEffect() {
    if (hero.specialAnim <= 0) return false;
    const elapsed = SPECIAL_STAND_DURATION_MS - hero.specialAnim;
    if (elapsed < 0 || elapsed >= SPECIAL_STAND_DURATION_MS) return false;

    let frameIndex = 0;
    for (let i = 1; i < SPECIAL_STAND_FRAME_STARTS.length; i++) {
      if (elapsed >= SPECIAL_STAND_FRAME_STARTS[i]) frameIndex = i;
      else break;
    }
    const frameStart = SPECIAL_STAND_FRAME_STARTS[frameIndex];
    const nextStart = SPECIAL_STAND_FRAME_STARTS[Math.min(frameIndex + 1, SPECIAL_STAND_FRAME_STARTS.length - 1)];
    const segmentLength = Math.max(1, (frameIndex === SPECIAL_STAND_FRAME_STARTS.length - 1 ? SPECIAL_STAND_DURATION_MS : nextStart) - frameStart);
    const transitionMs = frameIndex === 0 ? 90 : Math.min(110, Math.max(1, segmentLength * .62));
    const localProgress = clamp((elapsed - frameStart) / transitionMs, 0, 1);
    const smooth = t => t * t * (3 - 2 * t);
    const blend = smooth(localProgress);
    const previousIndex = Math.max(0, frameIndex - 1);
    // 所有影格共用同一個來源像素比例；禁止把整張合成圖逐格放大。
    const drawScale = 1;
    const facing = hero.specialFacing < 0 ? -1 : 1;
    const attackProgress = clamp((elapsed - 180) / 570, 0, 1);
    // 女神本體固定在原地，不升空；只作非常短的向前衝勢，速度感由殘影／速度線表現。
    const dashEase = attackProgress * attackProgress * (3 - 2 * attackProgress);
    const dashPulse = Math.sin(clamp((elapsed - 180) / 570, 0, 1) * Math.PI * 3) * .018;
    const lunge = hero.w * (dashEase * .12 + Math.max(0, dashPulse));
    const centerX = hero.x + hero.w / 2 + facing * lunge;
    const bottomY = hero.y + hero.h;
    const frame = specialStandFrames[frameIndex] || specialStandFrames[0];
    const previousFrame = specialStandFrames[previousIndex] || frame;
    const flip = facing < 0;

    const frameRect = (image, index, scale, targetCenterX = centerX, targetBottomY = bottomY) => {
      if (!image?.naturalWidth || !image?.naturalHeight) return null;
      // 依來源圖片的像素尺寸等比繪製，女神在 1–7 格保持同一視覺大小；
      // 4–7 格較高的原始畫布只會把後方替身延伸到更高位置。
      const anchor = SPECIAL_STAND_FRAME_ANCHORS[index] || {centerX: .5, bottom: 1, visibleScale: 1};
      const normalizedScale = scale * (anchor.visibleScale || 1);
      const h = image.naturalHeight * hero.h * SPECIAL_STAND_SOURCE_SCALE * normalizedScale;
      const w = image.naturalWidth * hero.h * SPECIAL_STAND_SOURCE_SCALE * normalizedScale;
      const visibleCenterRatio = flip ? 1 - anchor.centerX : anchor.centerX;
      return { x: targetCenterX - w * visibleCenterRatio, y: targetBottomY - h * anchor.bottom, w, h };
    };
    const paintFrame = (image, index, scale, alpha, targetCenterX = centerX, targetBottomY = bottomY) => {
      if (!image?.complete || !image.naturalWidth || !image.naturalHeight || alpha <= 0) return null;
      const rect = frameRect(image, index, scale, targetCenterX, targetBottomY);
      if (!rect) return null;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      if (flip) {
        ctx.translate(rect.x + rect.w / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(image, -rect.w / 2, rect.y, rect.w, rect.h);
      } else {
        ctx.drawImage(image, rect.x, rect.y, rect.w, rect.h);
      }
      ctx.restore();
      return rect;
    };

    // 施放瞬間必須立即顯示第 1 張；只有殘影在頭 90ms 逐漸浮現。
    const currentRect = frameRect(frame, frameIndex, drawScale);
    const previousRect = frameIndex > 0 ? frameRect(previousFrame, previousIndex, drawScale) : null;
    if (!frame?.complete || !frame.naturalWidth || !currentRect) {
      // 若下一格尚未完成下載，保留上一格，避免一幀空白。
      if (previousRect && previousFrame?.complete && previousFrame.naturalWidth) {
        paintFrame(previousFrame, previousIndex, drawScale, 1);
        return true;
      }
      return false;
    }

    // 不額外複製／染色繪製替身殘影，避免畫面出現重疊的紫金輪廓。
    // 保留目前影格透明度：第 1 格直接顯示，其後影格依交接進度淡入。
    const currentAlpha = frameIndex === 0 ? 1 : blend;

    // 影格交接：新舊圖片共用同一腳底基準，短暫交疊淡化，防止 3→4→5 等不同畫布比例硬切。
    if (frameIndex > 0 && blend < 1 && previousRect) {
      ctx.save();
      ctx.shadowColor = '#c79aff';
      ctx.shadowBlur = 20 * WORLD_SCALE;
      paintFrame(previousFrame, previousIndex, drawScale, 1 - blend);
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor = '#ffd95e';
    ctx.shadowBlur = (26 + attackProgress * 18) * WORLD_SCALE;
    ctx.filter = 'brightness(1.08) saturate(1.18)';
    paintFrame(frame, frameIndex, drawScale, currentAlpha || (frameIndex > 0 ? .001 : 0));
    ctx.restore();

    // 不繪製額外的放射線、平行橫線或圓環；只顯示素材本身的女神與替身動畫。
    return true;
  }

  function drawFallbackPlatform(x1, x2, y, h) {
    const bottom = y + Math.max(20, h), grad = ctx.createLinearGradient(0, y, 0, bottom);
    grad.addColorStop(0, '#8eacc0'); grad.addColorStop(.24, '#536c83'); grad.addColorStop(1, '#25384d');
    ctx.save(); ctx.beginPath(); ctx.moveTo(x1, y + 8); ctx.lineTo(x1 + 10, y); ctx.lineTo(x2 - 7, y); ctx.lineTo(x2, y + 9); ctx.lineTo(x2 - 8, bottom - 5); ctx.lineTo(x2 - 19, bottom); ctx.lineTo(x1 + 16, bottom - 2); ctx.lineTo(x1, y + 14); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = '#b8d0dd'; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1 + 8, y + 7); ctx.lineTo(x2 - 8, y + 7); ctx.strokeStyle = 'rgba(225,244,249,.72)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  }
  function drawWorld() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.save(); ctx.scale(VIEW_SCALE, VIEW_SCALE);
    const shakeNow=performance.now();let shakeX=0,shakeY=0;
    for(const g of enemyGroundAttacks){const e=shakeNow-g.createdAt;if(e>=1720&&e<1880){const k=1-(e-1720)/160;shakeX=Math.sin(e*.19)*5*WORLD_SCALE*k;shakeY=Math.cos(e*.23)*2.2*WORLD_SCALE*k;break;}}
    const hitShakeBoss=enemies.find(e=>e.type==='chapter4_boss_1'&&e.hp>0&&e.crystalBoss&&
      (shakeNow<(e.crystalBoss.coreCameraShakeUntil||0)||shakeNow<(e.crystalBoss.hitCameraShakeUntil||0)));
    if(hitShakeBoss){const feedback=hitShakeBoss.crystalBoss;
      if(shakeNow<(feedback.coreCameraShakeUntil||0)) {
        const age=Math.max(0,shakeNow-(feedback.coreCameraShakeStartedAt||shakeNow));
        const duration=Math.max(1,(feedback.coreCameraShakeUntil||shakeNow)- (feedback.coreCameraShakeStartedAt||shakeNow));
        const progress=clamp(age/duration,0,1),envelope=Math.sin((1-progress)*Math.PI/2),strength=feedback.coreCameraShakeStrength||11.5;
        shakeX+=Math.sin(age*.105+1.1)*strength*WORLD_SCALE*envelope;
        shakeY+=Math.cos(age*.132+.45)*strength*.42*WORLD_SCALE*envelope;
      } else {
        const k=clamp((feedback.hitCameraShakeUntil-shakeNow)/160,0,1),strength=feedback.hitCameraShakeStrength||3.5;
        shakeX+=Math.sin(shakeNow*.085)*strength*WORLD_SCALE*k;shakeY+=Math.cos(shakeNow*.097)*strength*.38*WORLD_SCALE*k;
      }
    }
    chapter4CameraShakeX=shakeX;chapter4CameraShakeY=shakeY;
    ctx.translate(-cameraX+shakeX, -cameraY+shakeY);
    if (bg?.complete && bg.naturalWidth) drawWorldBackground(bg);
    else { ctx.fillStyle = '#08264a'; ctx.fillRect(0, 0, worldW, worldH); }
    const now=performance.now();
    for (const p of stage?.platforms || []) {
      const pose = platformPoses.get(p.id) || platformPose(p, motionTime), x1 = pose.x1, x2 = pose.x2, y = pose.y;
      const image = p.imageSrc ? asset(p.imageSrc) : null, imageH = Math.max(12, Number(p.imageHeight) || 52);
      if (image?.complete && image.naturalWidth && image.naturalHeight) {
        const m=platformVisualMetrics(p,pose);
        ctx.save();ctx.globalAlpha=clamp(Number(p.imageOpacity??100),0,100)/100;ctx.translate(m.cx,m.cy);ctx.rotate(m.rotation);ctx.drawImage(image,-m.width/2,-m.height/2,m.width,m.height);ctx.restore();
      } else { const m=platformVisualMetrics(p,pose);ctx.save();ctx.translate(m.cx,m.cy);ctx.rotate(m.rotation);drawFallbackPlatform(-m.width/2,m.width/2,-m.height/2,m.height);ctx.restore(); }
      // Editor collision guides are intentionally not drawn in the playable HTML.
      // The exact same platform/standLine geometry still drives collision in update().
    }

    drawStageObjects(now);
    for(const enemy of enemies){
      // Chapter 4 Enemy 1: normal=待機、idle=死亡、hit=被擊中、attack=攻擊。
      // Death flow matches the previous Chapter 3 enemies: hit briefly, corpse pose,
      // fade after 1.65s and remove after 2.45s.
      const defeated=enemy.hp<=0;
      const deadElapsed=defeated?Math.max(0,now-(enemy.deathAt??now)):0;
      let pose=enemy.pose||'normal';
      let drawAlpha=1;
      if(defeated){
        const bossDeath=enemy.bossConfig?.deathAction||'death';
        pose=deadElapsed<150?'hit':(enemyRegistryRecord(enemy.type)?.animations?.[bossDeath]?.frames?.length?bossDeath:(enemyRegistryRecord(enemy.type)?.animations?.death?.frames?.length?'death':'idle'));
        const fadeAt=Math.max(400,enemy.deathDurationMs-800);if(deadElapsed>fadeAt)drawAlpha=1-clamp((deadElapsed-fadeAt)/800,0,1);
      }else{
        if(now<(enemy.introUntil||0))pose=enemy.bossConfig?.introAction||'intro';
        else if(now<enemy.hitUntil)pose='hit';
        else if(enemy.type==='chapter4_boss_1'&&enemy.crystalBoss?.finalMode)pose='attack';
        else if(now<enemy.actionUntil)pose=(enemy.isBoss&&(enemy.phaseConfig?.animation||enemy.phaseConfig?.skillId))||'attack';
        else if(enemy.type==='chapter4_boss_1')pose='walk';
        else if(enemy.isWalking){const frame=1+(Math.floor(now/145)%4);pose=`walk${frame}`;}else pose='normal';
      }
      let poseElapsed=now;
      const introPose=enemy.bossConfig?.introAction||'intro',deathPose=enemy.bossConfig?.deathAction||'death';
      if(pose==='hit') poseElapsed=Math.max(0,now-((enemy.hitUntil||now)-(enemy.hitPoseDuration||CH4_ENEMY_HIT_POSE_MS)));
      else if(enemy.bossConfig&&now<(enemy.introUntil||0)&&pose===introPose)poseElapsed=Math.max(0,now-(enemy.introStartedAt||now));
      else if(enemy.isBoss&&(enemy.phaseConfig?.animation||enemy.phaseConfig?.skillId)&&pose===(enemy.phaseConfig.animation||enemy.phaseConfig.skillId)&&now<(enemy.actionUntil||0))poseElapsed=Math.max(0,now-(enemy.phaseStartedAt||now));
      else if(pose==='attack') poseElapsed=Math.max(0,now-((enemy.actionUntil||now)-(enemy.ai?.attackPoseMs||430)));
      else if(pose==='death'||(defeated&&pose===deathPose)) poseElapsed=Math.max(0,now-((enemy.deathAt||now)+150));
      const image=asset(enemySpritePath(enemy,pose,poseElapsed));
      // Chapter 4 uses the same per-enemy / per-pose art values exported by Enemy Visual Editor.
      const artBase=window.ENEMY_VISUAL_CONFIG?.entries?.[enemy.type]||window.ENEMY_VISUAL_CONFIG?.entries?.chapter4_enemy_1||{};
      const artPose=artBase.poses?.[pose]||{};
      const actionKey=pose.startsWith('walk')?'walk':pose;
      const action=enemyRegistryRecord(enemy.type)?.animations?.[actionKey]||enemyRegistryRecord(enemy.type)?.animations?.[pose]||{};
      const hasSyncedPose=!!artBase.poses?.[pose];
      const artScale=clamp(Number(artBase.scale)||1,.35,3)*clamp(Number(artPose.scale)||1,.35,3)*(hasSyncedPose?1:clamp((Number(action.size)||100)/100,.2,3));
      const artOffsetX=(Number(artBase.offsetX)||0)+(Number(artPose.offsetX)||0)+(hasSyncedPose?0:(Number(action.x)||0));
      const artOffsetY=(Number(artBase.offsetY)||0)+(Number(artPose.offsetY)||0)+(hasSyncedPose?0:(Number(action.y)||0));
      const drawW=enemy.w*artScale, drawH=enemy.h*artScale;
      const anchorX=clamp(Number(action.anchorX??.5),0,1),anchorY=clamp(Number(action.anchorY??1),0,1);
      const groundAligned=action.groundAlignment!==false;
      const pivotY=groundAligned?enemy.y+enemy.h:enemy.y+enemy.h*anchorY;
      // Boss 4 corpse artwork has a wider silhouette than the standing sprite.
      // Compensate its horizontal visual-center shift (mirrored with facing) and
      // lower it slightly so the defeated Queen rests closer to the platform.
      const bossDeathIdle=enemy.type==='chapter4_boss_1'&&defeated&&pose==='idle';
      const deathIdleOffsetX=bossDeathIdle?(enemy.facing==='left'?1:-1)*drawW*.04:0;
      const deathIdleOffsetY=bossDeathIdle?drawH*.12:0;
      const drawX=enemy.x-drawW*anchorX+artOffsetX/VIEW_SCALE+deathIdleOffsetX;
      const drawY=pivotY-drawH*anchorY+artOffsetY/VIEW_SCALE+(enemy.type==='chapter4_boss_1'?CH4_CRYSTAL_BOSS_VISUAL_DROP:0)+deathIdleOffsetY;
      ctx.save();
      // Mirror the small recoil motion from Chapter 1–3's enemyHitRecoil CSS,
      // while keeping the original foot anchor and transparent sprite pixels.
      const hitRemaining=Math.max(0,(enemy.hitUntil||0)-now);
      if(!defeated&&hitRemaining>0){
        const duration=Math.max(1,enemy.hitPoseDuration||CH4_ENEMY_HIT_POSE_MS);
        const progress=clamp(1-hitRemaining/duration,0,1);
        if(enemy.type==='chapter4_boss_1'){
          const feedback=enemy.crystalBoss||{},recoilProgress=clamp(1-(now-(feedback.hitRecoilStartedAt||now))/Math.max(1,(feedback.hitRecoilUntil||now+1)-(feedback.hitRecoilStartedAt||now)),0,1);
          const pulse=Math.sin(progress*Math.PI*4)*Math.pow(Math.max(0,recoilProgress),.7);
          const recoilX=(feedback.hitRecoilDirection||1)*pulse*(8*VIEW_SCALE)*(feedback.hitRecoilStrength||1);
          const recoilAngle=-.095*pulse*(feedback.hitRecoilDirection||1);
          const pivotX=enemy.x,pivotY=drawY+drawH*.60;
          ctx.translate(pivotX+recoilX,pivotY);ctx.rotate(recoilAngle);ctx.translate(-pivotX,-pivotY);
        }else{
          const recoilX=Math.sin(progress*Math.PI*3)*5*VIEW_SCALE;
          const recoilAngle=-.07*Math.sin(progress*Math.PI*2);
          const pivotX=enemy.x+recoilX,pivotY=drawY+drawH*.58;
          ctx.translate(pivotX,pivotY);ctx.rotate(recoilAngle);ctx.translate(-pivotX,-pivotY);
        }
      }
      // Flash only the non-transparent sprite pixels; the Queen uses two crisp white pulses.
      const queenFlashAge=(enemy.flashDuration||190)-enemy.flash;
      if(!defeated&&enemy.type==='chapter4_boss_1'&&enemy.flash>0&&queenFlashAge<150&&Math.floor(Math.max(0,queenFlashAge)/48)%2===0)ctx.filter='brightness(0) invert(1)';
      else if(!defeated&&enemy.type!=='chapter4_boss_1'&&enemy.flash>95&&enemy.flash<140)ctx.filter='brightness(0) invert(1)';
      if(enemy.type==='chapter4_boss_1'&&!defeated&&enemy.crystalBoss?.hop){
        const hopT=clamp((now-enemy.crystalBoss.hop.startedAt)/enemy.crystalBoss.hop.duration,0,1),squash=1+.10*Math.sin(Math.PI*hopT);
        ctx.translate(enemy.x,enemy.y+enemy.h*.55);ctx.rotate((enemy.facing==='left'?-1:1)*.045*Math.sin(Math.PI*hopT));ctx.scale(1/squash,squash);ctx.translate(-enemy.x,-(enemy.y+enemy.h*.55));
      }
      if(enemy.type==='chapter4_boss_1'&&!defeated&&enemy.crystalBoss?.finalMode){
        const bodyScale=crystalBossFinalAssemblyScale(enemy.crystalBoss,now);
        if(bodyScale<.999){
          // Shrink the main Boss 4 sprite around its visual center; do not scale
          // the independently drawn rear background or the Layer 7 core.
          const bodyCx=drawX+drawW/2,bodyCy=drawY+drawH/2;
          ctx.translate(bodyCx,bodyCy);ctx.scale(bodyScale,bodyScale);ctx.translate(-bodyCx,-bodyCy);
        }
      }
      drawImageFit(image,drawX,drawY,drawW,drawH,enemy.facing==='left',drawAlpha);
      ctx.restore();
      if(enemy.type==='chapter4_boss_1'&&(!defeated||!enemy.crystalBoss?.finalWon)){
        // Rear background is drawn independently: no Queen hit recoil or camera shake, breathing only.
        ctx.save();ctx.filter='none';drawCrystalBossBackground(enemy,now);ctx.restore();
      }
      if(enemy.type==='chapter4_boss_1'){
        // The hit reaction applies to the whole Queen assembly (body + petals + core),
        // not just the small base sprite. The background keeps its normal brightness.
        if(!defeated||!enemy.crystalBoss?.finalWon){
          ctx.save();
          if(!defeated&&hitRemaining>0){
            const feedback=enemy.crystalBoss||{},duration=Math.max(1,enemy.hitPoseDuration||CH4_ENEMY_HIT_POSE_MS);
            const progress=clamp(1-hitRemaining/duration,0,1);
            const recoilProgress=clamp(1-(now-(feedback.hitRecoilStartedAt||now))/Math.max(1,(feedback.hitRecoilUntil||now+1)-(feedback.hitRecoilStartedAt||now)),0,1);
            const pulse=Math.sin(progress*Math.PI*4)*Math.pow(Math.max(0,recoilProgress),.7);
            const recoilX=(feedback.hitRecoilDirection||1)*pulse*(8*VIEW_SCALE)*(feedback.hitRecoilStrength||1);
            const recoilAngle=-.095*pulse*(feedback.hitRecoilDirection||1);
            const pivotX=enemy.x,pivotY=enemy.y+CH4_CRYSTAL_BOSS_VISUAL_DROP+enemy.h*.48;
            ctx.translate(pivotX+recoilX,pivotY);ctx.rotate(recoilAngle);ctx.translate(-pivotX,-pivotY);
          }
          const queenFlashAge=(enemy.flashDuration||190)-enemy.flash;
          const queenFlash=!defeated&&enemy.flash>0&&queenFlashAge<150&&Math.floor(Math.max(0,queenFlashAge)/48)%2===0;
          if(!defeated&&enemy.crystalBoss?.finalMode){
            if(queenFlash)ctx.filter='brightness(0) invert(1)';
            drawCrystalBossPetalLeaves(enemy,now);
            ctx.filter='none';
            if(queenFlash)ctx.filter='brightness(0) invert(1)';
            drawCrystalBossCore(enemy,now);
          }else{
            ctx.filter='none';
            if(!defeated){if(queenFlash)ctx.filter='brightness(0) invert(1)';drawCrystalBossPetals(enemy,now);}
          }
          ctx.restore();
        }
      }

      // 與第一至第三章一致：敵人上方固定顯示名稱及紅色 HP 條；死亡後隱藏。
      if(!defeated&&!enemy.isBoss){
        // 與主線敵人 UI 尺寸接近：名稱在上、血條在下，置中固定於敵人頭頂。
        const uiScale=VIEW_W/Math.max(1,canvas.clientWidth);
        const barWidth=clamp(window.innerWidth*.07,68,88)*uiScale,barHeight=8*uiScale;
        const barX=enemy.x-barWidth/2,barY=drawY-15*uiScale;
        const label=String(enemy.displayName||enemy.label||'敵人');
        ctx.save();
        ctx.font=`800 ${10*uiScale}px system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
        const labelWidth=Math.max(32*uiScale,ctx.measureText(label).width+12*uiScale),labelHeight=18*uiScale;
        const labelX=enemy.x-labelWidth/2,labelY=drawY-40*uiScale;
        ctx.fillStyle='rgba(23,36,59,.92)';ctx.strokeStyle='#8194ad';ctx.lineWidth=uiScale;
        ctx.beginPath();ctx.roundRect(labelX,labelY,labelWidth,labelHeight,5*uiScale);ctx.fill();ctx.stroke();
        ctx.fillStyle='#fff3d0';ctx.fillText(label,enemy.x,labelY+labelHeight/2+.5*uiScale);
        ctx.fillStyle='#1a2639';ctx.fillRect(barX,barY,barWidth,barHeight);
        ctx.strokeStyle='#101b2c';ctx.lineWidth=uiScale;ctx.strokeRect(barX+.5*uiScale,barY+.5*uiScale,barWidth-uiScale,barHeight-uiScale);
        const hpRatio=clamp(enemy.hp/Math.max(1,enemy.maxHp),0,1);
        if(hpRatio>0){ctx.fillStyle=enemy.bossConfig?.healthBarColor||'#e75b5d';ctx.fillRect(barX+uiScale,barY+uiScale,(barWidth-2*uiScale)*hpRatio,barHeight-2*uiScale);}
        ctx.restore();
      }
    }
    // Ice Queen background is now drawn in the Boss layer stack so petals and
    // the core remain in front of it; player and live attack effects follow.
    for(const g of enemyGroundAttacks){
      const elapsed=now-g.createdAt,warning=elapsed<1600,impactDelay=120,active=elapsed>=1600+impactDelay&&elapsed<1600+impactDelay+g.duration;
      ctx.save();
      if(warning){
        // 地面預警改為單一水平紅線：不再使用圓形／橢圓形或虛線輪廓。
        // 線長輕微脈動，最後 300ms 快速閃爍；只作視覺提示，不改變傷害判定。
        const pulse=.5+.5*Math.sin(elapsed/145*Math.PI*2),halfLength=g.radius*(.82+.18*pulse);
        const fastBlink=elapsed>1300,blink=fastBlink?(Math.floor(elapsed/65)%2===0):true;
        ctx.globalAlpha=blink?.45+.5*pulse:0;ctx.strokeStyle='#ff2525';ctx.shadowColor='#ff1717';ctx.shadowBlur=14*WORLD_SCALE;
        ctx.lineWidth=(4+1.5*pulse)*WORLD_SCALE;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(g.x-halfLength,g.y);ctx.lineTo(g.x+halfLength,g.y);ctx.stroke();
      }else if(elapsed<1720){
        // 爆發前保留 120ms 地面震動空檔，先震動、後顯示攻擊圖片。
      }else if(active){
        const t=clamp((elapsed-1720)/180,0,1),radius=g.radius*(.3+.7*(1-Math.pow(1-t,3)));
        const fadeIn=clamp((elapsed-1720)/90,0,1),fadeOut=clamp((1720+g.duration-elapsed)/130,0,1);
        // 已按方案 A 隱藏紅橙色地面預警／範圍圈；保留冰晶攻擊圖片。
        const groundImage=asset(g.path);if(groundImage?.complete&&groundImage.naturalWidth){const imageScale=(.28+.72*t)*(.72+.28*fadeOut);ctx.globalAlpha=.9*fadeIn*fadeOut;const enlargedImageScale=imageScale*1.5;const imageW=radius*2*enlargedImageScale,imageH=radius*1.1*enlargedImageScale;
          // 以圖片最下方中央點作為固定錨點：由小放大時只向上及左右擴展，不向地面下方漂移。
          drawImageFit(groundImage,g.x-imageW/2+g.imageOffsetX,g.y-imageH+g.imageOffsetY,imageW,imageH,false,1);}
      }else{ /* 攻擊結束淡出時不繪製紅橙色地面圈。 */ }
      ctx.restore();
    }
    // 命中後投射物已移除，只留下爆散粒子及短促衝擊環。
    for(const q of enemyImpactParticles){const a=clamp(q.life/q.maxLife,0,1);ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=q.color;ctx.fillStyle=q.color;ctx.shadowColor=q.color;ctx.shadowBlur=10;
      if(q.ring){const progress=1-a;ctx.lineWidth=3*WORLD_SCALE;ctx.beginPath();ctx.arc(q.x,q.y,q.size*(.35+progress*2.2),0,Math.PI*2);ctx.stroke();}
      else{ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1,q.size*a),0,Math.PI*2);ctx.fill();}ctx.restore();}
    for(const projectile of enemyProjectiles){
      const orb=asset(projectile.path);ctx.save();ctx.translate(projectile.x,projectile.y);ctx.rotate(projectile.rotation||0);if(orb?.complete&&orb.naturalWidth)drawImageFit(orb,-projectile.size/2,-projectile.size/2,projectile.size,projectile.size,false,1);
      else{ctx.fillStyle='#63e8ff';ctx.shadowColor='#63e8ff';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(0,0,projectile.size*.35,0,Math.PI*2);ctx.fill();}ctx.restore();
    }
    drawCrystalBossEffects(performance.now());
    const finalFailureVisualBoss=enemies.find(e=>e.type==='chapter4_boss_1'&&e.crystalBoss&&['failure-sequence','failure-complete'].includes(e.crystalBoss.finalSequence));
    if(finalFailureVisualBoss){
      drawCrystalBossFinalFailureWorld(finalFailureVisualBoss,now);
      // Place the dark cinematic grade below the heroine so her transformation
      // glow and the hero_ice illustration remain clearly visible.
      drawCrystalBossFinalFailureOverlay(finalFailureVisualBoss,now);
    }

    const heroNow=performance.now();
    // 主線原版視覺：女神金焰脈動光暈；爆發時顯示 .ultimate-ring 同款三層圓形聖光環。
    if (ultimateBurstStartedAt && heroNow - ultimateBurstStartedAt < 760) {
      const progress = clamp((heroNow - ultimateBurstStartedAt) / 760, 0, 1);
      // 原版 CSS：直徑 min(64vw, 620px)，金色外圈、白色內圈、琥珀色虛線圈。
      const ringDiameter = Math.min(window.innerWidth * .64, 620) * (VIEW_W / Math.max(1, canvas.clientWidth));
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const visualRadius = ringDiameter * .5 * (.08 + .92 * eased);
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.shadowColor = '#ffb000'; ctx.shadowBlur = 26;
      ctx.fillStyle = 'rgba(255,207,61,.20)';
      ctx.beginPath(); ctx.arc(ultimateBurstX, ultimateBurstY, visualRadius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath(); ctx.arc(ultimateBurstX, ultimateBurstY, visualRadius * .76, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff7c2'; ctx.lineWidth = 3; ctx.shadowColor = '#fff1a0'; ctx.stroke();
      ctx.beginPath(); ctx.arc(ultimateBurstX, ultimateBurstY, visualRadius * .44, 0, Math.PI * 2);
      ctx.setLineDash([10, 7]); ctx.strokeStyle = '#ffb600'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }

    // 主線 floatText 同款金色文字：蓄力名稱、命中敵人時的「神聖爆發」。
    for (let i=floatingTexts.length-1;i>=0;i--) {
      const item=floatingTexts[i],elapsed=heroNow-item.createdAt;
      if(elapsed>=item.duration){floatingTexts.splice(i,1);continue;}
      const t=elapsed/item.duration,alpha=1-t,raise=t*26;
      ctx.save();ctx.globalAlpha=alpha;ctx.font='900 22px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='rgba(74,37,5,.95)';ctx.shadowColor='#ffcb35';ctx.shadowBlur=16;
      ctx.strokeText(item.text,item.x,item.y-raise);ctx.fillStyle='#fff0a5';ctx.fillText(item.text,item.x,item.y-raise);ctx.restore();
    }

    let sprite = asset(sprites.stand);
    // 受擊透明度必須作為 drawImageFit 的 alpha 參數傳入。
    // drawImageFit 會自行 save/restore Canvas 狀態；若只設定外層 globalAlpha，
    // 內層繪圖會被重設成 1，角色便看不到閃爍（V1.4.0 的問題）。
    let heroDrawAlpha=1;
    const heroIceProgress=finalFailureVisualBoss
      ? crystalBossFinalFailureIceProgress(finalFailureVisualBoss,heroNow)
      : 0;
    if(heroNow<hero.hitFlashUntil){
      // 兩個快速閃爍週期：亮／暗／亮／暗，每 80ms 切換一次。
      const flashPhase=Math.floor((heroNow-hero.hitFlashStartedAt)/80);
      heroDrawAlpha=flashPhase%2===1?.10:1;
    }else if(hero.invuln>0 && heroNow >= (hero.shieldBashInvulnUntil || 0)){
      // 一般受傷無敵仍保留半透明提示；盾擊／空中盾擊的無敵期間必須完整不透明。
      heroDrawAlpha=.72;
    }
    if(finalFailureVisualBoss)drawCrystalBossFinalFailureGlow(finalFailureVisualBoss,heroNow);
    // From 5.55s the original sprite fades away as the full hero_ice art appears.
    heroDrawAlpha*=1-heroIceProgress;
    const specialStandDrawn = hero.specialAnim > 0 ? drawSpecialStandEffect() : false;
    // hero_big_skill2 frames already include the goddess; do not draw hero_stand on top.
    if (specialStandDrawn) heroDrawAlpha = 0;
    if (ultimateActive || heroNow < ultimatePoseUntil) {
      const elapsed = Math.max(0, heroNow - ultimateStartedAt);
      // 主線 game.js 會在 1.16 秒收招後，保留最後一格直到施放後 1.5 秒；第四章保持相同停格時間。
      const frame = ultimateActive ? Math.min(7, Math.floor(elapsed / 130)) : 7;
      const frameImage = ultimateFrames[frame] || ultimateFrames[0];
      const frameScale = ultimateFrameScales[frame] || 1;
      const liftProgress = frame <= 4 ? frame / 4 : ((7 - frame) / 3);
      const drawH = hero.h * (158 / 146) * frameScale, drawW = drawH * 512 / 460;
      const drawX = hero.x + hero.w / 2 - drawW / 2;
      const drawY = hero.y + hero.h - drawH - Math.max(0, VIEW_H * .24 * liftProgress);
      const pulse = (Math.sin((elapsed / 180) * Math.PI * 2) + 1) / 2;
      ctx.save();
      if (ultimateActive) {
        ctx.shadowColor = ultimateBurstDone ? '#fff2a0' : '#ffd43b';
        ctx.shadowBlur = ultimateBurstDone ? 40 : 7 + pulse * 16;
        ctx.filter = ultimateBurstDone ? 'brightness(1.12) saturate(1.2)' : 'sepia(.35) saturate(1.45) brightness(1.12)';
      }
      drawImageFit(frameImage, drawX, drawY, drawW, drawH, false, heroDrawAlpha);
      ctx.restore();
    } else if (bossSkillCast && heroNow < bossSkillCast.endsAt) {
      const frameIndex=Math.min(bossSkillCast.frames.length-1,Math.floor((heroNow-bossSkillCast.startedAt)/bossSkillCast.frameDuration));
      const frameImage=bossSkillCast.frames[frameIndex];
      if(frameImage?.complete&&frameImage.naturalWidth&&frameImage.naturalHeight){
        const facingLeft=hero.face<0,centerX=hero.x+hero.w/2,bottomY=hero.y+hero.h;
        let drawW,drawH,drawX,drawY;
        // Read the same per-frame scale/aspect/anchor/offset values as the HTML game runtime.
        // spider skill's scale already includes its source-height/front-figure correction;
        // the other skills use the editor's 158px reference height against the 146px canvas hero.
        // Skill size is independent: only bossEditorSizeMultiplier × frameScale are applied;
        // Boss Editor / Enemy Visual Editor / Stage Editor multipliers are never read here.
        const frameScale=Math.min(5,Math.max(.2,Number(bossSkillCast.frameScales?.[frameIndex])||1));
        const bossEditorSizeMultiplier=Math.min(10,Math.max(.1,Number(bossSkillCast.bossEditorSizeMultiplier??1)||1));
        const frameAspect=Math.max(.1,Number(bossSkillCast.frameAspectRatios?.[frameIndex])||frameImage.naturalWidth/frameImage.naturalHeight);
        const sourceCenter=Math.min(1,Math.max(0,Number(bossSkillCast.frameCenters?.[frameIndex]??.5)));
        const offsetFactor=hero.h/146;
        const offsetX=Math.min(500,Math.max(-500,Number(bossSkillCast.frameOffsetsX?.[frameIndex]??0)))*offsetFactor;
        const offsetY=Math.min(500,Math.max(-500,Number(bossSkillCast.frameOffsetsY?.[frameIndex]??0)))*offsetFactor;
        const referenceHeight=hero.h*(158/146);
        drawH=referenceHeight*bossEditorSizeMultiplier*frameScale;
        drawW=drawH*frameAspect;
        const visibleCenter=facingLeft?1-sourceCenter:sourceCenter;
        drawX=centerX-drawW*visibleCenter+offsetX;
        drawY=bottomY-drawH-offsetY;
        ctx.save();ctx.globalAlpha=heroDrawAlpha;
        if(facingLeft){ctx.translate(drawX+drawW/2,0);ctx.scale(-1,1);ctx.drawImage(frameImage,-drawW/2,drawY,drawW,drawH);}
        else ctx.drawImage(frameImage,drawX,drawY,drawW,drawH);
        ctx.restore();
      }
    } else {
      // C 替身演出獨立繪製在角色背後，女神本體保持站立／移動原圖，不再用盾擊姿勢代替。
      if (hero.bashAnim > 0) sprite = asset(sprites.bash);
      else if (hero.attack > 0) sprite = asset(sprites.thrust);
      else if (!hero.ground) sprite = asset(sprites.jump);
      else if (Math.abs(hero.vx) > .5) sprite = asset((Math.floor(walkTime / 100) % 2) ? sprites.walk1 : sprites.walk2);
      if (hero.dash > 0) drawImageFit(sprite, hero.x - hero.face * 25, hero.y, hero.w, hero.h, hero.face < 0, .3*heroDrawAlpha);
      drawImageFit(sprite, hero.x, hero.y, hero.w, hero.h, hero.face < 0, heroDrawAlpha);
    }
    if (hero.specialEffect > 0) {
      const p = 1 - hero.specialEffect / 360, radius = 28 + p * 96;
      ctx.save(); ctx.globalAlpha = Math.max(0, .65 * (1 - p)); ctx.strokeStyle = '#ffe7a1'; ctx.lineWidth = 7 - p * 4; ctx.shadowColor = '#ffe7a1'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(hero.x + hero.w / 2, hero.y + hero.h / 2, radius, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if(finalFailureVisualBoss){
      drawCrystalBossFinalFailureIceHero(finalFailureVisualBoss,heroNow);
    }
    const finalBoss=enemies.find(e=>e.type==='chapter4_boss_1'&&e.hp>0&&e.crystalBoss?.finalMode);
    if(finalBoss){const darkElapsed=heroNow-finalBoss.crystalBoss.finalStartedAt;if(darkElapsed>=0&&darkElapsed<950){const alpha=.48*(1-clamp(darkElapsed/950,0,1));ctx.save();ctx.fillStyle=`rgba(2,7,20,${alpha})`;ctx.fillRect(cameraX,cameraY,VIEW_W,VIEW_H);ctx.restore();}}
    ctx.restore();
    $('hit').classList.toggle('show', hitTimer > 0 && combo > 0); if (hitTimer > 0 && combo > 0) $('hit').textContent = `${combo} HIT${combo > 1 ? '!' : ''}`;
    const alpha = transitionElapsed > 0 ? (transitionElapsed < 220 ? transitionElapsed / 220 : Math.max(0, 1 - (transitionElapsed - 220) / 220)) : 0;
    $('fadeOverlay').style.opacity = String(clamp(alpha, 0, 1));
  }
  function enemyOnSamePlatform(enemy) { return !!(enemy&&enemy.hp>0&&hero.ground&&hero.platformId&&hero.platformId===enemy.platformId); }
  function crystalBossCoreHitbox(enemy,now){
    const state=enemy?.crystalBoss;if(!state?.finalMode||state.finalSequence!=='core-window'||now>=state.coreExposedUntil)return null;
    const geometry=crystalBossCoreGeometry(enemy,now);
    // Use a generous 82% of the actual drawn Layer 7 square as the weakpoint.
    // This avoids the former 54%-geometry x 82% nested box, which was too small
    // and could be additionally blocked by the Queen's body overlap test.
    const hitSize=geometry.size*crystalBossCoreGrowthScale(state,now)*.82;
    return {x:geometry.centerX-hitSize/2,y:geometry.centerY-hitSize/2,w:hitSize,h:hitSize,cx:geometry.centerX,cy:geometry.centerY};
  }
  function rectIntersects(a,b){return !!(a&&b&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y);}
  function grantBossSkillReward(enemy){
    if(!enemy||!enemy.isBoss||enemy.type!=='chapter4_boss_1'||enemy.bossSkillRewarded||!window.BossSkillSystem)return;
    enemy.bossSkillRewarded=true;
    const result=window.BossSkillSystem.unlockBoss('chapter4_boss_1');
    if(result?.newlyUnlocked)addFloatingText(`${result.skill.name} 已解鎖！`,enemy.x,enemy.y-110*WORLD_SCALE,1900);
  }
  function completeCrystalBossWeakpointBreak(enemy,now){
    if(!enemy||enemy.hp<=0)return;
    const state=enemy.crystalBoss;if(!state||state.finalWon||!['core-window','core-break'].includes(state.finalSequence))return;
    state.finalWon=true;state.finalSequence='interrupted';state.backgroundPersistent=true;state.coreExposedUntil=0;
    enemy.hp=0;enemy.deathAt=now;enemy.hitUntil=now+150;enemy.hitPoseDuration=150;enemy.isWalking=false;enemy.pose='hit';
    grantBossSkillReward(enemy);
    crystalBossShots=[];crystalBossSpikes=[];crystalBossBeams=[];crystalBossWaves=[];
    playCrystalBossSfx('enemyDeath','audio/Boss fighting_sound_ggodnees_dead.ogg',.58);addFloatingText('必殺技已打斷！冰晶女王敗北！',enemy.x,enemy.y-88*WORLD_SCALE,1900);
    setStatus('冰晶女王必殺技被打斷，Boss 已擊敗！');updateHud();
  }
  function beginCrystalBossFinalFailure(enemy,now){
    const state=enemy?.crystalBoss;if(!state||state.finalSequence==='failure-sequence'||state.finalSequence==='failure-complete')return;
    state.finalSequence='failure-sequence';state.finalFailureStartedAt=now;
    state.finalFailureEndAt=now+CH4_CRYSTAL_BOSS_FINAL_FAILURE_MS;
    state.finalFailureHero={x:hero.x,y:hero.y,ground:!!hero.ground,platformId:hero.platformId||null,face:hero.face||1};
    state.coreExposedUntil=0;state.coreHitPulseUntil=0;state.coreHitPulseAt=0;state.attackSequence=null;state.hop=null;state.flight=null;
    enemy.isWalking=false;enemy.pose='attack';enemy.actionUntil=Number.MAX_SAFE_INTEGER;
    // Lock the heroine in place for the whole cinematic; only the camera and FX continue.
    hero.vx=0;hero.vy=0;hero.dash=0;hero.attack=0;hero.bashAnim=0;hero.specialAnim=0;hero.specialEffect=0;
    hero.inputLockUntil=Number.MAX_SAFE_INTEGER;hero.knockbackUntil=Number.MAX_SAFE_INTEGER;
    hero.invuln=Number.MAX_SAFE_INTEGER;jumpBuffer=0;coyote=0;keys.clear();
    crystalBossShots=[];crystalBossSpikes=[];crystalBossBeams=[];crystalBossWaves=[];
    addFloatingText('冰晶蓮花完全展開……',enemy.x,enemy.y-92*WORLD_SCALE,1500);
    playCrystalBossSfx('bossPhase5','audio/boss 2_final attack.ogg',.72);
    setStatus('最終審判：冰晶聚集，冰晶女王正在發動最終必殺技！');
  }
  function triggerCrystalBossFinalGameOver(enemy,now){
    if(gameOver)return;
    const state=enemy?.crystalBoss;if(state){state.finalSequence='failure-complete';state.finalFailureCompleteAt=now;}
    gameOver=true;hero.hp=0;hero.vx=0;hero.vy=0;hero.dash=0;hero.attack=0;hero.bashAnim=0;hero.specialAnim=0;hero.specialEffect=0;
    hero.ground=false;hero.platformId=null;hero.invuln=Number.MAX_SAFE_INTEGER;hero.inputLockUntil=Number.MAX_SAFE_INTEGER;keys.clear();stopUltimateChargeSound();ultimateActive=false;
    const panel=$('finalGameOver');if(panel)panel.hidden=false;
    setStatus('CHAPTER 4 · FINAL JUDGEMENT：冰晶女王完成最終必殺技，女神被冰封。');updateHud();
  }
  function damageCrystalBossCore(enemy,box,damage,label,now,kind){
    const state=enemy.crystalBoss,core=crystalBossCoreHitbox(enemy,now);
    if(!core||!rectIntersects(box,core)){setStatus('核心尚未被命中：請在暴露窗口攻擊發光核心！');return false;}
    const effective=Math.max(0,Number(damage)||0);if(effective<=0)return false;
    const previousGrowth=crystalBossCoreGrowthScale(state,now);
    const hitCount=Math.min(12,(Number(state.coreHitCount)||0)+1);
    state.coreHitCount=hitCount;state.coreWeakpointDamage=hitCount;
    state.coreGrowthFrom=previousGrowth;state.coreGrowthTo=1+2*(hitCount/12);
    state.coreGrowthStartedAt=now;state.coreGrowthDuration=240;
    state.coreHitPulseAt=now;state.coreHitPulseUntil=now+300;
    // Each successful core contact gets a dedicated, visible camera impact kick.
    state.coreCameraShakeStartedAt=now;state.coreCameraShakeUntil=now+270;state.coreCameraShakeStrength=11.5;
    applyChapter4EnemyHitFeedback(enemy,now,kind||'thrust');
    combo++;hitTimer=700;hero.mp=Math.min(100,hero.mp+5);
    if(hitCount>=12){
      // Keep the 3x Layer 7 visible briefly before the finale resolves.
      state.finalSequence='core-break';state.coreBreakPendingUntil=now+460;state.coreExposedUntil=now+460;
      setStatus('核心能量達到極限，最終形態崩潰！');
    }else setStatus(`${label}命中核心！核心正在增大。`);
    updateHud();return true;
  }
  function damageEnemy(box,label,damage=1,kind=null,comboFinisher=false){
    let hit=false;
    const attackKind=kind||(String(label).includes('盾擊')?'bash':String(label).includes('特殊')?'special':'thrust');
    for(const enemy of enemies){if(enemy.hp<=0)continue;
      const left=enemy.x-enemy.w/2,top=enemy.y;
      const overlap=box.x<left+enemy.w&&box.x+box.w>left&&box.y<top+enemy.h&&box.y+box.h>top;
      const now=performance.now();
      if(enemy.type==='chapter4_boss_1'&&enemy.crystalBoss?.finalMode){
        // During the 10% finale, evaluate the exposed core directly first.
        // Its visible weakpoint can extend beyond the Queen's body rectangle.
        if(damageCrystalBossCore(enemy,box,damage,label,now,attackKind))hit=true;
        continue;
      }
      if(!overlap)continue;
      const actualDamage=(enemy.type==='chapter4_boss_1'&&enemy.crystalBoss?.coreExposedUntil>now)?damage*1.5:damage;
      const comboAdjustedDamage=comboFinisher&&!enemy.isBoss?actualDamage*1.25:actualDamage;
      const nextHp=Math.max(0,enemy.hp-comboAdjustedDamage);
      // Preserve the 10% gate: even a large final pre-awakening hit cannot skip
      // the five ordered threshold演出 or kill the Queen before phase 5 starts.
      enemy.hp=enemy.type==='chapter4_boss_1'?Math.max(enemy.maxHp*.10,nextHp):nextHp;
      applyChapter4EnemyHitFeedback(enemy,now,attackKind);
      hit=true;
      if(enemy.hp<=0){
        enemy.deathAt=now;enemy.hitUntil=now+150;enemy.hitPoseDuration=150;enemy.isWalking=false;enemy.pose='hit';
        grantBossSkillReward(enemy);
        if(enemy.type==='chapter4_boss_1'){crystalBossShots=[];crystalBossSpikes=[];crystalBossBeams=[];crystalBossWaves=[];}
        playOptionalSfx('enemyDeath',.48);
      }else playOptionalSfx('enemyHit',.28);
      combo++;hitTimer=600;hero.mp=Math.min(100,hero.mp+5);
      setStatus(enemy.hp<=0?`${enemy.label} 已被擊敗`:`${label}命中 ${enemy.label}！HP ${enemy.hp.toFixed(1)}/${enemy.maxHp}`);
    }
    if(hit)updateHud();return hit;
  }
  function sideHitbox(reach = 118, height = 82) { return { x: hero.face > 0 ? hero.x + hero.w - 8 : hero.x - reach + 8, y: hero.y + (hero.h - height) / 2, w: reach, h: height }; }
  // X 盾擊與 Z 槍刺一樣，只能命中角色面向的一側；空中盾擊亦沿用當前 face。
  function shieldBashHitbox(reach = 145, height = 94) {
    const geometry = window.PrinceCombatHitboxes;
    if (geometry?.makeDirectionalBashHitbox) return geometry.makeDirectionalBashHitbox(hero, hero.face, reach, height);
    return { x: hero.face > 0 ? hero.x + hero.w - 8 : hero.x - reach + 8,
      y: hero.y + (hero.h - height) / 2, w: reach, h: height };
  }
  function takeEnemyDamage(damage,source='敵人攻擊',attackerX=null){
    if(gameOver)return false;
    const now=performance.now();
    if(hero.invuln>0)return false;
    if(hero.bashAnim>0){setStatus('盾牌成功防禦！');return true;}
    hero.hp=Math.max(0,hero.hp-damage);
    playOptionalSfx('enemyAttack',.36);
    hero.invuln=900;
    hero.hitFlashStartedAt=now;
    hero.hitFlashUntil=now+320;       // 兩個快速閃爍週期（每 80ms 切換一次）。
    hero.inputLockUntil=now+620;      // 擊退及硬直期間不能移動或施放技能。
    hero.knockbackUntil=now+420;
    const heroCenter=hero.x+hero.w/2;
    const sourceX=Number(attackerX);
    const knockDirection=Number.isFinite(sourceX)&&sourceX!==heroCenter
      ? (heroCenter>sourceX?1:-1)
      : -hero.face;
    // 先清除舊輸入／衝刺，避免玩家的按鍵抵消擊退。
    keys.clear(); jumpBuffer=0; hero.dash=0; hero.airDashUsed=false; hero.airDashHitDone=false;
    hero.attack=0; hero.specialAnim=0; hero.specialEffect=0; hero.specialHitDone=true;
    hero.face=knockDirection;
    hero.vx=knockDirection*8.8;
    hero.vy=-7.4;
    hero.ground=false; hero.platformId=null;
    coyote=0;
    if(hero.hp<=0){
      const spawn=activeCheckpoint||stage?.playerStart;
      hero.hp=100;hero.vx=0;hero.vy=0;hero.dash=0;hero.airDashUsed=false;hero.airDashHitDone=false;hero.attack=0;hero.specialAnim=0;
      if(spawn){hero.x=clamp(Number(spawn.x)*WORLD_SCALE-hero.w/2,0,Math.max(0,worldW-hero.w));hero.y=Number(spawn.y)*WORLD_SCALE-hero.h;hero.face=spawn.facing==='left'?-1:1;}
      hero.invuln=1600;hero.inputLockUntil=now+350;hero.knockbackUntil=now+350;
      setStatus(`角色倒下，已返回 ${activeCheckpoint?.id||'Stage 開始點'}。HP 已恢復。`);
    }else setStatus(`${source}！受到攻擊並被擊退，暫時無法操作。HP ${hero.hp}`);
    updateHud();
    return true;
  }
  function jump() { if (!gameOver && !paused && !ultimateActive && transitionElapsed <= 0 && performance.now()>=hero.inputLockUntil && performance.now()>=hero.attackMoveLockUntil) { unlockAudio(); jumpBuffer = 130; } }
  // Chapter 1–3 use one shared attack timer, so thrust and shield bash
  // cannot be alternated to bypass the recovery interval. They also release
  // held movement inputs and briefly lock movement during the attack pose.
  function beginHeroAttackRecovery(now, durationMs) {
    hero.attackMoveLockUntil = Math.max(Number(hero.attackMoveLockUntil) || 0, now + durationMs);
    hero.vx = 0;
    jumpBuffer = 0;
    keys.delete('ArrowLeft'); keys.delete('ArrowRight'); keys.delete('KeyA'); keys.delete('KeyD');
  }
  const HERO_COMBO_WINDOW_MS=950;
  function previewHeroCombo(kind,now){
    if(kind!=='thrust'&&kind!=='bash')return {track:false,finisher:false};
    const active=now-heroComboLastAt<=HERO_COMBO_WINDOW_MS;
    const previousStep=active?heroComboStep:0,previousMask=active?heroComboMask:0;
    const bit=kind==='thrust'?1:2,mask=previousMask|bit;
    const finisher=previousStep>=2&&mask===3;
    return {track:true,step:previousStep>=2?1:previousStep+1,mask:previousStep>=2?bit:mask,finisher};
  }
  function commitHeroCombo(plan,now){if(!plan?.track)return;heroComboStep=plan.step;heroComboMask=plan.mask;heroComboLastAt=now;}
  function showHeroComboFinisher(plan,now){if(plan?.finisher)addFloatingText('連招終結！',hero.x+hero.w/2,hero.y-28*WORLD_SCALE,900);}
  // Resolve the direction from currently-held input before attack recovery clears
  // the keys. This makes a simultaneous Left/Right + X/Z press face and hit that side.
  function captureHeroAttackFacing() {
    const left=keys.has('ArrowLeft')||keys.has('KeyA');
    const right=keys.has('ArrowRight')||keys.has('KeyD');
    const resolve=window.PrinceCombatHitboxes?.resolveFacing;
    hero.face=resolve?resolve(hero.face,left,right):(left!==right?(left?-1:1):(hero.face<0?-1:1));
    return hero.face;
  }
  function thrustAttack() {
    if (gameOver || paused || ultimateActive || transitionElapsed > 0 || performance.now()<hero.inputLockUntil || attackCooldown > 0 || hero.dash > 0) return;
    captureHeroAttackFacing();
    const now = performance.now(),comboPlan=previewHeroCombo('thrust',now);
    unlockAudio(); playAudio(sfx.thrust); hero.attack = 190; attackCooldown = 260;
    beginHeroAttackRecovery(now, 190);
    const hit = damageEnemy(sideHitbox(118, 82), '左右槍刺',1,'thrust',comboPlan.finisher);
    if(hit){commitHeroCombo(comboPlan,now);showHeroComboFinisher(comboPlan,now);}else setStatus('左右槍刺');
  }
  function startAirShieldDash(comboPlan=null) {
    if (gameOver || paused || ultimateActive || performance.now()<hero.inputLockUntil || attackCooldown > 0 || hero.dashCooldown > 0 || hero.dash > 0 || hero.airDashUsed) return;
    const now = performance.now();
    attackCooldown = 430;
    hero.airDashComboPlan=comboPlan||null;
    hero.dash = 175; hero.vx = hero.face * 13; hero.vy = 0; hero.invuln = Math.max(hero.invuln, 320); hero.shieldBashInvulnUntil = now + 320; hero.dashCooldown = 650; hero.airDashUsed = true; hero.airDashHitDone = false; hero.bashAnim = 235;
    setStatus('空中盾擊 Dash');
  }
  function shieldBash() {
    if (gameOver || paused || ultimateActive || transitionElapsed > 0 || performance.now()<hero.inputLockUntil || attackCooldown > 0 || hero.dash > 0) return;
    captureHeroAttackFacing();
    const now=performance.now(),comboPlan=previewHeroCombo('bash',now);
    unlockAudio(); playAudio(sfx.bash);
    if (!hero.ground) { startAirShieldDash(comboPlan); return; }
    hero.bashAnim = 230; hero.invuln = Math.max(hero.invuln, 520); hero.shieldBashInvulnUntil = now + 520; attackCooldown = 430;
    beginHeroAttackRecovery(now, 520);
    const hit = damageEnemy(shieldBashHitbox(145, 94), '盾擊',1,'bash',comboPlan.finisher);
    if(hit){commitHeroCombo(comboPlan,now);showHeroComboFinisher(comboPlan,now);}else setStatus('盾牌猛擊');
  }
  // C：替身・女神顯現。以 skin/1.webp 登場，接續 2–7.webp 的七段連續演出。
  // 舊版 C 替身技能函式保留於測試相容層；正式入口的 C 已改為 Boss 專屬技能。
  function specialAttack() {
    if (gameOver || paused || ultimateActive || transitionElapsed > 0 || performance.now() < hero.inputLockUntil || specialCooldown > 0 || hero.dash > 0 || hero.specialAnim > 0) return;
    unlockAudio();
    if (hero.mp < 30) { setStatus('能量不足'); return; }
    const now = performance.now();
    hero.mp -= 30;
    specialCooldown = 1200;
    hero.specialAnim = SPECIAL_STAND_DURATION_MS;
    // C 技能女神替身召喚音效：只在成功施放時播放一次，不循環、不疊播。
    playCrystalBossSfx('goddessStandCharge', 'audio/holy_flame_charge.ogg', .38);
    hero.specialEffect = 0;
    hero.specialHitDone = false;
    hero.specialFacing = hero.face < 0 ? -1 : 1;
    hero.vx = 0;
    keys.clear();
    jumpBuffer = 0;
    hero.inputLockUntil = Math.max(hero.inputLockUntil, now + 360);
    setStatus('替身・女神顯現');
    updateHud();
  }

  // C：裝備中的 Boss 專屬技能；各技能獨立冷卻，不消耗 MP。
  function activateBossSkill(){
    if(gameOver||paused||ultimateActive||transitionElapsed>0||performance.now()<hero.inputLockUntil||attackCooldown>0||hero.dash>0||hero.specialAnim>0)return;
    const skill=window.BossSkillSystem?.consumeEquippedSkill?.();
    if(!skill){setStatus('請先到技能收藏裝備 Boss 專屬技能。');return;}
    const now=performance.now();
    const range=VIEW_W*(skill.rangeRatio||.34);
    if(skill.animationFrames){
      const frameDuration=Math.min(2000,Math.max(20,Number(skill.frameDurationMs)||120));
      bossSkillCast={
        startedAt:now, frameDuration:120,
        frames:Array.from({length:skill.animationFrames},(_,i)=>asset(`${skill.assetFolder}/${i+1}.webp`)),
        layout:'unified-834x662',
        bossEditorSizeMultiplier:Math.min(10,Math.max(.1,Number(skill.bossEditorSizeMultiplier??1)||1)),
        frameScales:Array.isArray(skill.frameScales)?skill.frameScales:[],
        frameAspectRatios:Array.isArray(skill.frameAspectRatios)?skill.frameAspectRatios:[],
        frameCenters:Array.isArray(skill.frameCenters)?skill.frameCenters:[],
        frameOffsetsX:Array.isArray(skill.frameOffsetsX)?skill.frameOffsetsX:[],
        frameOffsetsY:Array.isArray(skill.frameOffsetsY)?skill.frameOffsetsY:[],
        endsAt:now+skill.animationFrames*frameDuration
      };
      bossSkillCast.frameDuration=frameDuration;
    }else bossSkillCast=null;
    // Keep the vertical burst aligned to the visible camera: the Ice Queen's weakpoint can be far above the heroine on another platform.
    const box={x:hero.x+hero.w/2-range/2,y:Math.max(0,cameraY-30*WORLD_SCALE),w:range,h:VIEW_H+60*WORLD_SCALE};
    window.BossSkillSystem.playCastEffect(skill.id,$('viewport'));
    addFloatingText(`${skill.name}！`,hero.x+hero.w/2,hero.y-32*WORLD_SCALE,1100);
    const hit=damageEnemy(box,skill.name,skill.damage,'special');
    setStatus(hit?`${skill.name}！命中敵人`:`${skill.name}！`);
    updateHud();
  }

  // 女神降臨・神聖槍爆：依 js/game.js + js/game-tuning.js 原始設定移植。
  // 舊版絕招演出函式保留作相容程式，正式操作不再綁定 Q。
  function ultimateAttack() {
    if (gameOver || paused || transitionElapsed > 0 || performance.now() < hero.inputLockUntil || hero.dash > 0 || ultimateActive) return;
    const now = performance.now();
    if (now < ultimateCooldownUntil) {
      setStatus(`絕招冷卻中 ${Math.ceil((ultimateCooldownUntil - now) / 1000)}s`);
      return;
    }
    unlockAudio();
    keys.clear(); jumpBuffer = 0;
    hero.vx = 0; hero.attack = 0; hero.bashAnim = 0; hero.specialAnim = 0; hero.specialEffect = 0; hero.specialHitDone = true; hero.dash = 0;
    ultimateActive = true; ultimateStartedAt = now; ultimateCooldownUntil = now + ULTIMATE_COOLDOWN_MS; ultimatePoseUntil = now + 1500;
    ultimateBurstDone = false; ultimateBurstStartedAt = 0;
    playUltimateAudio(ultimateChargeAudio);
    addFloatingText('女神降臨・神聖槍爆', hero.x + hero.w / 2, hero.y - 28, 950);
    setStatus('女神降臨・神聖槍爆');
  }

  // 與主線相同：只檢查玩家左右 32% 視窗範圍，不額外增加上下橢圓判定。
  function applyUltimateBurst(now) {
    ultimateBurstDone = true; ultimateBurstStartedAt = now;
    ultimateBurstX = hero.x; ultimateBurstY = hero.y + hero.h;
    stopUltimateChargeSound(); playUltimateAudio(ultimateBlastAudio);
    let hits = 0;
    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      const enemyLeft = enemy.x - enemy.w / 2;
      if (Math.abs(enemyLeft - hero.x) > VIEW_W * .32) continue;

      if(enemy.type==='chapter4_boss_1'&&enemy.crystalBoss?.finalMode){
        const core=crystalBossCoreHitbox(enemy,now);
        const blastX=hero.x+hero.w/2,blastY=hero.y+hero.h;
        const blastRadius=Math.min(620,window.innerWidth*.64)*VIEW_W/Math.max(1,canvas.clientWidth)*.5;
        if(!core||Math.hypot(core.cx-blastX,core.cy-blastY)>blastRadius+Math.max(core.w,core.h)*.5)continue;
        const box={x:core.cx-core.w/2,y:core.cy-core.h/2,w:core.w,h:core.h};
        if(damageCrystalBossCore(enemy,box,7.5,'女神降臨・神聖槍爆',now,'ultimate'))hits++;
        continue;
      }
      // 與第一至第三章 game-tuning.js 相同：普通敵人 5、盾牌兵 2.5。
      const damage = enemy.type === 'shield' ? 2.5 : (enemy.type === 'chapter4_boss_1' && enemy.crystalBoss?.coreExposedUntil > now ? 7.5 : 5);
      const nextHp=Math.max(0,enemy.hp-damage);
      enemy.hp=enemy.type==='chapter4_boss_1'?Math.max(enemy.maxHp*.10,nextHp):nextHp;
      applyChapter4EnemyHitFeedback(enemy, now, 'ultimate');
      if(enemy.hp<=0){
        enemy.deathAt=now;enemy.hitUntil=now+150;enemy.hitPoseDuration=150;enemy.isWalking=false;enemy.pose='hit';
        if(enemy.type==='chapter4_boss_1'){crystalBossShots=[];crystalBossSpikes=[];crystalBossBeams=[];crystalBossWaves=[];}
        playOptionalSfx('enemyDeath',.48);
      }else{enemy.pose='hit';playOptionalSfx('enemyHit',.28);}
      combo++; hitTimer = 700; hero.mp = Math.min(100, hero.mp + 5); hits++;
      addFloatingText('神聖爆發！', enemy.x, enemy.y - 26, 950);
    }
    setStatus(hits ? `神聖槍爆！命中 ${hits} 個敵人` : '神聖槍爆！');
    updateHud();
  }

  function updateUltimate(now) {
    if (!ultimateActive) return;
    const elapsed = now - ultimateStartedAt;
    if (!ultimateBurstDone && elapsed >= ULTIMATE_CHARGE_MS) applyUltimateBurst(now);
    if (elapsed >= ULTIMATE_CHARGE_MS + ULTIMATE_RELEASE_MS) {
      ultimateActive = false;
      ultimateBurstDone = false;
      setStatus('神聖槍爆完成');
    }
  }
  function spawnEnemyOrb(enemy,now){
    const path=enemy.projectilePath||(ENEMY_TYPES[enemy.type]||ENEMY_TYPES.chapter4_enemy_1).projectile;
    const startX=enemy.x+(hero.x+hero.w/2>=enemy.x?1:-1)*enemy.w*.28;
    const startY=enemy.y+enemy.h*.42,targetX=hero.x+hero.w/2,targetY=hero.y+hero.h*.5;
    const distance=Math.hypot(targetX-startX,targetY-startY),duration=clamp(distance/.17,1500,3000);
    const visual=window.ENEMY_VISUAL_CONFIG?.entries?.[enemy.type]||{};const baseSize=Math.max(38,Math.min(62,worldW*.033));playOptionalSfx('enemyProjectile',.34);enemyProjectiles.push({path,x:startX,y:startY,startX,startY,targetX,targetY,sourceX:enemy.x,sourceLabel:enemy.label||enemy.type||'敵人',createdAt:now,duration,size:baseSize*clamp(Number(visual.projectileScale)||1,.25,3),rangeScale:clamp(Number(visual.projectileRange)||1,.25,3),rotationSpeed:(Number(visual.projectileRotation)||0)*Math.PI/180,rotation:0,damage:Math.max(1,Number(enemy.ai.damage)||1),arcHeight:clamp(worldH*.34,145*WORLD_SCALE,235*WORLD_SCALE)});
  }
  function patrolTargets(enemy,pose){
    const segment=getStandSegment((stage.platforms||[]).find(p=>p.id===enemy.platformId),pose);const minX=Math.min(segment[0].x,segment[1].x),maxX=Math.max(segment[0].x,segment[1].x);
    const points=(enemy.patrol.points||[]).map(pt=>pose.x1+(pose.x2-pose.x1)*clamp(pt.u,0,1));
    if(points.length>=2)return points.map(x=>clamp(x,minX+enemy.w*.35,maxX-enemy.w*.35));
    const range=Math.min(95*WORLD_SCALE,Math.max(25*WORLD_SCALE,(maxX-minX)*.22));
    return [clamp(enemy.initialX-range,minX+enemy.w*.35,maxX-enemy.w*.35),clamp(enemy.initialX+range,minX+enemy.w*.35,maxX-enemy.w*.35)];
  }
  function heroOnFixedPlatform(){
    // 腳下攻擊可在任何固定平台觸發，包括懸空固定平台；移動平台及空中不觸發。
    if(!hero.ground||!hero.platformId)return false;
    const platform=(stage?.platforms||[]).find(p=>p.id===hero.platformId);
    if(!platform||platform.kind==='moving')return false;
    const pose=platformPoses.get(platform.id)||platformPose(platform,motionTime);
    const segment=getStandSegment(platform,pose);
    // 保留舊規則：樓梯／斜坡表面不觸發，只接受近乎水平的固定站立面。
    const dx=Math.abs(segment[1].x-segment[0].x),dy=Math.abs(segment[1].y-segment[0].y);
    if(dx<1||dy>Math.max(4*WORLD_SCALE,dx*.015))return false;
    return true;
  }
  function spawnGroundAttack(enemy,now){
    // 玩家站在任何水平固定平台（包括懸空固定平台）才會開始預警。
    if(!heroOnFixedPlatform())return;
    const visual=window.ENEMY_VISUAL_CONFIG?.entries?.[enemy.type]||{};
    const radius=Math.max(hero.w*.95,worldW*.055)*clamp(Number(visual.groundScale)||1,.25,3);
    playOptionalSfx('enemyAttack',.34);
    enemyGroundAttacks.push({path:(ENEMY_TYPES[enemy.type]||ENEMY_TYPES.chapter4_enemy_1).projectile,x:hero.x+hero.w/2,y:hero.y+hero.h-5,radius,createdAt:now,duration:clamp(Number(visual.groundDuration)||850,250,3000),imageOffsetX:clamp(Number(visual.groundOffsetX)||0,-200,200)*WORLD_SCALE,imageOffsetY:clamp(Number(visual.groundOffsetY)||0,-200,200)*WORLD_SCALE,damage:Math.max(1,Number(enemy.ai.damage)||1),sourceX:enemy.x,sourceLabel:enemy.label||enemy.type,groundPlatformId:hero.platformId,hit:false});
    return true;
  }
  function updateGroundAttacks(now){
    for(let i=enemyGroundAttacks.length-1;i>=0;i--){
      const g=enemyGroundAttacks[i],elapsed=now-g.createdAt;
      if(elapsed>=1940+g.duration){enemyGroundAttacks.splice(i,1);continue;}
      // 觸發時已鎖定首次記錄的位置；玩家移動／跳離平台不會取消這次攻擊。
      // 判定只使用鎖定座標，圖片 X/Y 偏移不會改變攻擊範圍。
      if(elapsed>=1720&&elapsed<1720+g.duration&&!g.hit){
        const hx=hero.x+hero.w/2,hy=hero.y+hero.h-5;
        if(Math.abs(hx-g.x)<g.radius*.9&&Math.abs(hy-g.y)<Math.max(28*WORLD_SCALE,hero.h*.3)){takeEnemyDamage(g.damage,`${g.sourceLabel} 腳下攻擊`,g.sourceX);g.hit=true;}
      }
    }
  }
  function spawnEnemyImpactBurst(x,y){
    const count=12;
    for(let i=0;i<count;i++){const angle=Math.PI*2*i/count+(Math.random()-.5)*.34,speed=(2.2+Math.random()*4.6)*WORLD_SCALE;
      enemyImpactParticles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-1.2*WORLD_SCALE,life:260+Math.random()*180,maxLife:440,size:(3+Math.random()*5)*WORLD_SCALE,color:i%3===0?'#fff4b0':(i%3===1?'#69eaff':'#b7f7ff')});}
    enemyImpactParticles.push({x,y,vx:0,vy:0,life:190,maxLife:190,size:10*WORLD_SCALE,ring:true,color:'#e8fbff'});
  }
  function updateEnemyImpactParticles(dt){
    for(let i=enemyImpactParticles.length-1;i>=0;i--){const q=enemyImpactParticles[i];q.life-=dt;if(q.life<=0){enemyImpactParticles.splice(i,1);continue;}if(!q.ring){q.x+=q.vx*dt/16.67;q.y+=q.vy*dt/16.67;q.vy+=.12*WORLD_SCALE*dt/16.67;q.vx*=.985;q.size*=.994;}}
  }
  function updateEnemyProjectiles(dt,now){
    for(let i=enemyProjectiles.length-1;i>=0;i--){const p=enemyProjectiles[i],t=clamp((now-p.createdAt)/p.duration,0,1);p.x=p.startX+(p.targetX-p.startX)*t;p.y=p.startY+(p.targetY-p.startY)*t-4*p.arcHeight*t*(1-t);p.rotation=(p.rotationSpeed||0)*(now-p.createdAt)/1000;
      const r=p.size*.34*(p.rangeScale||1),hx=hero.x+hero.w/2,hy=hero.y+hero.h/2;
      if(Math.abs(p.x-hx)<hero.w*.45+r&&Math.abs(p.y-hy)<hero.h*.45+r){const ix=p.x,iy=p.y;enemyProjectiles.splice(i,1);spawnEnemyImpactBurst(ix,iy);takeEnemyDamage(p.damage,`${p.sourceLabel||'敵人'} 能量球`,p.sourceX);continue;}
      if(t>=1){const ix=p.x,iy=p.y;enemyProjectiles.splice(i,1);spawnEnemyImpactBurst(ix,iy);}
    }
    updateEnemyImpactParticles(dt);
  }
  function updateEnemy(dt,scale){
    const now=performance.now();
    for(const [platformId,until] of enemySquadAttackLockByPlatform){if(now>=until)enemySquadAttackLockByPlatform.delete(platformId);}
    // Match Chapter 3's corpse cleanup: fade starts at 1650ms, remove at 2450ms.
    for(let i=enemies.length-1;i>=0;i--){
      const e=enemies[i];
      if(e.hp<=0){defeatedStageEnemyIds.add(e.id);defeatedStageEnemyTypes.add(e.type);}
      if(e.hp<=0&&e.deathAt!==null&&e.deathAt!==undefined&&now-e.deathAt>=(e.deathDurationMs||2450))enemies.splice(i,1);
    }
    for(const enemy of enemies){if(enemy.hp<=0)continue;
      if(now>=(enemy.hitUntil||0))updateBossPhase(enemy,now);
      if(enemy.type==='chapter4_boss_1'){updateCrystalBoss(enemy,dt,now);keepChapter4HeroAndBossApart(enemy);continue;}
      const platform=(stage.platforms||[]).find(p=>p.id===enemy.platformId);if(!platform)continue;
      const oldPose=enemy.lastPose||platformPoses.get(platform.id)||platformPose(platform,motionTime),pose=platformPoses.get(platform.id)||platformPose(platform,motionTime);
      if(enemy.lastPose){enemy.x+=pose.x1-enemy.lastPose.x1;}enemy.lastPose={x1:pose.x1,y:pose.y};
      const bounds=enemyPlatformBounds(enemy,pose),minX=bounds.min,maxX=bounds.max;
      enemy.x=clamp(enemy.x,minX,maxX);enemy.y=enemySurfaceAt(enemy,pose)-enemy.h;
      const targets=patrolTargets(enemy,pose),leftBound=Math.min(...targets),rightBound=Math.max(...targets);
      keepChapter4HeroAndEnemyApart(enemy,minX,maxX);
      // Chapter 1–3 ordinary enemies pause pursuit/attacks for 260ms on every
      // second hit in a short combo. Still update their feet on moving platforms.
      if(now<(enemy.hitStunUntil||0)){
        enemy.isWalking=false;
        enemy.y=enemySurfaceAt(enemy,pose)-enemy.h;
        enemy.flash=Math.max(0,enemy.flash-dt);
        continue;
      }
      if(now<(enemy.introUntil||0)){enemy.isWalking=false;enemy.pose=enemy.bossConfig?.introAction||'intro';enemy.y=enemySurfaceAt(enemy,pose)-enemy.h;continue;}
      const heroX=hero.x+hero.w/2,enemyCenter=enemy.x,dx=heroX-enemyCenter,absDx=Math.abs(dx),samePlatform=enemyOnSamePlatform(enemy);
      const verticalNear=Math.abs((hero.y+hero.h/2)-(enemy.y+enemy.h/2))<Math.max(400*WORLD_SCALE,enemy.h*4);
      const aiType=enemy.ai.aiType||'legacy-runtime';
      const ambushRange=aiType==='ambush'?enemy.ai.alertRange*.42:enemy.ai.alertRange;
      const effectiveAlertRange=aiType==='ambush'&&enemy.ambushTriggered?enemy.ai.alertRange:ambushRange;const alerted=aiType==='guard'?absDx<=enemy.ai.alertRange&&verticalNear:(absDx<=effectiveAlertRange&&verticalNear);
      if(aiType==='ambush'&&alerted)enemy.ambushTriggered=true;
      enemy.isWalking=false;
      if(alerted){
        enemy.facing=dx<0?'left':'right';
        const profile=window.ENEMY_VISUAL_CONFIG?.entries?.[enemy.type]||{};const defaultMode=aiType==='ground'?1:aiType==='ranged'?2:(aiType==='boss'?Number(enemy.phaseConfig?.attackMode||enemy.bossConfig?.attackMode||3):(({chapter4_enemy_1:2,chapter4_enemy_5:2,chapter4_enemy_6:1,chapter4_enemy_7:2,chapter4_enemy_8:2})[enemy.type]||3));const profileMode=[1,2,3].includes(Number(enemy.ai.attackMode))?Number(enemy.ai.attackMode):([1,2,3].includes(Number(profile.attackMode))?Number(profile.attackMode):defaultMode);const meleeApproach=Math.max(100*WORLD_SCALE,worldW*.065);const meleeKeepOut=chapter4EnemyKeepOutGap(enemy);const engageDistance=profileMode===1?meleeApproach:profileMode===3?meleeKeepOut:Math.max(118*WORLD_SCALE,Math.min(230*WORLD_SCALE,enemy.ai.attackRange));
        const guard=aiType==='guard';const ranged=aiType==='ranged'||profileMode===2;const keepDistance=Math.max(40*WORLD_SCALE,enemy.ai.keepDistance||enemy.ai.attackRange*.8);
        if(samePlatform&&!guard&&(absDx>engageDistance||(ranged&&absDx<keepDistance))){
          let step=Math.min(Math.max(0,absDx-engageDistance),enemy.ai.movementSpeed*dt/1000);
          if(ranged&&absDx<keepDistance)step=-Math.min(keepDistance-absDx,enemy.ai.movementSpeed*dt/1000);
          enemy.x=clamp(enemy.x+Math.sign(dx)*step,Math.max(minX,leftBound),Math.min(maxX,rightBound));enemy.isWalking=Math.abs(step)>.2;
        }
        if((absDx<=engageDistance||!samePlatform)&&(!guard||absDx<=enemy.ai.attackRange)){
          const squadLockUntil=enemySquadAttackLockByPlatform.get(enemy.platformId)||0;
          const squadTurnAvailable=enemy.isBoss||now>=squadLockUntil;
          if(squadTurnAvailable&&now-enemy.lastAttack>=enemy.ai.attackCooldownMs&&(profileMode!==1||!enemy.groundCycleNormalNext||now>=(enemy.groundAttackLockUntil||0))){
            if(!enemy.isBoss)enemySquadAttackLockByPlatform.set(enemy.platformId,now+560);
            enemy.lastAttack=now;enemy.actionUntil=now+enemy.ai.attackPoseMs;enemy.pose='attack';
            const visual=window.ENEMY_VISUAL_CONFIG?.entries?.[enemy.type]||{};const mode=profileMode;
            const meleeRange=Math.max(100*WORLD_SCALE,worldW*.065);
            if(mode===1){
              // Enemy 6：每輪先腳下攻擊，整段預警／爆發／淡出完成後才接普通近距離攻擊。
              if(!enemy.groundCycleNormalNext){
                if(spawnGroundAttack(enemy,now)){
                  enemy.groundCycleNormalNext=true;
                  const visual=window.ENEMY_VISUAL_CONFIG?.entries?.[enemy.type]||{};
                  enemy.groundAttackLockUntil=now+1940+clamp(Number(visual.groundDuration)||850,250,3000);
                }else if(samePlatform&&absDx<=meleeRange&&hero.ground){
                  // 玩家不在固定平台（例如空中／移動平台）時，跳過腳下攻擊，保留普通攻擊。
                  takeEnemyDamage(enemy.ai.damage,`${enemy.type} 普通攻擊`,enemy.x);
                }
              }else if(now>=(enemy.groundAttackLockUntil||0)){
                if(samePlatform&&absDx<=meleeRange&&hero.ground)takeEnemyDamage(enemy.ai.damage,`${enemy.type} 普通攻擊`,enemy.x);
                enemy.groundCycleNormalNext=false;
              }
            }else if(samePlatform&&absDx<=meleeRange){if(hero.ground)takeEnemyDamage(enemy.ai.damage,`${enemy.type} 近距離攻擊`,enemy.x);}
            else if(mode===2)spawnEnemyOrb(enemy,now);
          }
        }
      }else{
        if(targets.length>=2){
          enemy.routeIndex=clamp(enemy.routeIndex||0,0,targets.length-1);
          const target=targets[enemy.routeIndex],delta=target-enemy.x;
          if(Math.abs(delta)<Math.max(4,enemy.w*.035)){
            enemy.routePause=(enemy.routePause||0)-dt;
            if(enemy.routePause<=0){
              if(enemy.patrol.mode==='loop')enemy.routeIndex=(enemy.routeIndex+1)%targets.length;
              else{let next=enemy.routeIndex+(enemy.routeDir||1);if(next>=targets.length||next<0){enemy.routeDir=-(enemy.routeDir||1);next=enemy.routeIndex+enemy.routeDir;}enemy.routeIndex=clamp(next,0,targets.length-1);}
              enemy.routePause=enemy.patrol.pauseSeconds*1000;
            }
          }else{const step=Math.min(Math.abs(delta),enemy.patrol.speed*dt/1000);enemy.x+=Math.sign(delta)*step;enemy.facing=delta<0?'left':'right';enemy.isWalking=step>.1;}
        }
      }
      if(enemy.hp<=0)continue;
      enemy.y=enemySurfaceAt(enemy,pose)-enemy.h;enemy.flash=Math.max(0,enemy.flash-dt);
      if(now>enemy.actionUntil&&now>enemy.hitUntil&&!enemy.isWalking)enemy.pose='normal';
      else if(enemy.isWalking&&now>enemy.hitUntil&&now>enemy.actionUntil)enemy.pose='walk';
    }
    updateEnemyProjectiles(dt,now);
    updateGroundAttacks(now);
    updateCrystalBossEffects(dt,now);
    if(enemies.some(e=>e.type==='chapter4_boss_1'&&e.hp>0))updateHud();
  }
  function checkStageExit() {
    if (!stage || pendingTransition || transitionElapsed > 0) return;
    const now=performance.now();
    for (const ex of stage.exits || []) {
      if (ex.enabled === false || !exitIsUnlocked(ex)) continue;
      const visual=bossExitVisualState(ex,now);
      if(!visual.ready)continue;
      const exX=Number(ex.x)*WORLD_SCALE, exY=Number(ex.y)*WORLD_SCALE, exW=Math.max(1,Number(ex.width)||72)*WORLD_SCALE, exH=Math.max(1,Number(ex.height)||112)*WORLD_SCALE;
      const overlap = hero.x < exX + exW / 2 && hero.x + hero.w > exX - exW / 2 && hero.y < exY + exH / 2 && hero.y + hero.h > exY - exH / 2;
      if (!overlap) continue;
      const target = stageById(ex.targetStageId);
      // Older editor projects may store a destination Stage but leave targetTransitionId blank.
      // Prefer the explicitly selected point, then the first transition point, then playerStart.
      const arrival = target?.transitions?.find(t => t.id === ex.targetTransitionId) || target?.transitions?.[0] || null;
      if (!target) { setStatus(`${ex.label || '關卡出口'} 尚未設定有效目的 Stage。`); continue; }
      if (!arrival && !target.playerStart) { setStatus(`${ex.label || '關卡出口'}：目的關卡沒有轉場點或角色開始位置。`); continue; }
      playSceneObjectAudio(ex); pendingTransition = { stageId: target.id, transitionId: arrival?.id || '' }; transitionElapsed = 1; transitionApplied = false; setStatus(`前往 ${target.name || target.id}……`); break;
    }
  }
  function applyPendingTransition() {
    if (!pendingTransition || transitionApplied || transitionElapsed < 220) return;
    const dest = pendingTransition; pendingTransition = null; transitionApplied = true; setStage(dest.stageId, dest.transitionId);
    if(dest.teleport&&hero){hero.x=clamp(dest.teleport.x-hero.w/2,0,Math.max(0,worldW-hero.w));hero.y=dest.teleport.y-hero.h;hero.vx=0;hero.vy=0;hero.ground=false;hero.platformId=null;hero.face=dest.teleport.face||1;}
  }
  function update(dt) {
    if (paused||gameOver) return;
    // Brief global hit-stop (matching Chapter 1–3 Boss impact timing). The RAF
    // continues drawing the white flash and sparks while world motion pauses.
    if(performance.now()<chapter4BossHitStopUntil)return;
    updateUltimate(performance.now());
    if (transitionElapsed > 0) {
      transitionElapsed += dt; applyPendingTransition();
      if (transitionElapsed >= 440) { transitionElapsed = 0; transitionApplied = false; }
      return;
    }
    const scale = dt / 16.667;
    fallResetCooldown = Math.max(0, fallResetCooldown - dt);
    attackCooldown = Math.max(0, attackCooldown - dt); specialCooldown = Math.max(0, specialCooldown - dt);
    const specialElapsed = SPECIAL_STAND_DURATION_MS - hero.specialAnim;
    if (hero.specialAnim > 0 && !hero.specialHitDone && specialElapsed >= SPECIAL_STAND_IMPACT_MS) {
      hero.specialHitDone = true;
      const reach = 190, height = 138, facing = hero.specialFacing < 0 ? -1 : 1;
      const hitbox = { x: facing > 0 ? hero.x + hero.w - 8 : hero.x - reach + 8, y: hero.y + (hero.h - height) / 2, w: reach, h: height };
      const hit = damageEnemy(hitbox, '替身連擊', 3);
      if (!hit) setStatus('替身・女神顯現');
    }
    hero.attack = Math.max(0, hero.attack - dt); hero.bashAnim = Math.max(0, hero.bashAnim - dt); hero.specialAnim = Math.max(0, hero.specialAnim - dt); hero.specialEffect = Math.max(0, hero.specialEffect - dt); hero.dashCooldown = Math.max(0, hero.dashCooldown - dt); hero.invuln=Math.max(0,hero.invuln-dt);
    hitTimer = Math.max(0, hitTimer - dt); if (hitTimer <= 0) combo = 0;

    const wasGrounded = !!hero.ground;
    const groundedPlatformId = wasGrounded ? hero.platformId : null;
    const oldPoses = platformPoses; motionTime += dt; platformPoses = computePoses(motionTime);
    if (wasGrounded && groundedPlatformId) {
      const oldPose = oldPoses.get(groundedPlatformId), newPose = platformPoses.get(groundedPlatformId);
      if (oldPose && newPose) { hero.x += newPose.x1 - oldPose.x1; hero.y += newPose.y - oldPose.y; }
    }

    const inputLocked=performance.now()<hero.inputLockUntil;
    const attackMovementLocked=performance.now()<hero.attackMoveLockUntil;
    const ultimateMovementLocked=ultimateActive;
    const left = !inputLocked&&!attackMovementLocked&&(keys.has('ArrowLeft') || keys.has('KeyA'));
    const right = !inputLocked&&!attackMovementLocked&&(keys.has('ArrowRight') || keys.has('KeyD'));
    if(ultimateMovementLocked){
      hero.vx = 0;
    }else if(inputLocked){
      // 擊退前段保留慣性，之後煞停；整段時間忽略玩家方向輸入。
      hero.x += hero.vx * scale;
      hero.vx *= Math.pow(performance.now() < hero.knockbackUntil ? 0.94 : 0.55, scale);
    }else if(attackMovementLocked){
      // 攻擊恢復期間停止移動；丟棄期間重新按下的方向輸入，避免解鎖後自動走動。
      hero.vx = 0;
      keys.delete('ArrowLeft'); keys.delete('ArrowRight'); keys.delete('KeyA'); keys.delete('KeyD');
    }else if (hero.dash > 0) {
      hero.x += hero.vx * scale; hero.dash -= dt;
      if (hero.dash <= 0) hero.vx *= .22;
      if (!hero.airDashHitDone) {
        const airDashHit=damageEnemy(shieldBashHitbox(150,112),'空中盾擊',1,'bash',!!hero.airDashComboPlan?.finisher);
        if(airDashHit){hero.airDashHitDone=true;commitHeroCombo(hero.airDashComboPlan,performance.now());showHeroComboFinisher(hero.airDashComboPlan,performance.now());hero.airDashComboPlan=null;}
      }
    } else {
      const dir = (right ? 1 : 0) - (left ? 1 : 0);
      if (dir) { hero.face = dir; hero.vx += dir * .72 * scale; hero.vx = clamp(hero.vx, -6.2, 6.2); }
      else hero.vx *= Math.pow(.78, scale);
      hero.x += hero.vx * scale;
    }
    hero.x = clamp(hero.x, 0, Math.max(0, worldW - hero.w));
    if (hero.ground) coyote = 105; else coyote = Math.max(0, coyote - dt);
    jumpBuffer = Math.max(0, jumpBuffer - dt);
    let jumpedThisFrame = false;
    if (jumpBuffer > 0 && (hero.ground || coyote > 0)) {
      hero.vy = -12.8; hero.ground = false; hero.platformId = null;
      jumpBuffer = 0; coyote = 0; jumpedThisFrame = true;
    }

    // While walking on a sloped standLine, keep the player's feet attached to
    // that same surface each frame. A crossing-only landing test is not enough:
    // moving horizontally up/down a slope changes the surface height even when
    // the player never leaves the platform, which caused repeated walk/air frames.
    let stayedOnGround = false;
    if (wasGrounded && groundedPlatformId && !jumpedThisFrame && hero.dash <= 0) {
      const support = (stage?.platforms || []).find(p => p.id === groundedPlatformId);
      const pose = support ? platformPoses.get(support.id) : null;
      if (support && pose) {
        const segment = getStandSegment(support, pose);
        const supportContact = heroPlatformSupport(segment);
        if (supportContact) {
          hero.y = lineYAtX(segment, supportContact.footX) - hero.h;
          hero.vy = 0; hero.ground = true; hero.platformId = support.id;
          hero.airDashUsed = false; stayedOnGround = true;
        }
      }
    }
    if (!stayedOnGround) {
      const oldBottom = hero.y + hero.h;
      if (hero.dash <= 0) { hero.vy = Math.min(13, hero.vy + .48 * scale); hero.y += hero.vy * scale; }
      hero.ground = false; hero.platformId = null;
      let landed = null;
      if (hero.vy >= 0 && hero.dash <= 0) {
        const newBottom = hero.y + hero.h;
        for (const p of stage?.platforms || []) {
          const pose = platformPoses.get(p.id); if (!pose) continue;
          const segment=getStandSegment(p,pose),supportContact=heroPlatformSupport(segment);
          if(!supportContact)continue;
          const surfaceY=lineYAtX(segment,supportContact.footX);
          if(oldBottom<=surfaceY+4&&newBottom>=surfaceY){
            if(!landed||surfaceY<landed.y)landed={id:p.id,y:surfaceY};
          }
        }
      }
      if (landed) { hero.y = landed.y - hero.h; hero.vy = 0; hero.ground = true; hero.platformId = landed.id; hero.airDashUsed = false; }
    }

    if (hero.y > worldH + 260) {
      const respawn=activeCheckpoint||stage.playerStart;
      if (respawn) { hero.x = Number(respawn.x) * WORLD_SCALE - hero.w / 2; hero.y = Number(respawn.y) * WORLD_SCALE - hero.h; hero.face=respawn.facing==='left'?-1:1; }
      else if (stage.platforms?.length) { const base = [...stage.platforms].sort((a,b)=>Number(b.y)-Number(a.y))[0]; const basePose = platformPose(base, motionTime), baseSurface = getStandSegment(base, basePose);
        hero.x = (basePose.x1 + basePose.x2) / 2 - hero.w / 2; hero.y = lineYAtX(baseSurface, hero.x + hero.w / 2) - hero.h; }
      else { hero.x = 50; hero.y = worldH - hero.h - 10; }
      hero.vx = 0; hero.vy = 0; hero.ground = false; hero.platformId = null; hero.airDashUsed = false; hero.airDashHitDone = false;
      if (fallResetCooldown <= 0) { setStatus('掉落：已返回開始位置'); fallResetCooldown = 900; }
    }
    const finalFailureBoss=enemies.find(e=>e.type==='chapter4_boss_1'&&e.crystalBoss?.finalSequence==='failure-sequence');
    if(finalFailureBoss?.crystalBoss?.finalFailureHero){
      const frozen=finalFailureBoss.crystalBoss.finalFailureHero;
      hero.x=frozen.x;hero.y=frozen.y;hero.vx=0;hero.vy=0;hero.dash=0;hero.ground=frozen.ground;hero.platformId=frozen.platformId;hero.face=frozen.face;
      hero.inputLockUntil=Number.MAX_SAFE_INTEGER;hero.knockbackUntil=Number.MAX_SAFE_INTEGER;hero.invuln=Number.MAX_SAFE_INTEGER;
      hero.attack=0;hero.bashAnim=0;hero.specialAnim=0;hero.specialEffect=0;jumpBuffer=0;keys.clear();
    }
    updateStageObjects(performance.now());
    updateWaves(performance.now());
    updateEnemy(dt, scale); checkStageExit();
    const cameraNow=performance.now();
    const finalQueen=enemies.find(e=>e.type==='chapter4_boss_1'&&e.crystalBoss?.finalMode&&
      (e.hp>0||(e.deathAt!==null&&e.deathAt!==undefined&&cameraNow-e.deathAt<(e.deathDurationMs||2450))));
    if(finalQueen&&(!finalQueen.crystalBoss.finalCameraReturnAt||cameraNow<finalQueen.crystalBoss.finalCameraReturnAt)){
      // Keep the Queen framed during her return to P2 and for one second after arrival.
      const heroCenterX=hero.x+hero.w/2;
      const focusX=(finalQueen.x+heroCenterX)/2-VIEW_W*.48;
      const targetX=clamp(focusX,0,Math.max(0,worldW-VIEW_W));
      const focusY=finalQueen.y+finalQueen.h*.48-VIEW_H*.50;
      const targetY=clamp(focusY,0,Math.max(0,worldH-VIEW_H));
      cameraX+=(targetX-cameraX)*Math.min(1,.10*scale);
      cameraY+=(targetY-cameraY)*Math.min(1,.12*scale);
    }else if(finalQueen){
      // After the one-second Queen reveal, smoothly hand the camera back to the player.
      const targetX=clamp(hero.x-VIEW_W*.45,0,Math.max(0,worldW-VIEW_W));
      const targetY=clamp(hero.y+hero.h/2-VIEW_H*.55,0,Math.max(0,worldH-VIEW_H));
      cameraX+=(targetX-cameraX)*Math.min(1,.14*scale);
      cameraY+=(targetY-cameraY)*Math.min(1,.14*scale);
    }else{
      cameraX = clamp(hero.x - VIEW_W * .45, 0, Math.max(0, worldW - VIEW_W));
      const targetY = clamp(hero.y + hero.h / 2 - VIEW_H * .55, 0, Math.max(0, worldH - VIEW_H));
      cameraY += (targetY - cameraY) * Math.min(1, .12 * scale);
    }
    walkTime += dt;
  }
  function togglePause() { if(gameOver)return;paused = !paused; $('pauseButton').setAttribute('aria-label', paused ? '繼續遊戲' : '暫停遊戲'); $('pauseOverlay').hidden = !paused; setStatus(paused ? '已暫停' : '繼續遊戲'); }
  let bossSkillModalOwnsPause=false;
  window.addEventListener('boss-skill-modal-open',()=>{if(!gameOver&&!paused){paused=true;bossSkillModalOwnsPause=true;}});
  window.addEventListener('boss-skill-modal-close',()=>{if(bossSkillModalOwnsPause){paused=false;bossSkillModalOwnsPause=false;setStatus('繼續遊戲');}});
  function frame(time) { const dt = Math.min(34, Math.max(0, time - lastTime)); lastTime = time; update(dt); drawWorld(); requestAnimationFrame(frame); }
  function requestEditorProject() { try { if (window.opener && !window.opener.closed) window.opener.postMessage({ type: 'PRINCE_STAGE_TEST_REQUEST' }, '*'); } catch (_) {} }
  function validateProject(data) { return !!(data && Array.isArray(data.stages) && data.stages.length && data.stages.every(s => Array.isArray(s.platforms) && Array.isArray(s.exits) && Array.isArray(s.transitions))); }
  function receiveProject(data, mode = 'editor') {
    if (!validateProject(data.project)) { setStatus('Stage Editor 工程資料格式不正確。'); return; }
    project = clone(data.project); externalAssetData = {}; for (const item of project.assetLibrary || []) if (item?.path && item?.dataUrl) externalAssetData[item.path] = item.dataUrl; Object.assign(externalAssetData, data.assetData || {}); imageCache.clear(); sourceMode = mode;
    const targetId = data.stageId || project.currentStageId || project.stages[0].id;
    project.currentStageId = targetId;
    updateStageUi(); setStage(targetId);
  }
  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader(); reader.onload = () => {
      try { const parsed = JSON.parse(reader.result); if (!validateProject(parsed)) throw new Error('schema');
        project = parsed; externalAssetData = {}; for (const item of project.assetLibrary || []) if (item?.path && item?.dataUrl) externalAssetData[item.path] = item.dataUrl; imageCache.clear(); sourceMode = 'json'; const id = project.currentStageId || project.stages[0].id; project.currentStageId = id; updateStageUi(); setStage(id); setStatus('已匯入 Stage Editor JSON，可直接測試。');
      } catch (_) { setStatus('JSON 匯入失敗：請選擇 Stage Editor 匯出的完整工程檔。'); }
    }; reader.readAsText(file);
  }

  window.addEventListener('message', event => {
    if (event.data?.type === 'PRINCE_STAGE_TEST_PROJECT') receiveProject(event.data, 'editor');
  });
  window.addEventListener('keydown', event => {
    if (event.target?.closest?.('input,select,textarea')) return;
    if (['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(event.code)) event.preventDefault();
    if (event.code === 'Escape' && !event.repeat) { togglePause(); return; }
    if(performance.now()<hero.inputLockUntil){keys.clear();return;}
    if (!event.repeat) unlockAudio(); keys.add(event.code);
    if ((event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') && !event.repeat) jump();
    if (event.code === 'KeyZ' && !event.repeat) thrustAttack();
    if (event.code === 'KeyX' && !event.repeat) shieldBash();
    if (event.code === 'KeyC' && !event.repeat) activateBossSkill();
  });
  window.addEventListener('keyup', event => keys.delete(event.code)); window.addEventListener('blur', () => keys.clear());
  const buttonActions = [
    { act: 'left', key: 'ArrowLeft', hold: true }, { act: 'jump' }, { act: 'right', key: 'ArrowRight', hold: true },
    { act: 'thrust' }, { act: 'bash' }, { act: 'boss-skill' }
  ];
  for (const info of buttonActions) {
    const button = document.querySelector(`[data-act="${info.act}"]`); if (!button) continue;
    button.addEventListener('pointerdown', event => { event.preventDefault();
      if(performance.now()<hero.inputLockUntil){keys.clear();return;}
      unlockAudio(); button.setPointerCapture?.(event.pointerId);
      if (info.hold) keys.add(info.key); if (info.act === 'jump') jump(); if (info.act === 'thrust') thrustAttack(); if (info.act === 'bash') shieldBash(); if (info.act === 'boss-skill') activateBossSkill();
    });
    const release = () => { if (info.hold) keys.delete(info.key); };
    ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(type => button.addEventListener(type, release));
  }
  $('pauseButton').addEventListener('click', togglePause);
  $('finalGameOverRestart')?.addEventListener('click',()=>setStage(currentStageId,'',{resetPlayerState:true}));
  $('musicToggle').addEventListener('click', () => { musicEnabled = !musicEnabled; $('musicToggle').textContent = musicEnabled ? '🎵 音樂：開' : '🔇 音樂：關'; if (musicEnabled) { unlockAudio(); startMusic(); } else { bgm.pause(); musicStarted = false; } });
  const stagePicker = $('stagePicker');
  if (stagePicker) stagePicker.addEventListener('change', event => { setStage(event.target.value); });
  const projectFile = $('projectFile');
  if (projectFile) projectFile.addEventListener('change', event => { importJsonFile(event.target.files?.[0]); event.target.value = ''; });
  const syncEditor = $('syncEditor');
  if (syncEditor) syncEditor.addEventListener('click', () => { requestEditorProject(); setStatus('正在向 Stage Editor 要求最新關卡資料……'); });

  // Shared read-only bridge for Enemy Visual Editor. The editor writes the existing
  // ENEMY_VISUAL_CONFIG object; drawWorld() reads it every frame for live preview.
  window.Chapter4EnemyVisualRuntime = {
    getRuntimeCapabilities(type) {
      const record=enemyRegistryRecord(type);
      return { registered:!!record, chapter4Supported:/^chapter4_enemy_\d+$/.test(String(type||'')), imageBridge:!!window.PrinceEnemyRegistryV2?.resolveSource, animations:Object.keys(record?.animations||{}) };
    },
    getEnemyStats(type) {
      const matches = enemies.filter(enemy => enemy.type === type);
      const first = matches[0];
      return {
        count: matches.length,
        stageId: currentStageId,
        stageName: stage?.name || currentStageId,
        frameSize: first ? `${Math.round(first.w / WORLD_SCALE)} × ${Math.round(first.h / WORLD_SCALE)} px（碰撞框）` : ''
      };
    },
    getStageInfo() {
      return { id: currentStageId, name: stage?.name || currentStageId, enemyCount: enemies.length };
    }
  };

  const requestedStageId = new URLSearchParams(window.location.search).get('stage') || window.CHAPTER4_START_STAGE || project.currentStageId;
  const startupStageId = exportedStageProject && stageById(requestedStageId) ? requestedStageId : demoStage.id;
  updateStageUi(); setStage(startupStageId);
  $('musicToggle').textContent = musicEnabled ? '🎵 音樂：開' : '🔇 音樂：關';
  if (exportedStageProject) setStatus(`已載入 js/prince-stage-config.js：${stage?.name || stage?.id} · 橫向世界 ${Math.round(worldW)}px`);
  // An open Stage Editor tab can still override this file with its latest unsaved in-memory project.
  requestEditorProject();
  requestAnimationFrame(frame);
})();
