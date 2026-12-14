(() => {
  'use strict';
  let lastX = 50;
  let lastPlayer = null;
  let lastNear = null;
  let raf = 0;

  const findExploration = () => {
    const stage = document.querySelector('.exploration-stage, .scene-stage');
    const player = stage && stage.querySelector('.player-character');
    return stage && player ? { stage, player } : null;
  };

  const stopMotionLoop = () => {
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const updateSceneMotion = () => {
    raf = 0;
    if (document.hidden) return;
    const active = findExploration();
    if (!active) {
      lastPlayer = null;
      lastX = 50;
      lastNear = null;
      return;
    }

    const { stage, player } = active;
    const x = Number.parseFloat(player.style.left) || 50;
    const near = Boolean(stage.querySelector('.interact-prompt'));
    const playerChanged = player !== lastPlayer;
    const moved = Math.abs(x - lastX) > 0.015;

    if (playerChanged || moved) {
      const far = (50 - x) * 0.14;
      const mid = (50 - x) * 0.28;
      const nearPx = (50 - x) * 0.42;
      const region = stage.closest('.region-screen');
      const targets = region ? [stage, region] : [stage];
      for (const target of targets) {
        target.style.setProperty('--runner-progress', String((x - 50) / 50));
        target.style.setProperty('--parallax-far', `${far.toFixed(2)}px`);
        target.style.setProperty('--parallax-mid', `${mid.toFixed(2)}px`);
        target.style.setProperty('--parallax-near', `${nearPx.toFixed(2)}px`);
      }
      if (playerChanged) {
        lastPlayer = player;
        lastX = x;
      } else if (moved) {
        player.classList.toggle('facing-left', x < lastX);
        lastX = x;
      }
    }

    if (playerChanged || near !== lastNear) {
      player.classList.toggle('near-interaction', near);
      lastNear = near;
    }

    raf = window.requestAnimationFrame(updateSceneMotion);
  };

  const ensureMotionLoop = () => {
    if (document.hidden || raf) return;
    if (findExploration()) {
      raf = window.requestAnimationFrame(updateSceneMotion);
    }
  };

  const syncVisibility = () => {
    document.documentElement.classList.toggle('ec-tab-hidden', document.hidden);
    if (document.hidden) {
      stopMotionLoop();
    } else {
      ensureMotionLoop();
    }
  };

  const observeRoot = () => {
    const target = document.getElementById('root') || document.body;
    if (!target || typeof MutationObserver !== 'function') return;
    const observer = new MutationObserver(() => {
      if (!document.hidden && !raf && findExploration()) {
        ensureMotionLoop();
      }
    });
    observer.observe(target, { childList: true, subtree: true });
  };

  document.addEventListener('visibilitychange', syncVisibility, { passive: true });
  window.addEventListener('pagehide', stopMotionLoop, { passive: true });
  window.addEventListener('pageshow', ensureMotionLoop, { passive: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      observeRoot();
      syncVisibility();
    }, { once: true });
  } else {
    observeRoot();
    syncVisibility();
  }
})();
