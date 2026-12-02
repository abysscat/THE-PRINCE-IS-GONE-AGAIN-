/* File:// compatible Boss Skill config bootstrap.
 * JSON is kept as an import/export format; game pages load the matching JS mirror
 * because browsers block fetch() of local JSON files from double-clicked HTML.
 */
(function () {
  const config = window.BOSS_SKILL_CONFIG_DATA || null;
  const valid = !!(config && config.schemaVersion === 1 && Array.isArray(config.skills));
  if (valid) {
    window.BOSS_SKILL_CONFIG = config;
    window.BOSS_SKILL_CONFIG_STATUS = {
      loaded: true,
      source: 'js/boss-skill-config-data.js',
      configVersion: String(config.configVersion || 'unknown'),
      protocol: location.protocol
    };
    window.BOSS_SKILL_CONFIG_READY = Promise.resolve(config);
    return;
  }
  window.BOSS_SKILL_CONFIG = null;
  window.BOSS_SKILL_CONFIG_STATUS = { loaded: false, error: '找不到或格式錯誤：js/boss-skill-config-data.js' };
  window.BOSS_SKILL_CONFIG_READY = Promise.resolve(null);
  console.error('Boss Skill 設定檔未載入。請確認 js/boss-skill-config-data.js 存在。');
  if (window.BOSS_SKILL_CONFIG_SHOW_FAILURE_NOTICE === true) {
    const show = () => {
      const notice = document.createElement('div');
      notice.setAttribute('role', 'status');
      notice.textContent = 'Boss 絕招設定檔未載入，請確認 js/boss-skill-config-data.js 存在。';
      notice.style.cssText = 'position:fixed;z-index:99999;left:12px;right:12px;top:10px;padding:9px 13px;border:1px solid #b88b3d;border-radius:8px;background:#342a18;color:#ffe4aa;font:14px/1.4 system-ui,sans-serif;box-shadow:0 3px 16px #0008';
      (document.body || document.documentElement).appendChild(notice);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, { once: true }); else show();
  }
})();
