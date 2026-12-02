/* Shared combat hitbox geometry for the main game and Chapter 4 Canvas runtime. */
(function (global) {
  'use strict';

  function rectOf(value) {
    if (!value) return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
    const left = Number(value.left ?? value.x ?? 0);
    const top = Number(value.top ?? value.y ?? 0);
    const width = Number(value.width ?? value.w ?? (Number(value.right) - left) ?? 0);
    const height = Number(value.height ?? value.h ?? (Number(value.bottom) - top) ?? 0);
    const right = Number(value.right ?? (left + width));
    const bottom = Number(value.bottom ?? (top + height));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  // Resolve facing from the live directional input at attack time. This closes
  // the one-frame gap between keydown and the next movement update.
  function resolveFacing(currentFacing = 1, leftPressed = false, rightPressed = false) {
    const left = !!leftPressed, right = !!rightPressed;
    if (left !== right) return left ? -1 : 1;
    return Number(currentFacing) < 0 ? -1 : 1;
  }

  // Creates an attack box in front of the actor only. `facing` follows the same
  // convention as the main game: +1 = right, -1 = left.
  function makeDirectionalBashHitbox(actorRect, facing = 1, reach = 145, height = 94) {
    const actor = rectOf(actorRect);
    const direction = Number(facing) < 0 ? -1 : 1;
    const r = Math.max(0, Number(reach) || 0);
    const h = Math.max(1, Number(height) || 1);
    return {
      x: direction > 0 ? actor.right - 8 : actor.left - r + 8,
      y: actor.top + (actor.height - h) / 2,
      w: r,
      h
    };
  }

  global.PrinceCombatHitboxes = Object.freeze({
    rectOf,
    resolveFacing,
    makeDirectionalBashHitbox
  });
})(window);
