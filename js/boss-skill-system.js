/* Boss 專屬技能系統：單一裝備槽、C 鍵施放、永久解鎖／裝備保存、勝利獎勵及技能收藏 UI。 */
(() => {
  'use strict';
  const TEST_MODE = window.GAME_SKILL_TEST_MODE === true;
  const STORAGE_KEY = TEST_MODE ? 'PRINCE_BOSS_SKILL_TEST_REWARDS_V1' : 'PRINCE_BOSS_SKILL_REWARDS_V1';
  const DEFAULT_SKILLS = [
    { id: 'royal_break', bossId: 'chapter1_boss_1', chapter: 1, boss: '皇廷看更隊長', name: '皇家破盾斬', assetFolder: 'images/hero/hero_big_skill/skin', animationFrames: 7, icon: '⚔', color: 'royal', description: '凝聚皇室鬥氣，向周圍敵人施展強力斬擊。', damage: 8, rangeRatio: .27, cooldownMs: 11000 },
    { id: 'crystal_dragon', bossId: 'chapter2_boss_1', chapter: 2, boss: '隱藏頭目・蒼晶龍', name: '蒼晶龍息', assetFolder: 'images/hero/hero_big_skill3', icon: '🐉', color: 'dragon', description: '釋放蒼藍晶能，對大範圍敵人造成爆發傷害。', damage: 13, rangeRatio: .36, cooldownMs: 14000 },
    { id: 'toxic_web', bossId: 'chapter2_boss_2', chapter: 2, boss: '蜘蛛王', name: '萬毒蛛域', assetFolder: 'images/hero/hero_big_skill2', animationFrames: 7, icon: '🕷', color: 'spider', description: '展開毒蛛能量場，重創附近敵人。', damage: 11, rangeRatio: .40, cooldownMs: 16000 },
    { id: 'storm_call', bossId: 'chapter3_boss_1', chapter: 3, boss: '雷暴海王', name: '雷霆召喚', assetFolder: 'images/hero/hero_big_skill4', animationFrames: 7, sourceAspectRatio: 834 / 662, icon: '⚡', color: 'storm', description: '召喚雷霆轟擊附近敵人，造成高額傷害。', damage: 14, rangeRatio: .40, cooldownMs: 15000 },
    { id: 'ice_burst', bossId: 'chapter4_boss_1', chapter: 4, boss: '冰晶女王', name: '冰晶爆發', assetFolder: 'images/hero/hero_big_skill5', icon: '❄', color: 'ice', description: '引爆冰晶能量，對周圍敵人造成重擊。', damage: 13, rangeRatio: .38, cooldownMs: 14000 }
  ];
  const loadedSkillConfig = window.BOSS_SKILL_CONFIG || null;
  const configSkillById = new Map((loadedSkillConfig?.skills || []).map(skill => [skill.id, skill]));
  const SKILLS = DEFAULT_SKILLS.map(base => {
    const override = configSkillById.get(base.id) || {};
    const merged = { ...base, ...override };
    const defaultScales = Array.isArray(base.frameScales) && base.frameScales.length === 7
      ? base.frameScales : [1, 1, 2.325, 2.13, 2.025, 1.80, 1.68];
    const frameItems = Array.from({ length: 7 }, (_, i) =>
      (Array.isArray(override.frames) ? override.frames[i] : null) || {});
    merged.animationFrames = 7;
    merged.frameDurationMs = Math.min(2000, Math.max(20, Number(override.frameDurationMs ?? base.frameDurationMs ?? 120)));
    merged.frameScales = frameItems.map((frame, i) => Math.min(5, Math.max(0.2, Number(frame.scale ?? defaultScales[i]) || 1)));
    const defaultAspects = Array.isArray(base.frameAspectRatios) ? base.frameAspectRatios : [];
    const defaultCenters = Array.isArray(base.frameCenters) ? base.frameCenters : [];
    merged.frameAspectRatios = frameItems.map((frame, i) => Math.max(0.1,
      Number(frame.aspectRatio ?? defaultAspects[i] ?? (override.sourceAspectRatio ?? base.sourceAspectRatio ?? (512 / 460))) || (512 / 460)));
    merged.frameCenters = frameItems.map((frame, i) => Math.min(1, Math.max(0,
      Number(frame.centerX ?? defaultCenters[i] ?? 0.5))));
    merged.frameOffsetsX = frameItems.map((frame, i) => Math.min(500, Math.max(-500,
      Number(frame.offsetX ?? base.frameOffsetsX?.[i] ?? 0))));
    merged.frameOffsetsY = frameItems.map((frame, i) => Math.min(500, Math.max(-500,
      Number(frame.offsetY ?? base.frameOffsetsY?.[i] ?? 0))));
    merged.sourceAspectRatio = Math.max(0.1,
      Number(override.sourceAspectRatio ?? base.sourceAspectRatio ?? (512 / 460)));
    return merged;
  });
  const SKILL_BY_ID = new Map(SKILLS.map(skill => [skill.id, skill]));
  const SKILL_BY_BOSS = new Map(SKILLS.map(skill => [skill.bossId, skill]));
  let state = { version: 1, unlocked: [], equipped: null };
  const cooldowns = new Map();
  let overlay = null, container = null, openButton = null, skillButton = null, currentView = 'collection';
  function readState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (TEST_MODE) {
        const equipped = raw && SKILL_BY_ID.has(raw.equipped) ? raw.equipped : SKILLS[0].id;
        state = { version: 1, unlocked: SKILLS.map(skill => skill.id), equipped };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return;
      }
      if (raw && raw.version === 1 && Array.isArray(raw.unlocked)) {
        const unlocked = [...new Set(raw.unlocked.filter(id => SKILL_BY_ID.has(id)))];
        const equipped = unlocked.includes(raw.equipped) ? raw.equipped : (unlocked[0] || null);
        state = { version: 1, unlocked, equipped };
      }
    } catch (error) { state = TEST_MODE
      ? { version: 1, unlocked: SKILLS.map(skill => skill.id), equipped: SKILLS[0].id }
      : { version: 1, unlocked: [], equipped: null }; }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { console.warn('Boss skill progress could not be saved in this browser.', error); }
    refreshUI();
    window.dispatchEvent(new CustomEvent('boss-skill-state-change', { detail: getState() }));
  }
  function getState() { return { version: 1, unlocked: state.unlocked.slice(), equipped: state.equipped }; }
  function getSkill(id) { const item = SKILL_BY_ID.get(id); return item ? { ...item } : null; }
  function getEquippedSkill() { return getSkill(state.equipped); }
  function getCooldownRemaining(id = state.equipped) { return Math.max(0, (cooldowns.get(id) || 0) - performance.now()); }
  function refreshUI() {
    if (openButton) {
      openButton.textContent = `技能收藏 ${state.unlocked.length}/5`;
      if (TEST_MODE) openButton.title = '測試版：五招全部解鎖；按數字 1–5 快速切換';
      openButton.setAttribute('aria-label', `開啟技能收藏，已解鎖 ${state.unlocked.length} 招`);
    }
    if (skillButton) {
      const skill = getEquippedSkill();
      const remaining = getCooldownRemaining(skill?.id);
      skillButton.disabled = !skill || remaining > 0;
      const label = skill ? skill.name : '尚未解鎖';
      skillButton.title = skill ? `C｜${label}${remaining > 0 ? `｜冷卻 ${Math.ceil(remaining / 1000)} 秒` : ''}${TEST_MODE ? '｜數字 1–5 切換' : ''}` : '擊敗 Boss 解鎖專屬技能';
      skillButton.setAttribute('aria-label', skillButton.title);
      const nameNode = skillButton.querySelector('.boss-skill-button-name');
      const keyNode = skillButton.querySelector('.boss-skill-button-key');
      if (nameNode) nameNode.textContent = skill ? (remaining > 0 ? `${Math.ceil(remaining / 1000)}s` : skill.icon) : '鎖';
      if (keyNode) keyNode.textContent = 'C';
      skillButton.classList.toggle('is-locked', !skill);
      skillButton.classList.toggle('is-cooling', remaining > 0);
    }
    if (overlay && !overlay.hidden && currentView === 'collection') renderCollection();
  }
  function ensureUI(root) {
    if (!root || overlay) return;
    container = root;
    const hudRight = root.querySelector('.hud-right');
    const hudActions = root.querySelector('.hud > div:last-child');
    const actionRow = root.querySelector('.actions');
    const host = hudRight || hudActions;
    if (host) {
      openButton = root.querySelector('#bossSkillOpen');
      if (!openButton) {
        openButton = document.createElement('button');
        openButton.id = 'bossSkillOpen'; openButton.type = 'button'; openButton.className = 'boss-skill-open';
        host.appendChild(openButton);
      }
      if (openButton.dataset.skillOpenBound !== '1') {
        openButton.addEventListener('click', openCollection);
        openButton.dataset.skillOpenBound = '1';
      }
    }
    if (actionRow) {
      skillButton = root.querySelector('[data-act="boss-skill"]');
      if (!skillButton) {
        skillButton = document.createElement('button');
        skillButton.type = 'button'; skillButton.className = 'gamebtn boss-skill-btn'; skillButton.dataset.act = 'boss-skill';
        skillButton.innerHTML = '<span class="boss-skill-button-name">鎖</span><small class="boss-skill-button-key">C</small>';
        skillButton.addEventListener('pointerdown', event => { event.preventDefault(); if (skillButton.disabled) openCollection(); });
        actionRow.insertBefore(skillButton, actionRow.querySelector('[data-act="ultimate"]') || null);
      }
    }
    overlay = document.createElement('section');
    overlay.className = 'boss-skill-overlay'; overlay.hidden = true;
    overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'bossSkillModalTitle');
    overlay.innerHTML = `
      <div class="boss-skill-card">
        <header class="boss-skill-header">
          <div><p class="boss-skill-kicker" id="bossSkillKicker">BOSS SKILL ARCHIVE</p><h2 id="bossSkillModalTitle">技能收藏</h2><p class="boss-skill-subtitle" id="bossSkillSubtitle">擊敗 Boss，收集專屬力量</p></div>
          <button type="button" class="boss-skill-close" aria-label="關閉技能視窗">×</button>
        </header>
        <div class="boss-skill-body" id="bossSkillBody"></div>
        <footer class="boss-skill-footer" id="bossSkillFooter"></footer>
      </div>`;
    container.appendChild(overlay);
    overlay.querySelector('.boss-skill-close').addEventListener('click', closeModal);
    overlay.addEventListener('click', event => { if (event.target === overlay) closeModal(); });
    overlay.addEventListener('click', event => {
      const equip = event.target.closest('[data-equip-skill]');
      if (equip) { equipSkill(equip.dataset.equipSkill); renderCollection(); }
      if (event.target.closest('[data-close-skill-modal]')) closeModal();
      if (event.target.closest('[data-open-collection]')) openCollection();
    });
    refreshUI();
  }
  function showModal() {
    if (!overlay) return;
    overlay.hidden = false;
    container.classList.add('boss-skill-modal-open');
    window.dispatchEvent(new CustomEvent('boss-skill-modal-open'));
    const close = overlay.querySelector('.boss-skill-close');
    close?.focus({ preventScroll: true });
  }
  function closeModal() {
    if (!overlay) return;
    overlay.hidden = true;
    container?.classList.remove('boss-skill-modal-open');
    window.dispatchEvent(new CustomEvent('boss-skill-modal-close'));
    openButton?.focus({ preventScroll: true });
  }
  function openCollection() {
    if (!overlay) return;
    currentView = 'collection';
    renderCollection(); showModal();
  }
  function renderCollection() {
    if (!overlay) return;
    const body = overlay.querySelector('#bossSkillBody'), footer = overlay.querySelector('#bossSkillFooter');
    overlay.querySelector('#bossSkillKicker').textContent = TEST_MODE ? 'ALL SKILLS TEST MODE' : 'BOSS SKILL ARCHIVE';
    overlay.querySelector('#bossSkillModalTitle').textContent = '技能收藏';
    overlay.querySelector('#bossSkillSubtitle').textContent = TEST_MODE
      ? `測試模式：全部 ${SKILLS.length} 招已解鎖｜按 1–5 切換裝備，C 施放`
      : `已解鎖 ${state.unlocked.length} / ${SKILLS.length} 招｜同一時間只可裝備一招`;
    body.innerHTML = SKILLS.map(skill => {
      const unlocked = state.unlocked.includes(skill.id), equipped = state.equipped === skill.id;
      return `<article class="boss-skill-item ${unlocked ? 'is-unlocked' : 'is-locked'} ${equipped ? 'is-equipped' : ''}">
        <div class="boss-skill-item-icon ${skill.color}">${skill.icon}</div>
        <div class="boss-skill-item-copy"><div class="boss-skill-item-top"><strong>${skill.name}</strong><span>${unlocked ? (equipped ? '已裝備' : '已解鎖') : '未解鎖'}</span></div><p>${unlocked ? skill.description : `擊敗第 ${skill.chapter} 章的 ${skill.boss} 後解鎖`}</p><small>CHAPTER ${skill.chapter} · 冷卻 ${Math.round(skill.cooldownMs / 1000)} 秒</small></div>
        <button type="button" class="boss-skill-equip" data-equip-skill="${skill.id}" ${!unlocked || equipped ? 'disabled' : ''}>${equipped ? '使用中' : (unlocked ? '裝備' : '鎖定')}</button>
      </article>`;
    }).join('');
    footer.innerHTML = `<span class="boss-skill-footer-note">${TEST_MODE ? '數字 1–5 快速切換｜' : ''}C 鍵／右下角技能按鈕施放</span><button type="button" class="boss-skill-secondary" data-close-skill-modal>關閉</button>`;
  }
  function showReward(skill) {
    if (!overlay || !skill) return;
    currentView = 'reward';
    const body = overlay.querySelector('#bossSkillBody'), footer = overlay.querySelector('#bossSkillFooter');
    overlay.querySelector('#bossSkillKicker').textContent = `CHAPTER ${skill.chapter} · VICTORY REWARD`;
    overlay.querySelector('#bossSkillModalTitle').textContent = 'Boss 專屬技能解鎖！';
    overlay.querySelector('#bossSkillSubtitle').textContent = `成功擊敗 ${skill.boss}，獲得全新戰鬥能力`;
    body.innerHTML = `<div class="boss-skill-reward-art ${skill.color}"><span>${skill.icon}</span><i></i></div><article class="boss-skill-reward-copy"><p class="boss-skill-reward-label">NEW SKILL UNLOCKED</p><h3>${skill.name}</h3><p>${skill.description}</p><div class="boss-skill-reward-stats"><span>冷卻時間 <b>${Math.round(skill.cooldownMs / 1000)} 秒</b></span><span>施放按鍵 <b>C</b></span></div></article>`;
    footer.innerHTML = `<button type="button" class="boss-skill-primary" data-equip-skill="${skill.id}">立即裝備</button><button type="button" class="boss-skill-secondary" data-open-collection>技能收藏</button><button type="button" class="boss-skill-quiet" data-close-skill-modal>稍後查看</button>`;
    showModal();
  }
  function equipSkill(id) {
    if (!state.unlocked.includes(id)) return false;
    state.equipped = id; saveState();
    if (currentView === 'reward') closeModal();
    return true;
  }
  function unlockBoss(bossId) {
    const skill = SKILL_BY_BOSS.get(bossId);
    if (!skill || state.unlocked.includes(skill.id)) return { newlyUnlocked: false, skill: getSkill(skill?.id) };
    state.unlocked.push(skill.id);
    if (!state.equipped) state.equipped = skill.id;
    saveState();
    showReward(skill);
    return { newlyUnlocked: true, skill: getSkill(skill.id), equipped: state.equipped === skill.id };
  }
  function playSkillSound(skill) {
    const sound = skill && skill.soundEffect;
    if (!sound || sound.enabled !== true || !String(sound.path || '').trim()) return;
    const key = `bossSkill_${skill.id}`;
    const path = String(sound.path).trim();
    const volume = Math.max(0, Math.min(1, Number(sound.volume ?? 0.65)));
    const audioRuntime = window.PrinceAudioRuntime;
    if (audioRuntime && typeof audioRuntime.playSfx === 'function') {
      audioRuntime.playSfx(key, path, { volume, preload: 'auto' });
      return;
    }
    // Fallback for isolated test pages without the shared Audio Runtime.
    try {
      const audio = new Audio(path);
      audio.preload = 'auto';
      audio.volume = volume;
      const promise = audio.play();
      if (promise && promise.catch) promise.catch(() => {});
    } catch (_) { /* Browser audio may require a user gesture. */ }
  }
  function consumeEquippedSkill() {
    const skill = getEquippedSkill();
    if (!skill || getCooldownRemaining(skill.id) > 0) return null;
    cooldowns.set(skill.id, performance.now() + skill.cooldownMs);
    playSkillSound(skill);
    refreshUI();
    return skill;
  }
  function playCastEffect(skillId, target = container) {
    if (!target) return;
    const skill = SKILL_BY_ID.get(skillId); if (!skill) return;
    const fx = document.createElement('div'); fx.className = `boss-skill-cast-effect ${skill.color}`; fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = `<span>${skill.icon}</span>`; target.appendChild(fx);
    window.setTimeout(() => fx.remove(), 1050);
  }
  function init(root) { if (!overlay) ensureUI(root || document.querySelector('.viewport') || document.getElementById('stage')); }
  function handleTestSkillHotkeys(event) {
    if (!TEST_MODE || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const slot = Number(event.key);
    if (!Number.isInteger(slot) || slot < 1 || slot > SKILLS.length) return;
    event.preventDefault();
    const skill = SKILLS[slot - 1];
    if (!equipSkill(skill.id)) return;
    let toast = document.getElementById('bossSkillTestToast');
    if (!toast) {
      toast = document.createElement('div'); toast.id = 'bossSkillTestToast'; toast.className = 'boss-skill-test-toast';
      toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); document.body.appendChild(toast);
    }
    toast.textContent = `已裝備 ${slot}/5：${skill.name}｜按 C 施放`; toast.classList.add('is-visible');
    window.clearTimeout(toast._hideTimer); toast._hideTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 1700);
  }
  if (TEST_MODE) document.addEventListener('keydown', handleTestSkillHotkeys);
  readState();
  window.BossSkillSystem = { init, getState, getSkill, getEquippedSkill, getCooldownRemaining, unlockBoss, equipSkill, consumeEquippedSkill, openCollection, closeModal, playCastEffect, playSkillSound };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init()); else init();
  window.setInterval(refreshUI, 250);
})();
