/* Virtual joystick for mobile gameplay.
   It reuses the game's existing ArrowLeft / ArrowRight / ArrowUp input path,
   so character movement and jump physics remain unchanged. Down is visual only. */
(() => {
  const root = document.getElementById('mobileJoystick');
  const knob = document.getElementById('joystickKnob');
  if (!root || !knob) return;

  let pointerId = null;
  let heldHorizontalKey = '';
  let jumpLatched = false;
  let centerX = 0;
  let centerY = 0;
  let maxTravel = 0;

  const emitKey = (type, key) => {
    if (!key) return;
    const code = key === 'ArrowLeft' ? 'ArrowLeft' : key === 'ArrowRight' ? 'ArrowRight' : 'ArrowUp';
    window.dispatchEvent(new KeyboardEvent(type, {
      key,
      code,
      bubbles: true,
      cancelable: true
    }));
  };

  const setHorizontalKey = (nextKey) => {
    if (heldHorizontalKey === nextKey) return;
    if (heldHorizontalKey) emitKey('keyup', heldHorizontalKey);
    heldHorizontalKey = nextKey;
    if (heldHorizontalKey) emitKey('keydown', heldHorizontalKey);
  };

  const resetStick = () => {
    setHorizontalKey('');
    knob.style.setProperty('--stick-x', '0px');
    knob.style.setProperty('--stick-y', '0px');
    jumpLatched = false;
  };

  const updateStick = (clientX, clientY) => {
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.hypot(dx, dy);
    const scale = distance > maxTravel ? maxTravel / distance : 1;
    const limitedX = dx * scale;
    const limitedY = dy * scale;

    knob.style.setProperty('--stick-x', `${limitedX.toFixed(1)}px`);
    knob.style.setProperty('--stick-y', `${limitedY.toFixed(1)}px`);

    const normalizedX = limitedX / maxTravel;
    const normalizedY = limitedY / maxTravel;
    const horizontal = Math.abs(normalizedX) > 0.24
      ? (normalizedX < 0 ? 'ArrowLeft' : 'ArrowRight')
      : '';
    setHorizontalKey(horizontal);

    // Up requests one jump per upward push. Returning toward center rearms it.
    if (normalizedY < -0.58 && !jumpLatched) {
      jumpLatched = true;
      emitKey('keydown', 'ArrowUp');
    } else if (normalizedY > -0.18) {
      jumpLatched = false;
    }
    // Down is intentionally decorative and does not issue any game command.
  };

  root.addEventListener('pointerdown', (event) => {
    if (pointerId !== null) return;
    event.preventDefault();
    const rect = root.getBoundingClientRect();
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;
    maxTravel = Math.max(20, rect.width * 0.29);
    pointerId = event.pointerId;
    try { root.setPointerCapture(pointerId); } catch (_) {}
    updateStick(event.clientX, event.clientY);
  }, { passive: false });

  root.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    event.preventDefault();
    updateStick(event.clientX, event.clientY);
  }, { passive: false });

  const endPointer = (event) => {
    if (pointerId === null || (event && event.pointerId !== pointerId)) return;
    const previousPointer = pointerId;
    pointerId = null;
    resetStick();
    try { if (root.hasPointerCapture(previousPointer)) root.releasePointerCapture(previousPointer); } catch (_) {}
  };

  root.addEventListener('pointerup', endPointer);
  root.addEventListener('pointercancel', endPointer);
  root.addEventListener('lostpointercapture', endPointer);
  window.addEventListener('blur', () => endPointer());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) endPointer();
  });
})();
