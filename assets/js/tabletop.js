/**
 * GDesign Studio Tabletop Scroll Choreography & Live Preview Controls.
 * Runs exclusively on the tabletop homepage (index.html).
 * Degrades cleanly to a full-content static tabletop layout without JS,
 * on tablet/mobile viewports (< 1024px), or when prefers-reduced-motion is active.
 */
(function () {
  'use strict';

  const world = document.getElementById('tabletop-world');
  if (!world) return;

  const track = world.querySelector('.tabletop-track');
  const laptop = document.getElementById('studio-laptop');
  const activateBtn = document.getElementById('laptop-activate-btn');
  const exitBtn = document.getElementById('laptop-exit-btn');
  const shieldBtn = document.getElementById('laptop-interaction-shield');
  const previewFrame = document.getElementById('tabletop-preview-frame');
  const chapterRail = document.getElementById('desk-chapter-rail');
  const chapterPips = chapterRail ? Array.from(chapterRail.querySelectorAll('.chapter-pip')) : [];
  const jumpLinks = Array.from(world.querySelectorAll('[data-chapter-target]'));

  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Scroll targets for the 5 chapters in choreographed mode
  const CHAPTER_PROGRESS = [0.02, 0.23, 0.41, 0.63, 0.96];

  let isChoreographed = false;
  let rafId = null;
  let currentProgress = 0;

  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
  const seg = (p, start, end) => (end === start ? (p >= end ? 1 : 0) : clamp((p - start) / (end - start), 0, 1));
  const smooth = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  function setProp(name, value) {
    world.style.setProperty(name, value);
  }

  function setPreviewActive(active, restoreFocus = false) {
    if (!laptop) return;
    const next = Boolean(active);
    laptop.classList.toggle('is-preview-active', next);
    if (activateBtn) activateBtn.setAttribute('aria-pressed', String(next));
    if (shieldBtn) {
      shieldBtn.setAttribute('aria-hidden', String(next));
      shieldBtn.tabIndex = next ? -1 : 0;
    }
    if (next && previewFrame) {
      try {
        previewFrame.focus();
      } catch (_) {
        /* Ignore focus errors if iframe is still initializing */
      }
    } else if (!next && restoreFocus && activateBtn) {
      activateBtn.focus();
    }
  }

  function updateActiveChapterPip(p) {
    if (!chapterPips.length) return;
    let activeIndex = 0;
    if (p >= 0.84) activeIndex = 4;
    else if (p >= 0.53) activeIndex = 3;
    else if (p >= 0.30) activeIndex = 2;
    else if (p >= 0.14) activeIndex = 1;

    chapterPips.forEach((pip, index) => {
      const active = index === activeIndex;
      pip.classList.toggle('is-active', active);
      if (active) pip.setAttribute('aria-current', 'step');
      else pip.removeAttribute('aria-current');
    });
  }

  function renderChoreography(p) {
    currentProgress = p;

    // 1. Subtle Camera Framing (remains grounded on the continuous table)
    const camIn = smooth(seg(p, 0.12, 0.32));
    const camOut = smooth(seg(p, 0.50, 0.62));
    const camFinal = smooth(seg(p, 0.84, 0.96));
    const camScale = lerp(0.96, 1.03, camIn) - 0.04 * camOut + 0.01 * camFinal;
    const camX = -16 * smooth(seg(p, 0.52, 0.64)) + 10 * camFinal;
    const camY = -6 * camIn + 6 * camOut;
    setProp('--cam-scale', camScale.toFixed(4));
    setProp('--cam-x', `${camX.toFixed(1)}px`);
    setProp('--cam-y', `${camY.toFixed(1)}px`);

    // 2. Chapter 1: Welcome Sheet
    const welcomeExit = smooth(seg(p, 0.08, 0.24));
    const welcomeX = lerp(18, -8, welcomeExit);
    const welcomeY = lerp(-1, -18, welcomeExit);
    const welcomeRot = lerp(-1.2, -4.5, welcomeExit);
    const welcomeOp = 1 - smooth(seg(p, 0.10, 0.22));
    setProp('--welcome-x', `${welcomeX.toFixed(2)}vw`);
    setProp('--welcome-y', `${welcomeY.toFixed(2)}vh`);
    setProp('--welcome-rot', `${welcomeRot.toFixed(2)}deg`);
    setProp('--welcome-scale', lerp(1, 0.92, welcomeExit).toFixed(3));
    setProp('--welcome-op', welcomeOp.toFixed(3));
    setProp('--welcome-pe', welcomeOp > 0.15 ? 'auto' : 'none');

    // 3. Chapters 2 & 3 & 4-5: Studio Laptop Choreography
    const openMove = smooth(seg(p, 0.12, 0.30));
    const closeMove = smooth(seg(p, 0.52, 0.65));
    const settleFinal = smooth(seg(p, 0.82, 0.95));

    // Lid hinge rotation: closed (-125deg) -> open (0deg) -> closed (-125deg)
    const lidOpen = smooth(seg(p, 0.15, 0.31));
    const lidClose = smooth(seg(p, 0.51, 0.61));
    const lidAmount = lidOpen * (1 - lidClose);
    const lidDeg = lerp(-125, 0, lidAmount);
    const lidOuterOp = clamp(1 - seg(lidAmount, 0.22, 0.42), 0, 1);
    const lidInnerOp = clamp(seg(lidAmount, 0.35, 0.58), 0, 1);

    // Position across chapters
    let laptopX = lerp(-24, 0, openMove);
    let laptopY = lerp(2, 0, openMove);
    let laptopScale = lerp(0.66, 0.94, openMove);
    let laptopTilt = lerp(10, 2, openMove);
    let baseTilt = lerp(64, 50, openMove);

    if (p > 0.50) {
      laptopX = lerp(0, -37, closeMove);
      laptopY = lerp(0, -21, closeMove) + lerp(0, 17, settleFinal);
      laptopScale = lerp(0.94, 0.44, closeMove) + lerp(0, 0.04, settleFinal);
      laptopTilt = lerp(2, 10, closeMove);
      baseTilt = lerp(50, 64, closeMove);
    }

    const noteOp = smooth(seg(p, 0.24, 0.33)) * (1 - smooth(seg(p, 0.50, 0.57)));
    setProp('--laptop-x', `${laptopX.toFixed(2)}vw`);
    setProp('--laptop-y', `${laptopY.toFixed(2)}vh`);
    setProp('--laptop-scale', laptopScale.toFixed(3));
    setProp('--laptop-tilt', `${laptopTilt.toFixed(2)}deg`);
    setProp('--base-tilt', `${baseTilt.toFixed(2)}deg`);
    setProp('--lid-deg', `${lidDeg.toFixed(2)}deg`);
    setProp('--lid-outer-op', lidOuterOp.toFixed(3));
    setProp('--lid-inner-op', lidInnerOp.toFixed(3));
    setProp('--laptop-z', lidAmount > 0.5 ? '16' : '10');
    setProp('--note-op', noteOp.toFixed(3));
    setProp('--note-x', `${lerp(-18, 0, noteOp).toFixed(1)}px`);
    setProp('--note-pe', noteOp > 0.2 ? 'auto' : 'none');

    if (laptop) {
      laptop.dataset.laptopState = lidAmount > 0.65 ? 'open' : 'closed';
      if (lidAmount < 0.75 && laptop.classList.contains('is-preview-active')) {
        setPreviewActive(false, false);
      }
    }

    // 4A. Studio Dossier ("Was GDesign ist")
    const dossierIn = smooth(seg(p, 0.55, 0.64));
    const dossierOut = smooth(seg(p, 0.69, 0.77));
    const dossierOp = dossierIn * (1 - dossierOut);
    setProp('--dossier-op', dossierOp.toFixed(3));
    setProp('--dossier-pe', dossierOp > 0.2 ? 'auto' : 'none');
    setProp('--dossier-x', `${lerp(-14, -18, dossierOut).toFixed(2)}vw`);
    setProp('--dossier-y', `${lerp(22, 10, dossierIn) - 24 * dossierOut}vh`);
    setProp('--dossier-rot', `${lerp(-2.5, -1.2, dossierIn).toFixed(2)}deg`);
    setProp('--dossier-scale', lerp(0.92, 1, dossierIn).toFixed(3));

    // 4B. Material Swatch Fan ("Warum GDesign")
    const swatchIn = smooth(seg(p, 0.57, 0.66));
    const swatchOut = smooth(seg(p, 0.70, 0.78));
    const swatchOp = swatchIn * (1 - swatchOut);
    setProp('--swatches-op', swatchOp.toFixed(3));
    setProp('--swatches-pe', swatchOp > 0.2 ? 'auto' : 'none');
    setProp('--swatches-x', `${lerp(22, 18, swatchIn) + 6 * swatchOut}vw`);
    setProp('--swatches-y', `${lerp(18, 2, swatchIn) - 22 * swatchOut}vh`);
    setProp('--swatches-rot', `${lerp(2.4, 0.9, swatchIn).toFixed(2)}deg`);
    setProp('--swatches-scale', lerp(0.92, 1, swatchIn).toFixed(3));

    // 4C. Drafting Process Sheet ("Wie wir arbeiten")
    const processIn = smooth(seg(p, 0.71, 0.80));
    const processOut = smooth(seg(p, 0.84, 0.91));
    const processOp = processIn * (1 - processOut);
    setProp('--process-op', processOp.toFixed(3));
    setProp('--process-pe', processOp > 0.2 ? 'auto' : 'none');
    setProp('--process-x', `${lerp(14, 6, processIn) - 6 * processOut}vw`);
    setProp('--process-y', `${lerp(18, 0, processIn) - 20 * processOut}vh`);
    setProp('--process-rot', `${lerp(-1.5, -0.5, processIn).toFixed(2)}deg`);
    setProp('--process-scale', lerp(0.94, 1, processIn).toFixed(3));

    // 5. Studio Invitation Card & On-Table Desk Index
    const inviteIn = smooth(seg(p, 0.85, 0.94));
    setProp('--invite-op', inviteIn.toFixed(3));
    setProp('--invite-pe', inviteIn > 0.2 ? 'auto' : 'none');
    setProp('--invite-x', `${lerp(12, 7, inviteIn).toFixed(2)}vw`);
    setProp('--invite-y', `${lerp(14, 0, inviteIn).toFixed(2)}vh`);
    setProp('--invite-scale', lerp(0.94, 1, inviteIn).toFixed(3));

    updateActiveChapterPip(p);
  }

  function computeScrollProgress() {
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 88;
    const viewportHeight = Math.max(1, window.innerHeight - headerHeight);
    const scrollable = Math.max(1, rect.height - viewportHeight);
    const scrolled = headerHeight - rect.top;
    return clamp(scrolled / scrollable, 0, 1);
  }

  function scheduleUpdate() {
    if (!isChoreographed || rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      renderChoreography(computeScrollProgress());
    });
  }

  function scrollToChapter(chapterIndex) {
    if (!track || !isChoreographed) return;
    const targetP = CHAPTER_PROGRESS[chapterIndex] ?? 0;
    const rect = track.getBoundingClientRect();
    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 88;
    const trackTopDoc = window.scrollY + rect.top;
    const viewportHeight = Math.max(1, window.innerHeight - headerHeight);
    const scrollable = Math.max(1, rect.height - viewportHeight);
    const targetY = Math.max(0, trackTopDoc - headerHeight + targetP * scrollable);

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  function syncMode() {
    const shouldChoreograph = desktopQuery.matches && !reducedMotionQuery.matches;
    if (shouldChoreograph === isChoreographed) {
      if (isChoreographed) renderChoreography(computeScrollProgress());
      return;
    }

    isChoreographed = shouldChoreograph;
    world.classList.toggle('is-choreographed', isChoreographed);

    if (isChoreographed) {
      renderChoreography(computeScrollProgress());
    } else {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (laptop) laptop.dataset.laptopState = 'open';
    }
  }

  // Event bindings
  if (activateBtn) {
    activateBtn.addEventListener('click', () => {
      const currentlyActive = laptop && laptop.classList.contains('is-preview-active');
      if (currentlyActive) {
        setPreviewActive(false, false);
        return;
      }
      if (isChoreographed && (currentProgress < 0.30 || currentProgress > 0.50)) {
        scrollToChapter(2);
      }
      setPreviewActive(true, false);
    });
  }

  if (shieldBtn) {
    shieldBtn.addEventListener('click', () => {
      if (isChoreographed && (currentProgress < 0.30 || currentProgress > 0.50)) {
        scrollToChapter(2);
      }
      setPreviewActive(true, false);
    });
  }

  if (exitBtn) {
    exitBtn.addEventListener('click', () => setPreviewActive(false, true));
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && laptop && laptop.classList.contains('is-preview-active')) {
      setPreviewActive(false, true);
    }
  });

  chapterPips.forEach((pip, index) => {
    pip.addEventListener('click', () => scrollToChapter(index));
  });

  jumpLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!isChoreographed) return;
      const targetIndex = Number.parseInt(link.getAttribute('data-chapter-target') || '0', 10);
      if (!Number.isNaN(targetIndex)) {
        event.preventDefault();
        scrollToChapter(targetIndex);
      }
    });
  });

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });

  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', syncMode);
    reducedMotionQuery.addEventListener('change', syncMode);
  }

  syncMode();
})();
