/* Mobile browser gesture guard. Does not block ordinary one-finger interaction or modal scrolling. */
(() => {
  const preventGesture = (event) => {
    if (event.cancelable) event.preventDefault();
  };

  // Safari exposes proprietary gesture events for pinch zoom.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((type) => {
    document.addEventListener(type, preventGesture, { passive: false });
  });

  // Stop multi-touch pinch gestures even on mobile browsers that ignore viewport scale limits.
  document.addEventListener('touchstart', (event) => {
    if (event.touches && event.touches.length > 1) preventGesture(event);
  }, { passive: false });
  document.addEventListener('touchmove', (event) => {
    if (event.touches && event.touches.length > 1) preventGesture(event);
  }, { passive: false });

  // Prevent desktop-style double-click actions on the game surface without suppressing button clicks.
  document.addEventListener('dblclick', (event) => {
    if (event.target && event.target.closest && event.target.closest('.stage')) {
      preventGesture(event);
    }
  }, { passive: false });


  // Enter edge-to-edge gameplay after a real user tap. Fullscreen is requested
  // synchronously from that gesture; unsupported browsers still use the CSS layout.
  const stage = document.getElementById('stage');
  const activateMobileGame = () => {
    if (!stage || !window.matchMedia('(max-width: 900px)').matches) return;
    document.body.classList.add('mobile-game-active');
    const request = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (request && !document.fullscreenElement && !document.webkitFullscreenElement) {
      try {
        const result = request.call(stage);
        if (result && typeof result.catch === 'function') result.catch(() => {});
      } catch (_) { /* iOS Safari may not expose the Fullscreen API. */ }
    }
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      try {
        const result = screen.orientation.lock('landscape');
        if (result && typeof result.catch === 'function') result.catch(() => {});
      } catch (_) {}
    }
  };
  ['start', 'titleStart'].forEach((id) => {
    const button = document.getElementById(id);
    if (button) button.addEventListener('click', activateMobileGame, { capture:true });
  });
})();
