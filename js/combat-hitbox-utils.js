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
    return { left, top, right, bottom, width: right-left, height: bottom-top };
  }
  function horizontalGap(a, b) {
    const A = rectOf(a), B = rectOf(b);
    return Math.max(0, B.left - A.right, A.left - B.right);
  }
  function verticalGap(a, b) {
    const A = rectOf(a), B = rectOf(b);
    return Math.max(0, B.top - A.bottom, A.top - B.bottom);
  }
  function withinSymmetricBashRange(actorRect, targetRect, reach, verticalTolerance = 18) {
    const maxReach = Math.max(0, Number(reach) || 0);
    const maxVerticalGap = Math.max(0, Number(verticalTolerance) || 0);
    // Deliberately does not read either actor's facing direction. X shield-bash
    // is a close-range sweep and must hit a live enemy on either side.
    return horizontalGap(actorRect, targetRect) <= maxReach
      && verticalGap(actorRect, targetRect) <= maxVerticalGap;
  }
  function makeSymmetricBashHitbox(heroRect, reach = 145, height = 94) {
    const hero = rectOf(heroRect);
    const r = Math.max(0, Number(reach) || 0);
    const h = Math.max(1, Number(height) || 1);
    const centerX = (hero.left + hero.right) / 2;
    const centerY = (hero.top + hero.bottom) / 2;
    return { x: centerX - r, y: centerY - h / 2, w: r * 2, h };
  }
  global.PrinceCombatHitboxes = Object.freeze({ rectOf, horizontalGap, verticalGap, withinSymmetricBashRange, makeSymmetricBashHitbox });
})(window);
