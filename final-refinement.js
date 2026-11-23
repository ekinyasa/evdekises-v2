/**
 * EVDEKİ SES — FINAL REFINEMENT JAVASCRIPT
 * 1. Full-Viewport Superpower Carousel with True Seamless Infinite Loop (Variations A & B)
 * 2. Direction B Refined: Single-Open Accordion & Modals
 */

(function() {
  'use strict';

  // ══════════════════════════════════════════════════════════════════════
  // FULL-VIEWPORT SEAMLESS INFINITE CAROUSEL FACTORY
  // ══════════════════════════════════════════════════════════════════════
  function initSeamlessCarousel(cfg) {
    const section = document.getElementById(cfg.sectionId);
    const viewport = document.getElementById(cfg.viewportId);
    const track = document.getElementById(cfg.trackId);
    const btnPrev = document.getElementById(cfg.btnPrevId);
    const btnNext = document.getElementById(cfg.btnNextId);
    const progressBar = document.getElementById(cfg.progressBarId);
    const counter = document.getElementById(cfg.counterId);

    if (!viewport || !track) return;

    const originalCards = Array.from(track.children);
    const totalOriginal = originalCards.length; // 6 cards

    // Clone 2 cards at start, 2 cards at end for seamless looping
    const cloneStart1 = originalCards[totalOriginal - 2].cloneNode(true);
    const cloneStart2 = originalCards[totalOriginal - 1].cloneNode(true);
    cloneStart1.setAttribute('aria-hidden', 'true');
    cloneStart2.setAttribute('aria-hidden', 'true');
    cloneStart1.classList.add('is-clone');
    cloneStart2.classList.add('is-clone');

    const cloneEnd1 = originalCards[0].cloneNode(true);
    const cloneEnd2 = originalCards[1].cloneNode(true);
    cloneEnd1.setAttribute('aria-hidden', 'true');
    cloneEnd2.setAttribute('aria-hidden', 'true');
    cloneEnd1.classList.add('is-clone');
    cloneEnd2.classList.add('is-clone');

    track.insertBefore(cloneStart2, track.firstChild);
    track.insertBefore(cloneStart1, track.firstChild);
    track.appendChild(cloneEnd1);
    track.appendChild(cloneEnd2);

    const allCards = Array.from(track.children); // 10 cards total
    const offsetIndex = 2; // Real Card 0 is at index 2
    let currentPos = offsetIndex; // Starts at Card 0
    let isTransitioning = false;
    let autoplayTimer = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function getAlignLeft() {
      if (section) {
        const textBlock = section.querySelector('.final-testi-header-text');
        if (textBlock) {
          return Math.max(0, textBlock.getBoundingClientRect().left);
        }
        const container = section.querySelector('.final-container');
        if (container) {
          return Math.max(0, container.getBoundingClientRect().left);
        }
      }
      return 0;
    }

    function getCardOffset(pos) {
      if (!allCards[pos]) return 0;
      const card = allCards[pos];
      const cardLeft = card.offsetLeft;
      const alignLeft = getAlignLeft();
      return cardLeft - alignLeft;
    }

    function getRealIndex(pos) {
      let r = (pos - offsetIndex) % totalOriginal;
      if (r < 0) r += totalOriginal;
      return r;
    }

    function updateVisuals(pos) {
      const realIdx = getRealIndex(pos);

      allCards.forEach((card, idx) => {
        card.classList.toggle('is-active', idx === pos);
        card.classList.toggle('is-inactive', idx !== pos);
      });

      if (progressBar) {
        const percent = ((realIdx + 1) / totalOriginal) * 100;
        progressBar.style.width = `${percent}%`;
      }

      if (counter) {
        const cur = String(realIdx + 1).padStart(2, '0');
        const tot = String(totalOriginal).padStart(2, '0');
        counter.textContent = `${cur} / ${tot}`;
      }
    }

    function moveTo(pos, animated = true) {
      isTransitioning = animated;
      const offset = getCardOffset(pos);

      if (animated) {
        track.style.transition = 'transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1)';
      } else {
        track.style.transition = 'none';
      }

      track.style.transform = `translateX(-${offset}px)`;
      currentPos = pos;
      updateVisuals(pos);
    }

    // Handle seamless teleportation on transitionend
    track.addEventListener('transitionend', () => {
      isTransitioning = false;

      // Boundary wrap 6 -> 1: snap from end clone (index 8) to real Card 0 (index 2)
      if (currentPos >= totalOriginal + offsetIndex) {
        const snapPos = currentPos - totalOriginal;
        moveTo(snapPos, false);
      }
      // Boundary wrap 1 -> 6: snap from start clone (index 1) to real Card 5 (index 7)
      else if (currentPos < offsetIndex) {
        const snapPos = currentPos + totalOriginal;
        moveTo(snapPos, false);
      }
    });

    function goNext() {
      if (isTransitioning) return;
      moveTo(currentPos + 1, true);
    }

    function goPrev() {
      if (isTransitioning) return;
      moveTo(currentPos - 1, true);
    }

    if (btnNext) btnNext.addEventListener('click', () => { goNext(); resetAutoplay(); });
    if (btnPrev) btnPrev.addEventListener('click', () => { goPrev(); resetAutoplay(); });

    // Clicking an inactive card focuses it
    allCards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (idx !== currentPos && !isTransitioning) {
          moveTo(idx, true);
          resetAutoplay();
        }
      });
    });

    // Touch Swipe Handling
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDeltaX = 0;

    viewport.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchDeltaX = 0;
      stopAutoplay();
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const deltaX = currentX - touchStartX;
      const deltaY = currentY - touchStartY;

      if (Math.abs(deltaY) > Math.abs(deltaX)) return;
      touchDeltaX = deltaX;
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      const threshold = 40;
      if (touchDeltaX < -threshold) {
        goNext();
      } else if (touchDeltaX > threshold) {
        goPrev();
      }
      startAutoplay();
    }, { passive: true });

    // Autoplay Logic
    function startAutoplay() {
      if (prefersReducedMotion || autoplayTimer) return;
      autoplayTimer = setInterval(goNext, 6500);
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function resetAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    if (section) {
      section.addEventListener('mouseenter', stopAutoplay);
      section.addEventListener('mouseleave', startAutoplay);
      section.addEventListener('focusin', stopAutoplay);
      section.addEventListener('focusout', startAutoplay);
    }

    // Keyboard navigation
    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { goNext(); resetAutoplay(); }
      if (e.key === 'ArrowLeft') { goPrev(); resetAutoplay(); }
    });

    // Responsive Resize Alignment
    window.addEventListener('resize', () => {
      moveTo(currentPos, false);
    });

    // Initial Boot
    moveTo(offsetIndex, false);
    startAutoplay();
    setTimeout(() => moveTo(offsetIndex, false), 150);
  }

  // Initialize Carousel Variation A
  initSeamlessCarousel({
    sectionId: 'deneyimler-a',
    viewportId: 'finalCarouselViewportA',
    trackId: 'finalCarouselTrackA',
    btnPrevId: 'btnFinalPrevA',
    btnNextId: 'btnFinalNextA',
    progressBarId: 'finalProgressBarA',
    counterId: 'finalTestiCounterA'
  });

  // Initialize Carousel Variation B
  initSeamlessCarousel({
    sectionId: 'deneyimler-b',
    viewportId: 'finalCarouselViewportB',
    trackId: 'finalCarouselTrackB',
    btnPrevId: 'btnFinalPrevB',
    btnNextId: 'btnFinalNextB',
    progressBarId: 'finalProgressBarB',
    counterId: 'finalTestiCounterB'
  });

  // Fallback support if legacy IDs are present
  if (document.getElementById('finalCarouselViewport') && !document.getElementById('finalCarouselViewportA')) {
    initSeamlessCarousel({
      sectionId: 'deneyimler',
      viewportId: 'finalCarouselViewport',
      trackId: 'finalCarouselTrack',
      btnPrevId: 'btnFinalPrev',
      btnNextId: 'btnFinalNext',
      progressBarId: 'finalProgressBar',
      counterId: 'finalTestiCounter'
    });
  }

  // ══════════════════════════════════════════════════════════════════
  // ÖNEMLİ KATILIM KOŞULLARI MODAL
  // ══════════════════════════════════════════════════════════════════
  const modal = document.getElementById('conditionsModal');
  const btnOpen = document.getElementById('btnOpenConditionsModal');
  const btnClose = document.getElementById('btnCloseConditionsModal');
  const btnDismiss = document.getElementById('btnDismissConditionsModal');
  const backdrop = document.getElementById('conditionsModalBackdrop');

  function openConditionsModal(e) {
    if (e) e.preventDefault();
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (btnClose) btnClose.focus();
  }

  function closeConditionsModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (btnOpen) btnOpen.focus();
  }

  if (btnOpen) btnOpen.addEventListener('click', openConditionsModal);
  if (btnClose) btnClose.addEventListener('click', closeConditionsModal);
  if (btnDismiss) btnDismiss.addEventListener('click', closeConditionsModal);
  if (backdrop) backdrop.addEventListener('click', closeConditionsModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeConditionsModal();
    }
  });

})();
