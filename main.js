// ═══════════════════════════════════════════════════════════════
// EVDEKİ SES — MAIN JAVASCRIPT
// Natural browser scroll, header dynamics, journey tracker, modal FAQ system
// ═══════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  // Prevent Safari from restoring stale scroll positions on reload
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  // Mobile detection for Dynamic Viewport & Universal Mobile Snap Engine
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
                (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isMobile = window.innerWidth <= 768;
  if (isIOS) {
    document.documentElement.classList.add('is-ios');
  }
  if (isMobile) {
    document.documentElement.classList.add('is-mobile');
    if (isIOS) {
      document.documentElement.classList.add('is-ios-mobile');
    }

    // Ensure mobile source images are cleanly loaded on mobile devices
    const conceptualImg = document.querySelector('.conceptual-photo');
    if (conceptualImg) {
      conceptualImg.src = `${window.EVDEKI_SES_ASSET_BASE || ''}assets/scene-07-mobile.webp`;
    }

    // Pre-decode section background images so zero pop-in occurs on first slide
    document.querySelectorAll(
      '.recognition-photo, .editorial-photo, .encounter-photo, .conceptual-photo, .journey-slide-photo, .program-ritim-photo, .nilufer-photo'
    ).forEach(img => {
      if (img.decode) img.decode().catch(() => {});
    });
  }

  const header = document.getElementById('siteHeader');
  const mainContainer = document.querySelector('main');

  // Header state on scroll with requestAnimationFrame for buttery performance
  let ticking = false;
  const SCROLL_THRESHOLD = 90;

  // Universal Section Array for Edge Peeking Prevention across all 15 sections
  const snapSections = Array.from(document.querySelectorAll(
    '.hero-frame-wrapper, .scene-hero-continuation, .scene-recognition, .scene-method, .scene-inside-world, .scene-encounter, .scene-conceptual, .journey-carousel-wrapper, .scene-program-timeline, .scene-program-ritim, .scene-fit, .scene-nilufer, .scene-testimonials, .scene-faq-section, .scene-practical'
  ));
  window.snapSections = snapSections;

  if (isMobile) {
    snapSections.forEach(sec => sec.classList.remove('is-section-hidden'));
  }

  const journeyWrapper = document.getElementById('journeyCarouselWrapper');
  if (journeyWrapper) {
    journeyWrapper.classList.remove('is-section-hidden');
  }
  const heroSection = document.getElementById('hero');
  const weekSections = document.querySelectorAll('.scene-journey-week');
  const lightSurfaceSections = document.querySelectorAll('[data-slide-theme="light"]');
  const journeyTracker = document.getElementById('journeyTracker');
  const trackerLinks = document.querySelectorAll('.tracker-link');

  // ══════════════════════════════════════════════════════════════════════
  // 🎛️ BÖLÜM VE EKRAN BOYUTU BAZLI PARALAKS AYARLARI (SIFIRLANDI)
  // Tüm ekran boyutlarında paralaks katsayıları sıfırlandı (hiz: 0, size: 1)
  // ══════════════════════════════════════════════════════════════════════
  window.EVDEKISES_PARALLAX_CONFIG = {
    desktop: {
      hero:         { hiz: 0, size: 1 },
      tanima:       { hiz: 0, size: 1 },
      icDunya:      { hiz: 0, size: 1 },
      karsilasma:   { hiz: 0, size: 1 },
      kavramsal:    { hiz: 0, size: 1 },
      hafta0:       { hiz: 0, size: 1 },
      hafta1:       { hiz: 0, size: 1 },
      hafta2:       { hiz: 0, size: 1 },
      hafta3:       { hiz: 0, size: 1 },
      hafta4:       { hiz: 0, size: 1 },
      hafta5:       { hiz: 0, size: 1 },
      hafta6:       { hiz: 0, size: 1 },
      programRitim: { hiz: 0, size: 1 },
      nilufer:      { hiz: 0, size: 1 }
    },
    tablet: {
      hero:         { hiz: 0, size: 1 },
      tanima:       { hiz: 0, size: 1 },
      icDunya:      { hiz: 0, size: 1 },
      karsilasma:   { hiz: 0, size: 1 },
      kavramsal:    { hiz: 0, size: 1 },
      hafta0:       { hiz: 0, size: 1 },
      hafta1:       { hiz: 0, size: 1 },
      hafta2:       { hiz: 0, size: 1 },
      hafta3:       { hiz: 0, size: 1 },
      hafta4:       { hiz: 0, size: 1 },
      hafta5:       { hiz: 0, size: 1 },
      hafta6:       { hiz: 0, size: 1 },
      programRitim: { hiz: 0, size: 1 },
      nilufer:      { hiz: 0, size: 1 }
    },
    mobile: {
      hero:         { hiz: 0, size: 1 },
      tanima:       { hiz: 0, size: 1 },
      icDunya:      { hiz: 0, size: 1 },
      karsilasma:   { hiz: 0, size: 1 },
      kavramsal:    { hiz: 0, size: 1 },
      hafta0:       { hiz: 0, size: 1 },
      hafta1:       { hiz: 0, size: 1 },
      hafta2:       { hiz: 0, size: 1 },
      hafta3:       { hiz: 0, size: 1 },
      hafta4:       { hiz: 0, size: 1 },
      hafta5:       { hiz: 0, size: 1 },
      hafta6:       { hiz: 0, size: 1 },
      programRitim: { hiz: 0, size: 1 },
      nilufer:      { hiz: 0, size: 1 }
    }
  };

  const updateJourneyParallax = () => {
    // Paralaks ayarları kullanıcı talebiyle tamamen sıfırlandı — scroll thrashing engellendi
  };

  // Tüm paralaks görsellerini temiz başlangıç pozisyonuna getir
  const parallaxPhotos = document.querySelectorAll(
    '.hero-photo-picture, .recognition-photo, .editorial-photo, .encounter-photo, .conceptual-photo, .program-ritim-photo, .nilufer-photo-picture, .journey-slide-photo'
  );
  parallaxPhotos.forEach(p => {
    p.style.transform = '';
  });

  // ═══════════════════════════════════════════════════════════
  // FLOATING LIVE CHAT VISIBILITY SYSTEM
  // Visible strictly from 6 Hafta 00 (#hafta-0) through Nilüfer (#nilufer)
  // ═══════════════════════════════════════════════════════════
  const liveChatAnchor = document.getElementById('liveChatAnchor');
  const liveChatBtn = document.getElementById('liveChatBtn');

  const eligibleChatSectionIds = new Set([
    'hafta-0', 'hafta-1', 'hafta-2', 'hafta-3', 'hafta-4', 'hafta-5', 'hafta-6',
    'program', 'program-ritim',
    'uygunluk',
    'nilufer'
  ]);

  function updateChatVisibilityFast(scrollY) {
    if (!liveChatAnchor) return;
    const viewMid = scrollY + window.innerHeight / 2;

    let currentSectionId = null;
    const allSecs = cachedMetrics.allSectionIds;
    for (let i = 0; i < allSecs.length; i++) {
      if (viewMid >= allSecs[i].top && viewMid <= allSecs[i].bottom) {
        currentSectionId = allSecs[i].id;
        break;
      }
    }

    const isMobile = window.innerWidth <= 768;
    const isCarouselSection = currentSectionId && currentSectionId.startsWith('hafta-');
    if (currentSectionId && eligibleChatSectionIds.has(currentSectionId) && !(isMobile && isCarouselSection)) {
      if (!liveChatAnchor.classList.contains('is-visible')) {
        liveChatAnchor.classList.add('is-visible');
        liveChatAnchor.setAttribute('aria-hidden', 'false');
        if (liveChatBtn) liveChatBtn.setAttribute('tabindex', '0');
      }

      // Check if chat anchor is over a light surface using pre-cached metrics (Zero DOM queries)
      const chatTargetY = scrollY + window.innerHeight - 50;
      let chatOnLight = false;
      for (let i = 0; i < cachedMetrics.lightSections.length; i++) {
        const item = cachedMetrics.lightSections[i];
        if (item.top <= chatTargetY && item.bottom >= chatTargetY) {
          chatOnLight = true;
          break;
        }
      }

      if (chatOnLight) {
        if (!liveChatAnchor.classList.contains('is-on-light')) liveChatAnchor.classList.add('is-on-light');
      } else {
        if (liveChatAnchor.classList.contains('is-on-light')) liveChatAnchor.classList.remove('is-on-light');
      }
    } else {
      if (liveChatAnchor.classList.contains('is-visible')) {
        liveChatAnchor.classList.remove('is-visible');
        liveChatAnchor.setAttribute('aria-hidden', 'true');
        if (liveChatBtn) liveChatBtn.setAttribute('tabindex', '-1');
      }
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // HIGH-PERFORMANCE PRE-CACHED LAYOUT STORE
  // Eliminates 25+ synchronous getBoundingClientRect() / offsetTop calls
  // per frame. Zero Forced Layout Reflows (Layout Thrashing) during scroll.
  // ══════════════════════════════════════════════════════════════════════
  const cachedMetrics = {
    snapSections: [],
    hero: null,
    specificSections: [],
    weekSections: [],
    lightSections: [],
    journeyWrapper: null,
    allSectionIds: []
  };

  const measureLayout = () => {
    const vh = window.innerHeight;
    cachedMetrics.snapSections = snapSections.map(sec => ({
      el: sec,
      top: sec.offsetTop,
      height: sec.offsetHeight,
      bottom: sec.offsetTop + sec.offsetHeight,
      isTall: sec.offsetHeight > vh + 20 || sec.classList.contains('scene-conceptual') || sec.classList.contains('scene-program-timeline') || sec.classList.contains('scene-faq-section')
    }));

    if (heroSection) {
      cachedMetrics.hero = {
        top: heroSection.offsetTop,
        bottom: heroSection.offsetTop + heroSection.offsetHeight
      };
    }

    const specificSectionsDef = [
      { id: 'recognition', key: 'sect-3' },
      { id: 'inside-world', key: 'sect-5' },
      { id: 'encounter', key: 'sect-6' },
      { id: 'conceptual-scene', key: 'sect-7' },
      { id: 'program-ritim', key: 'program-ritim' },
      { id: 'nilufer', key: 'nilufer' }
    ];
    cachedMetrics.specificSections = specificSectionsDef.map(item => {
      const el = document.getElementById(item.id);
      return el ? { el, key: item.key, top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight } : null;
    }).filter(Boolean);

    cachedMetrics.weekSections = Array.from(weekSections).map(sec => ({
      el: sec,
      id: sec.id || 'journey',
      top: sec.offsetTop,
      bottom: sec.offsetTop + sec.offsetHeight
    }));

    cachedMetrics.lightSections = Array.from(lightSurfaceSections).map(sec => ({
      el: sec,
      top: sec.offsetTop,
      bottom: sec.offsetTop + sec.offsetHeight
    }));

    if (journeyWrapper) {
      cachedMetrics.journeyWrapper = {
        top: journeyWrapper.offsetTop,
        bottom: journeyWrapper.offsetTop + journeyWrapper.offsetHeight
      };
    }

    const allSecEls = document.querySelectorAll('section[id]');
    cachedMetrics.allSectionIds = Array.from(allSecEls).map(sec => ({
      id: sec.id,
      top: sec.offsetTop,
      bottom: sec.offsetTop + sec.offsetHeight
    }));
  };

  measureLayout();
  window.addEventListener('load', measureLayout, { passive: true });
  window.addEventListener('resize', () => {
    measureLayout();
    if (!document.documentElement.classList.contains('is-mobile')) {
      handleScroll();
    }
  }, { passive: true });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      measureLayout();
      if (!document.documentElement.classList.contains('is-mobile')) {
        handleScroll();
      }
    }, 150);
  }, { passive: true });

  let isUserInteracting = false;
  let scrollSettleTimeout = null;

  const handleScroll = () => {
    if (!header) return;
    if (document.documentElement.classList.contains('is-mobile')) return;
    const currentScrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight;
    const snapData = cachedMetrics.snapSections;
    let activeIdx = 0;

    // 1. Smooth Universal Section Isolation
    if (snapData.length > 0) {
      const viewCenter = currentScrollY + vh * 0.5;

      for (let i = 0; i < snapData.length; i++) {
        const item = snapData[i];
        if (viewCenter >= item.top && viewCenter < item.bottom) {
          activeIdx = i;
          break;
        }
      }

      const activeItem = snapData[activeIdx];
      const activeTop = activeItem.top;
      const activeBottom = activeItem.top + activeItem.height - vh;
      const isTall = activeItem.isTall;

      // Settle detection: allows 50px tolerance for dynamic mobile browser chrome (address bar)
      const atTop = Math.abs(currentScrollY - activeTop) <= 50;
      const atBottom = isTall && Math.abs(currentScrollY - activeBottom) <= 50;
      const inMiddle = isTall && (currentScrollY > activeTop + 50 && currentScrollY < activeBottom - 50);
      const isSettled = !isUserInteracting && (!isTall ? atTop : (atTop || inMiddle));

      for (let i = 0; i < snapData.length; i++) {
        const sec = snapData[i].el;
        if (i === activeIdx) {
          if (sec.classList.contains('is-section-hidden')) {
            sec.classList.remove('is-section-hidden');
          }
        } else if (isTall) {
          if (inMiddle) {
            // Inside tall section (reading content), adjacent sections are hidden
            if (!sec.classList.contains('is-section-hidden')) sec.classList.add('is-section-hidden');
          } else if (atTop) {
            if (i === activeIdx - 1 && !sec.classList.contains('is-section-hidden')) sec.classList.add('is-section-hidden');
            if (i === activeIdx + 1 && sec.classList.contains('is-section-hidden')) sec.classList.remove('is-section-hidden');
          } else if (atBottom) {
            // At bottom of tall section, next section MUST be visible for smooth swipe
            if (i === activeIdx + 1 && sec.classList.contains('is-section-hidden')) sec.classList.remove('is-section-hidden');
            if (i < activeIdx && !sec.classList.contains('is-section-hidden')) sec.classList.add('is-section-hidden');
          } else {
            if (i === activeIdx - 1 || i === activeIdx + 1) {
              if (sec.classList.contains('is-section-hidden')) sec.classList.remove('is-section-hidden');
            }
          }
        } else if (isSettled && (i === activeIdx - 1 || i === activeIdx + 1)) {
          // At rest: isolate neighbors to prevent desktop/mobile edge peeking
          if (!sec.classList.contains('is-section-hidden')) {
            sec.classList.add('is-section-hidden');
          }
        } else if (!isSettled && (i === activeIdx - 1 || i === activeIdx + 1)) {
          // In motion: reveal immediate neighbors immediately
          if (sec.classList.contains('is-section-hidden')) {
            sec.classList.remove('is-section-hidden');
          }
        } else {
          // Distant sections are always hidden
          if (!sec.classList.contains('is-section-hidden')) {
            sec.classList.add('is-section-hidden');
          }
        }
      }
    }

    // 2. Hero Header State (Pure Arithmetic using cached values)
    if (cachedMetrics.hero) {
      const heroTop = cachedMetrics.hero.top - currentScrollY;
      const heroBottom = cachedMetrics.hero.bottom - currentScrollY;
      const checkY = 28;
      if (heroTop <= checkY && heroBottom >= checkY) {
        if (!header.classList.contains('is-on-hero')) header.classList.add('is-on-hero');
      } else {
        if (header.classList.contains('is-on-hero')) header.classList.remove('is-on-hero');
      }
    }

    // 3. Header Theme & Material Adaptation (Pure Arithmetic using cached values)
    if (currentScrollY > SCROLL_THRESHOLD) {
      if (!header.classList.contains('is-scrolled')) {
        header.classList.add('is-scrolled');
      }

      const headerTargetY = currentScrollY + 41;
      let activeSectionKey = null;

      // Check specific dark sections first
      for (let i = 0; i < cachedMetrics.specificSections.length; i++) {
        const item = cachedMetrics.specificSections[i];
        if (item.top <= headerTargetY && item.bottom >= headerTargetY) {
          activeSectionKey = item.key;
          break;
        }
      }

      // Check journey slides if not matched yet
      let isJourneyActive = false;
      if (!activeSectionKey) {
        for (let i = 0; i < cachedMetrics.weekSections.length; i++) {
          const item = cachedMetrics.weekSections[i];
          if (item.top <= headerTargetY && item.bottom >= headerTargetY) {
            activeSectionKey = item.id || 'journey';
            isJourneyActive = true;
            break;
          }
        }
      }

      let onLight = false;
      if (!activeSectionKey) {
        for (let i = 0; i < cachedMetrics.lightSections.length; i++) {
          const item = cachedMetrics.lightSections[i];
          if (item.top <= headerTargetY && item.bottom >= headerTargetY) {
            onLight = true;
            activeSectionKey = 'light';
            break;
          }
        }
      }

      const sectionKeys = [
        'sect-3', 'sect-5', 'sect-6', 'sect-7', 'journey',
        'hafta-0', 'hafta-1', 'hafta-2', 'hafta-3', 'hafta-4', 'hafta-5', 'hafta-6',
        'program-ritim', 'nilufer'
      ];
      for (let i = 0; i < sectionKeys.length; i++) {
        const cls = 'is-on-' + sectionKeys[i];
        if (activeSectionKey === sectionKeys[i] || (sectionKeys[i] === 'journey' && isJourneyActive)) {
          if (!header.classList.contains(cls)) header.classList.add(cls);
        } else {
          if (header.classList.contains(cls)) header.classList.remove(cls);
        }
      }

      if (onLight) {
        if (!header.classList.contains('is-on-light')) header.classList.add('is-on-light');
      } else {
        if (header.classList.contains('is-on-light')) header.classList.remove('is-on-light');
      }

      if (activeSectionKey) {
        header.setAttribute('data-active-section', activeSectionKey);
      } else {
        header.removeAttribute('data-active-section');
      }
    } else {
      if (header.classList.contains('is-scrolled')) {
        header.classList.remove('is-scrolled');
      }
      if (header.classList.contains('is-on-light')) {
        header.classList.remove('is-on-light');
      }
      const sectionKeys = [
        'sect-3', 'sect-5', 'sect-6', 'sect-7', 'journey',
        'hafta-0', 'hafta-1', 'hafta-2', 'hafta-3', 'hafta-4', 'hafta-5', 'hafta-6',
        'program-ritim', 'nilufer'
      ];
      for (let i = 0; i < sectionKeys.length; i++) {
        header.classList.remove('is-on-' + sectionKeys[i]);
      }
      header.removeAttribute('data-active-section');
    }

    // 4. Dark Surface Theme adaptation (Deep Black for Journey, Nilüfer, and other dark sections)
    const activeSecEl = snapData[activeIdx] ? snapData[activeIdx].el : null;
    let isDarkActive = false;
    if (activeSecEl) {
      const isDarkSlide = activeSecEl.getAttribute('data-slide-theme') === 'dark';
      const isJourney = activeSecEl.classList.contains('journey-carousel-wrapper');
      const isNilufer = activeSecEl.classList.contains('scene-nilufer');
      isDarkActive = isDarkSlide || isJourney || isNilufer;
    }

    const metaTheme = document.getElementById('metaThemeColor');
    if (isDarkActive) {
      if (!document.documentElement.classList.contains('is-theme-journey')) {
        document.documentElement.classList.add('is-theme-journey');
      }
      if (!document.documentElement.classList.contains('is-theme-dark-surface')) {
        document.documentElement.classList.add('is-theme-dark-surface');
      }
      if (metaTheme) metaTheme.setAttribute('content', '#080A0C');
    } else {
      if (document.documentElement.classList.contains('is-theme-journey')) {
        document.documentElement.classList.remove('is-theme-journey');
      }
      if (document.documentElement.classList.contains('is-theme-dark-surface')) {
        document.documentElement.classList.remove('is-theme-dark-surface');
      }
      if (metaTheme) metaTheme.setAttribute('content', '#ffffff');
    }

    // 5. Floating Live Chat Visibility (Updated via cached metrics)
    updateChatVisibilityFast(currentScrollY);

    updateJourneyParallax();

    ticking = false;
  };

  // ═══════════════════════════════════════════════════════════
  // CONTAINER-BASED MOBILE SECTION ENGINE (From Proven Prototype)
  // Master viewport stays fixed at 0; hardware-accelerated CSS
  // translate3d transforms move full 100dvh sections seamlessly.
  // Tall sections (6 & 8) scroll natively inside their boundary.
  // ═══════════════════════════════════════════════════════════
  let mobileActiveIndex = 0;
  window.mobileActiveIndex = 0;
  let isMobileTransitioning = false;

  const isInteractiveTarget = (el) => {
    if (!el || typeof el.closest !== 'function') return false;
    return !!el.closest('a, button, summary, details, input, select, textarea, label, [role="button"], .faq-modal-overlay, .legal-modal-overlay, .cookie-pref-modal, .cookie-banner, .site-header, .mobile-menu-toggle, .faq-accordion-header, [data-open-faq], [data-open-checkout], [data-faq-filter], .final-testi-btn, .journey-dot, .journey-arrow, .journey-mobile-advance-btn');
  };

  const updateMobileHeaderAndTheme = (idx) => {
    if (!header || !snapSections[idx]) return;
    const curSec = snapSections[idx];

    // 1. Hero vs Scrolled
    if (idx === 0) {
      header.classList.add('is-on-hero');
      header.classList.remove('is-scrolled');
    } else {
      header.classList.remove('is-on-hero');
      header.classList.add('is-scrolled');
    }

    // 2. Theme Light / Dark
    const isDarkSlide = !curSec.classList.contains('scene-program-ritim') && (
                        curSec.getAttribute('data-slide-theme') === 'dark' ||
                        curSec.classList.contains('journey-carousel-wrapper') ||
                        curSec.classList.contains('scene-nilufer') ||
                        curSec.classList.contains('scene-conceptual') ||
                        curSec.classList.contains('scene-recognition') ||
                        curSec.classList.contains('scene-encounter') ||
                        curSec.classList.contains('scene-inside-world')
                        );

    const metaTheme = document.getElementById('metaThemeColor');
    document.body.style.transition = 'none';
    document.documentElement.style.transition = 'none';
    if (isDarkSlide) {
      header.classList.remove('is-on-light');
      document.documentElement.classList.add('is-theme-journey', 'is-theme-dark-surface');
      document.body.style.backgroundColor = '#080A0C';
      document.documentElement.style.backgroundColor = '#080A0C';
      if (metaTheme) metaTheme.setAttribute('content', '#080A0C');
    } else {
      header.classList.add('is-on-light');
      document.documentElement.classList.remove('is-theme-journey', 'is-theme-dark-surface');
      document.body.style.backgroundColor = '#ffffff';
      document.documentElement.style.backgroundColor = '#ffffff';
      if (metaTheme) metaTheme.setAttribute('content', '#ffffff');
    }

    // 3. Section specific header classes
    const secId = curSec.id;
    const sectionKeys = [
      'giris-anlatisi', 'recognition', 'method', 'inside-world', 'encounter',
      'conceptual-scene', 'journeyCarouselWrapper', 'program', 'program-ritim',
      'uygunluk', 'nilufer', 'deneyimler', 'sss', 'karar'
    ];
    sectionKeys.forEach(k => {
      const cls = 'is-on-' + k;
      if (secId === k) {
        header.classList.add(cls);
      } else {
        header.classList.remove(cls);
      }
    });

    // 4. Update Chat Visibility
    updateChatVisibilityFast(idx * window.innerHeight);
  };

  function goToMobileSection(targetIdx, direction = 'auto') {
    if (targetIdx < 0 || targetIdx >= snapSections.length || isMobileTransitioning) return;

    snapSections.forEach(sec => sec.classList.remove('is-section-hidden'));

    const prevIdx = mobileActiveIndex;
    const dir = direction !== 'auto' ? direction : (targetIdx >= prevIdx ? 'forward' : 'backward');
    mobileActiveIndex = targetIdx;
    window.mobileActiveIndex = targetIdx;
    isMobileTransitioning = true;

    const targetSec = snapSections[targetIdx];
    const isTall = (targetIdx === 6 || targetIdx === 8);

    // If moving backward into a tall section, position at bottom
    if (dir === 'backward' && isTall) {
      targetSec.scrollTop = targetSec.scrollHeight - targetSec.clientHeight;
    } else if (dir === 'forward' && isTall) {
      targetSec.scrollTop = 0;
    }

    if (mainContainer) {
      mainContainer.style.transform = `translate3d(0, -${targetIdx * 100}%, 0)`;
    }

    updateMobileHeaderAndTheme(targetIdx);

    setTimeout(() => {
      isMobileTransitioning = false;
    }, 480);
  }

  window.goToMobileSection = goToMobileSection;
  window.scrollToSection = function(targetIdx, direction = 'auto') {
    if (document.documentElement.classList.contains('is-mobile')) {
      goToMobileSection(targetIdx, direction);
    } else if (snapSections[targetIdx]) {
      snapSections[targetIdx].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ─── Touch Gesture Engine for Mobile ───
  let touchStartX = 0;
  let touchStartY = 0;
  let isSwipeLocked = false;
  let tallStartedAtBottom = false;
  let tallStartedAtTop = false;

  window.addEventListener('touchstart', (e) => {
    if (!document.documentElement.classList.contains('is-mobile')) return;
    if (e.touches.length !== 1) return;

    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    isSwipeLocked = false;

    const curSec = snapSections[mobileActiveIndex];
    if (!curSec) return;
    const isTall = (mobileActiveIndex === 6 || mobileActiveIndex === 8);

    if (isTall) {
      const atBottom = curSec.scrollTop + curSec.clientHeight >= curSec.scrollHeight - 6;
      const atTop = curSec.scrollTop <= 6;
      tallStartedAtBottom = atBottom;
      tallStartedAtTop = atTop;
    } else {
      tallStartedAtBottom = false;
      tallStartedAtTop = false;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!document.documentElement.classList.contains('is-mobile')) return;
    if (isMobileTransitioning || isSwipeLocked || !e.touches || e.touches.length !== 1) return;
    if (document.body.classList.contains('modal-open') || document.body.classList.contains('mobile-nav-open')) return;

    const deltaY = touchStartY - e.touches[0].clientY; // deltaY > 0: swiping up -> next section
    const deltaX = Math.abs(touchStartX - e.touches[0].clientX);
    const absY = Math.abs(deltaY);

    const curSec = snapSections[mobileActiveIndex];
    if (!curSec) return;

    // Horizontal carousels (Index 7: Journey 7 weeks, Index 12: Testimonials)
    const isCarousel = (mobileActiveIndex === 7 || mobileActiveIndex === 12);
    if (isCarousel) {
      if (deltaX >= absY) return; // Allow internal horizontal swiping
      if (absY > 25 && absY > deltaX * 1.2) {
        isSwipeLocked = true;
        if (deltaY > 0 && mobileActiveIndex < snapSections.length - 1) {
          goToMobileSection(mobileActiveIndex + 1, 'forward');
        } else if (deltaY < 0 && mobileActiveIndex > 0) {
          goToMobileSection(mobileActiveIndex - 1, 'backward');
        }
      }
      return;
    }

    // Tall sections (Index 6: Conceptual, Index 8: Program Timeline)
    const isTall = (mobileActiveIndex === 6 || mobileActiveIndex === 8);
    if (isTall) {
      if (tallStartedAtBottom && deltaY > 25 && absY > deltaX * 1.1) {
        isSwipeLocked = true;
        if (mobileActiveIndex < snapSections.length - 1) {
          goToMobileSection(mobileActiveIndex + 1, 'forward');
        }
      } else if (tallStartedAtTop && deltaY < -25 && absY > deltaX * 1.1) {
        isSwipeLocked = true;
        if (mobileActiveIndex > 0) {
          goToMobileSection(mobileActiveIndex - 1, 'backward');
        }
      }
      return;
    }

    // Standard 100dvh sections: crisp swipe threshold
    if (absY > 20 && absY > deltaX * 1.1) {
      isSwipeLocked = true;
      if (deltaY > 0 && mobileActiveIndex < snapSections.length - 1) {
        goToMobileSection(mobileActiveIndex + 1, 'forward');
      } else if (deltaY < 0 && mobileActiveIndex > 0) {
        goToMobileSection(mobileActiveIndex - 1, 'backward');
      }
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isSwipeLocked = false;
  }, { passive: true });

  window.addEventListener('touchcancel', () => {
    isSwipeLocked = false;
  }, { passive: true });

  // Desktop wheel and scroll events
  window.addEventListener('scroll', () => {
    if (document.documentElement.classList.contains('is-mobile')) return;
    if (!ticking) {
      window.requestAnimationFrame(handleScroll);
      ticking = true;
    }
    clearTimeout(scrollSettleTimeout);
    scrollSettleTimeout = setTimeout(() => {
      isUserInteracting = false;
      handleScroll();
    }, 120);
  }, { passive: true });

  window.addEventListener('scrollend', () => {
    if (document.documentElement.classList.contains('is-mobile')) return;
    isUserInteracting = false;
    handleScroll();
  }, { passive: true });

  // Initial desktop / mobile execution
  if (document.documentElement.classList.contains('is-mobile')) {
    updateMobileHeaderAndTheme(0);
  } else {
    handleScroll();
  }

  // Smooth scroll for internal anchor links (excluding FAQ and Checkout modal triggers and pending destinations)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '' || this.hasAttribute('data-open-faq') || this.hasAttribute('data-open-checkout') || this.hasAttribute('data-pending')) return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      if (document.documentElement.classList.contains('is-mobile')) {
        e.preventDefault();
        const matchedIdx = snapSections.findIndex(s => s === targetEl || s.contains(targetEl));
        if (matchedIdx !== -1) {
          goToMobileSection(matchedIdx, 'auto');
        }
      } else {
        e.preventDefault();
        if (targetId === '#program') {
          const programInner = document.querySelector('.scene-program-timeline .program-timeline-container');
          if (programInner) programInner.scrollTop = 0;
        }
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Six-Week Journey Tracker (Sections 6–12 / 00–06)
  if (weekSections.length > 0 && trackerLinks.length > 0) {
    const activeWeeks = new Set();

    const weekObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = entry.target.getAttribute('id');
        const weekIndex = entry.target.getAttribute('data-week-index');
        const theme = entry.target.getAttribute('data-slide-theme');

        if (entry.isIntersecting) {
          activeWeeks.add(id);

          // Update active tracker link
          trackerLinks.forEach(link => {
            const linkTarget = link.getAttribute('href').replace('#', '');
            const linkWeek = link.getAttribute('data-week');
            if (linkTarget === id || linkWeek === weekIndex) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });

          // Sync tracker light/dark theme with active slide
          if (journeyTracker) {
            if (theme === 'light') {
              journeyTracker.classList.add('theme-light');
            } else {
              journeyTracker.classList.remove('theme-light');
            }
          }
        } else {
          activeWeeks.delete(id);
        }
      });

      // Toggle tracker visibility based on whether any week section is in view
      if (journeyTracker) {
        if (activeWeeks.size > 0) {
          journeyTracker.classList.add('is-visible');
        } else {
          journeyTracker.classList.remove('is-visible');
        }
      }
    }, {
      root: null,
      rootMargin: '-20% 0px -20% 0px',
      threshold: 0.15
    });

    weekSections.forEach(section => weekObserver.observe(section));
  }

  // ═══════════════════════════════════════════════════════════
  // CONTEXTUAL FAQ MODAL SYSTEM
  // Accessible, scroll-isolated, single source of truth
  // ═══════════════════════════════════════════════════════════
  const faqModal = document.getElementById('faqModal');
  let lastFocusedTrigger = null;

  const getActiveSectionTheme = (triggerEl) => {
    // 1. Check if the trigger itself is inside a themed section
    const el = triggerEl || lastFocusedTrigger || document.activeElement;
    if (el && typeof el.closest === 'function') {
      const parentSection = el.closest('section[data-slide-theme]');
      if (parentSection) {
        return parentSection.getAttribute('data-slide-theme') || 'dark';
      }
    }

    // 2. Check viewport center section
    const sections = document.querySelectorAll('section[data-slide-theme]');
    const centerY = window.innerHeight / 2;
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= centerY && rect.bottom >= centerY) {
        return sec.getAttribute('data-slide-theme') || 'dark';
      }
    }
    const header = document.getElementById('siteHeader');
    if (header && header.classList.contains('is-on-light')) return 'light';
    return 'dark';
  };

  const openFaqModal = (targetFaqId, triggerEl) => {
    if (!faqModal) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    const currentTheme = getActiveSectionTheme(lastFocusedTrigger);
    faqModal.setAttribute('data-modal-theme', currentTheme);
    faqModal.classList.add('is-open');
    faqModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    const allItems = faqModal.querySelectorAll('.faq-item');
    let targetItem = null;

    allItems.forEach(item => {
      const dataId = item.getAttribute('data-faq-id');
      const itemId = item.getAttribute('id');
      const matches = Boolean(
        targetFaqId &&
        targetFaqId !== 'all' &&
        (dataId === targetFaqId || itemId === targetFaqId)
      );

      if (matches) {
        item.setAttribute('open', '');
        item.open = true;
        targetItem = item;
      } else {
        item.removeAttribute('open');
        item.open = false;
      }
    });

    const modalBody = faqModal.querySelector('.faq-modal-body');
    if (targetItem) {
      setTimeout(() => {
        targetItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const summary = targetItem.querySelector('summary');
        if (summary) summary.focus();
      }, 100);
    } else {
      if (modalBody) modalBody.scrollTop = 0;
      const closeBtn = faqModal.querySelector('.faq-modal-close');
      if (closeBtn) closeBtn.focus();
    }
  };

  const closeFaqModal = () => {
    if (!faqModal || !faqModal.classList.contains('is-open')) return;
    faqModal.classList.remove('is-open');
    faqModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  };

  // Open modal triggers (event delegation ensures all desktop & mobile elements with data-open-faq work)
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-faq]');
    if (trigger) {
      e.preventDefault();
      const faqId = trigger.getAttribute('data-open-faq');
      openFaqModal(faqId, trigger);
    }
  });

  // Close modal triggers (backdrop and close button)
  document.querySelectorAll('[data-close-faq]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      closeFaqModal();
    });
  });

  // Escape key listener for accessible closing
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && faqModal && faqModal.classList.contains('is-open')) {
      closeFaqModal();
    }
  });

  // Exclusive Accordion inside FAQ Modal
  if (faqModal) {
    const modalFaqItems = faqModal.querySelectorAll('.faq-item');
    modalFaqItems.forEach(detail => {
      detail.addEventListener('toggle', () => {
        if (detail.open) {
          modalFaqItems.forEach(other => {
            if (other !== detail && other.open) {
              other.open = false;
            }
          });
        }
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  // SSS SECTION ACCORDION & CATEGORY FILTER (#sss)
  // ═══════════════════════════════════════════════════════════
  const faqAccordionList = document.getElementById('faqAccordionList');
  if (faqAccordionList) {
    const faqHeaders = faqAccordionList.querySelectorAll('.faq-accordion-header');
    faqHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const isCurrentlyExpanded = header.getAttribute('aria-expanded') === 'true';
        // Exclusive accordion: close all headers first
        faqHeaders.forEach(otherHeader => {
          otherHeader.setAttribute('aria-expanded', 'false');
        });
        // If it was closed, open it now
        if (!isCurrentlyExpanded) {
          header.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // Category Filter Buttons
    const filterButtons = document.querySelectorAll('[data-faq-filter]');
    const accordionItems = faqAccordionList.querySelectorAll('.faq-accordion-item');

    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-faq-filter');
        filterButtons.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        accordionItems.forEach(item => {
          const cat = item.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            item.classList.remove('is-hidden');
          } else {
            item.classList.add('is-hidden');
          }
        });
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  // MOBILE FULL-SCREEN NAVIGATION CONTROLLER
  // ═══════════════════════════════════════════════════════════
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileNavOverlay = document.getElementById('mobileNavOverlay');
  const mobileNavFaqBtn = document.getElementById('mobileNavFaqBtn');
  let isMobileNavOpen = false;
  let savedScrollTop = 0;

  const syncMobileNavTheme = () => {
    if (!mobileNavOverlay) return;
    const isLightSurface = Boolean(
      header &&
      header.classList.contains('is-on-light') &&
      !header.classList.contains('is-on-hero')
    );
    mobileNavOverlay.classList.toggle('is-theme-light', isLightSurface);
    document.body.classList.toggle('mobile-nav-light', isLightSurface);

    const activeSec = snapSections[mobileActiveIndex];
    const activeId = activeSec && activeSec.id ? ('#' + activeSec.id) : '';
    mobileNavOverlay.querySelectorAll('[data-mobile-nav]').forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('data-mobile-nav') === activeId);
    });
  };

  const openMobileNav = () => {
    if (isMobileNavOpen || !mobileNavOverlay) return;
    isMobileNavOpen = true;

    // Record exact current scroll position before locking
    savedScrollTop = window.scrollY || window.pageYOffset;

    syncMobileNavTheme();

    mobileNavOverlay.classList.add('is-open');
    mobileNavOverlay.setAttribute('aria-hidden', 'false');

    if (mobileMenuToggle) {
      mobileMenuToggle.setAttribute('aria-expanded', 'true');
      mobileMenuToggle.setAttribute('aria-label', 'Menüyü kapat');
    }

    document.body.classList.add('mobile-nav-open');
    document.documentElement.classList.add('mobile-nav-open');

    // Accessibility: Focus first interactive link in overlay
    const firstLink = mobileNavOverlay.querySelector('.mobile-nav-link');
    if (firstLink) {
      setTimeout(() => firstLink.focus(), 60);
    }
  };

  const closeMobileNav = (options = { restoreScroll: true }) => {
    if (!isMobileNavOpen || !mobileNavOverlay) return;
    isMobileNavOpen = false;

    mobileNavOverlay.classList.remove('is-open');
    mobileNavOverlay.setAttribute('aria-hidden', 'true');

    if (mobileMenuToggle) {
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileMenuToggle.setAttribute('aria-label', 'Menüyü aç');
    }

    document.body.classList.remove('mobile-nav-open', 'mobile-nav-light');
    document.documentElement.classList.remove('mobile-nav-open');

    if (options.restoreScroll) {
      window.scrollTo(0, savedScrollTop);
    }
  };

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', (e) => {
      e.preventDefault();
      if (isMobileNavOpen) {
        closeMobileNav({ restoreScroll: true });
        mobileMenuToggle.focus();
      } else {
        openMobileNav();
      }
    });
  }

  // Section navigation handlers for mobile menu items
  const navigateFromMobileMenu = (targetSelector, resetCarousel = false) => {
    closeMobileNav({ restoreScroll: false });

    // Allow browser frame to unlock scroll container
    requestAnimationFrame(() => {
      if (resetCarousel) {
        const carouselTrack = document.getElementById('journeyCarouselTrack');
        if (carouselTrack) {
          carouselTrack.scrollTo({ left: 0, behavior: 'instant' });
        }
      }

      if (targetSelector === '#hero') {
        if (document.documentElement.classList.contains('is-mobile')) {
          goToMobileSection(0, 'backward');
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const targetEl = document.querySelector(targetSelector);
      if (targetEl) {
        if (document.documentElement.classList.contains('is-mobile')) {
          const matchedIdx = snapSections.findIndex(s => s === targetEl || s.contains(targetEl));
          if (matchedIdx !== -1) {
            goToMobileSection(matchedIdx, 'auto');
          }
        } else {
          if (targetSelector === '#program') {
            const programInner = document.querySelector('.scene-program-timeline .program-timeline-container');
            if (programInner) {
              programInner.scrollTop = 0;
            }
          }

          targetEl.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });
  };

  // Wire mobile menu navigation links
  if (mobileNavOverlay) {
    const navLinks = mobileNavOverlay.querySelectorAll('[data-mobile-nav]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-mobile-nav');
        const resetCarousel = link.getAttribute('data-reset-carousel') === 'true';
        navigateFromMobileMenu(target, resetCarousel);
      });
    });

    // Pending legal & contact links (prevent default; do not silently redirect)
    const pendingLinks = mobileNavOverlay.querySelectorAll('[data-pending="true"]');
    pendingLinks.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
      });
    });

    // Close on overlay backdrop tap (if tapping directly on overlay backdrop)
    mobileNavOverlay.addEventListener('click', (e) => {
      if (e.target === mobileNavOverlay) {
        closeMobileNav({ restoreScroll: true });
      }
    });
  }

  // Keyboard navigation: Escape key closes mobile navigation overlay
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMobileNavOpen) {
      closeMobileNav({ restoreScroll: true });
      if (mobileMenuToggle) mobileMenuToggle.focus();
    }
  });

  // ═══════════════════════════════════════════════════════════
  // FOOTER LEGAL & CONTACT LINK INTEGRATION HOOKS
  // Missing destinations await finalized legal documents / channels.
  // Prevents silent redirects / hash jumps; provides clean implementation hooks.
  // ═══════════════════════════════════════════════════════════
  const footerLegalLinks = document.querySelectorAll('.footer-legal-link');
  footerLegalLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Allow native mailto: handler to open mail client without preventDefault
      if (link.getAttribute('href') && link.getAttribute('href').startsWith('mailto:')) {
        return;
      }
      e.preventDefault();
      const legalType = link.getAttribute('data-legal');

      switch (legalType) {
        case 'kvkk':
          // TODO: Open KVKK Aydınlatma Metni modal or navigate to /kvkk when document is provided
          console.info('[Footer] KVKK Aydınlatma Metni: Awaiting final document destination.');
          break;
        case 'gizlilik':
          // TODO: Open Gizlilik Politikası modal or navigate to /gizlilik when document is provided
          console.info('[Footer] Gizlilik Politikası: Awaiting final document destination.');
          break;
        case 'cerez':
          // TODO: Open Çerez Politikası modal or navigate to /cerez-politikasi when document is provided
          console.info('[Footer] Çerez Politikası: Awaiting final document destination.');
          break;
        case 'kullanim':
          // TODO: Open Kullanım Koşulları modal or navigate to /kullanim-kosullari when document is provided
          console.info('[Footer] Kullanım Koşulları: Awaiting final document destination.');
          break;
        case 'iletisim':
          // TODO: Connect to official contact modal, mailto:, or support channel when provided
          console.info('[Footer] İletişim: Awaiting final contact destination.');
          break;
        case 'cookie-preferences':
          // Hook: Invoke consent management system if initialized
          if (window.EvdekiSesConsent && typeof window.EvdekiSesConsent.openPreferences === 'function') {
            window.EvdekiSesConsent.openPreferences();
          } else if (typeof window.openCookiePreferences === 'function') {
            window.openCookiePreferences();
          } else {
            // TODO: Consent management interface is not yet installed in codebase
            console.info('[Footer] Çerez Tercihlerini Yönet: Consent manager interface not detected yet.');
          }
          break;
        default:
          break;
      }
    });
  });

  if (liveChatBtn) {
    liveChatBtn.addEventListener('click', (e) => {
      e.preventDefault();
      // Canlı destek henüz aktif değil - ileride başka fonksiyon atanacak
    });
  }

  // ═══════════════════════════════════════════════════════════
  // MOBILE SIX-WEEK HORIZONTAL STORYTELLING CAROUSEL
  // Supports touch swiping, dot pagination, prev/next buttons,
  // FAQ modal trigger, and dynamic downward continuation link
  // ═══════════════════════════════════════════════════════════
  const initMobileJourneyCarousel = () => {
    const track = document.getElementById('journeyCarouselTrack');
    if (!track) return;

    const weeks = Array.from(track.querySelectorAll('.scene-journey-week'));
    if (weeks.length === 0) return;

    const allDots = Array.from(document.querySelectorAll('.journey-dot'));
    const prevBtns = document.querySelectorAll('[data-journey-prev]');
    const nextBtns = document.querySelectorAll('[data-journey-next]');
    const advanceBtn = document.getElementById('journeyIntroAdvanceBtn');
    const mobileChatBtns = document.querySelectorAll('.journey-mobile-chat-btn');
    const mobileChatFab = document.getElementById('journeyMobileChatFab');
    const continuationWrap = document.getElementById('journeyMobileContinuation');
    const downwardText = document.getElementById('journeyDownwardText');

    const scrollToIndex = (index) => {
      const targetIndex = Math.max(0, Math.min(weeks.length - 1, index));
      const targetWeek = weeks[targetIndex];
      if (targetWeek) {
        track.scrollTo({
          left: targetWeek.offsetLeft,
          behavior: 'smooth'
        });
      }
    };

    if (advanceBtn) {
      advanceBtn.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToIndex(1);
      });
    }

    prevBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const currentIdx = Math.round(track.scrollLeft / (track.clientWidth || 1));
        scrollToIndex(currentIdx - 1);
      });
    });

    nextBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const trackWidth = track.clientWidth || 1;
        const currentIdx = Math.round(track.scrollLeft / trackWidth);
        if (currentIdx >= weeks.length - 1) {
          // On 7th slide, clicking right arrow smoothly navigates to #program
          if (document.documentElement.classList.contains('is-mobile')) {
            goToMobileSection(8, 'forward');
          } else {
            const programEl = document.getElementById('program');
            if (programEl) {
              const programInner = document.querySelector('.scene-program-timeline .program-timeline-container');
              if (programInner) programInner.scrollTop = 0;
              programEl.scrollIntoView({ behavior: 'smooth' });
            }
          }
        } else {
          scrollToIndex(currentIdx + 1);
        }
      });
    });

    // Touch swipe boundary handler on 7th slide to smoothly transition down to #program
    let trackTouchStartX = 0;
    let trackTouchStartY = 0;
    let isTrackTransitioning = false;

    track.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      trackTouchStartX = e.touches[0].clientX;
      trackTouchStartY = e.touches[0].clientY;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (isTrackTransitioning) return;
      const trackTouchEndX = e.changedTouches[0].clientX;
      const trackTouchEndY = e.changedTouches[0].clientY;
      const deltaX = trackTouchStartX - trackTouchEndX;
      const deltaY = Math.abs(trackTouchStartY - trackTouchEndY);

      const trackWidth = track.clientWidth || 1;
      const currentIdx = Math.round(track.scrollLeft / trackWidth);

      // On 7th slide, swiping right (finger drags left past end) triggers smooth transition to #program
      if (currentIdx >= weeks.length - 1 && deltaX > 35 && deltaX > deltaY) {
        isTrackTransitioning = true;
        if (document.documentElement.classList.contains('is-mobile')) {
          goToMobileSection(8, 'forward');
        } else {
          const programEl = document.getElementById('program');
          if (programEl) {
            const programInner = document.querySelector('.scene-program-timeline .program-timeline-container');
            if (programInner) programInner.scrollTop = 0;
            programEl.scrollIntoView({ behavior: 'smooth' });
          }
        }
        setTimeout(() => { isTrackTransitioning = false; }, 800);
      }
    }, { passive: true });

    allDots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        const targetIdx = parseInt(dot.getAttribute('data-target-index'), 10);
        if (!isNaN(targetIdx)) {
          scrollToIndex(targetIdx);
        }
      });
    });

    mobileChatBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        // Canlı destek henüz aktif değil - ileride başka fonksiyon atanacak
      });
    });

    if (mobileChatFab) {
      mobileChatFab.addEventListener('click', (e) => {
        e.preventDefault();
        // Canlı destek henüz aktif değil - ileride başka fonksiyon atanacak
      });
    }

    let carouselTicking = false;
    const updateCarouselState = () => {
      const trackWidth = track.clientWidth || 1;
      const currentIdx = Math.max(0, Math.min(weeks.length - 1, Math.round(track.scrollLeft / trackWidth)));

      // Sync active pagination dot
      allDots.forEach(dot => {
        const dotIdx = parseInt(dot.getAttribute('data-target-index'), 10);
        dot.classList.toggle('active', dotIdx === currentIdx);
      });

      // Sync counter number (1/7 to 7/7)
      const counterCurr = document.getElementById('journeyCounterCurr');
      if (counterCurr) {
        counterCurr.textContent = (currentIdx + 1);
      }

      // Sync prev / next buttons disabled state
      const navPrev = document.getElementById('journeyNavPrev');
      const navNext = document.getElementById('journeyNavNext');
      if (navPrev) {
        navPrev.classList.toggle('disabled', currentIdx === 0);
      }
      if (navNext) {
        navNext.classList.toggle('disabled', currentIdx === weeks.length - 1);
      }

      // Update downward continuation text and visibility
      if (continuationWrap && downwardText) {
        if (currentIdx === 0) {
          downwardText.textContent = 'Aşağıda: Programın içinde neler var?';
          continuationWrap.classList.remove('is-hidden');
        } else if (currentIdx === weeks.length - 1) {
          downwardText.textContent = 'Sonraki bölüm: Programın içinde neler var?';
          continuationWrap.classList.remove('is-hidden');
        } else {
          continuationWrap.classList.add('is-hidden');
        }
      }

      // Sync mobile navbar week active section
      if (header && header.classList.contains('is-on-journey')) {
        header.setAttribute('data-active-section', 'hafta-' + currentIdx);
        for (let w = 0; w <= 6; w++) {
          header.classList.toggle('is-on-hafta-' + w, w === currentIdx);
        }
      }

      updateJourneyParallax();
      carouselTicking = false;
    };

    track.addEventListener('scroll', () => {
      if (!carouselTicking) {
        window.requestAnimationFrame(updateCarouselState);
        carouselTicking = true;
      }
    }, { passive: true });

    // Initial state setup
    updateCarouselState();
  };

  initMobileJourneyCarousel();

  // ═══════════════════════════════════════════════════════════
  // CENTRAL MODAL SCROLL LOCK HELPER
  // Manages body scroll lock when stacked modals open/close
  // ═══════════════════════════════════════════════════════════
  const updateModalScrollLock = () => {
    const isAnyOpen = Boolean(
      document.querySelector('.checkout-modal-overlay.is-open, .legal-modal-overlay.is-open, .cookie-modal-overlay.is-open, .faq-modal-overlay.is-open')
    );
    if (isAnyOpen) {
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');
    } else {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    }
  };

  // ═══════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════
  // CHECKOUT MODAL — SINGLE-STEP HYBRID STRIPE PAYMENT ELEMENT
  // ═══════════════════════════════════════════════════════════
  const initCheckoutModal = () => {
    const checkoutModal = document.getElementById('checkoutModal');
    if (!checkoutModal) return;

    const openTriggers = document.querySelectorAll('[data-open-checkout="true"]');
    const closeTriggers = document.querySelectorAll('[data-close-checkout="true"]');
    const modalBody = document.getElementById('checkoutModalBody');

    const detailsStep = document.getElementById('checkoutDetailsStep');
    const statusBox = document.getElementById('checkoutStatusBox');

    const planRadios = document.querySelectorAll('input[name="checkoutPlan"]');
    const installmentDisclosure = document.getElementById('checkoutInstallmentDisclosure');
    const installmentDate2El = document.getElementById('checkoutInstallmentDate2');
    const installmentDate3El = document.getElementById('checkoutInstallmentDate3');
    const agreeInstallment = document.getElementById('checkoutAgreeInstallment');
    const installmentError = document.getElementById('checkoutInstallmentError');

    const customerForm = document.getElementById('checkoutCustomerForm');
    const firstNameInput = document.getElementById('checkoutFirstName');
    const lastNameInput = document.getElementById('checkoutLastName');
    const emailInput = document.getElementById('checkoutEmail');
    const agreeTerms = document.getElementById('checkoutAgreeTerms');
    const termsError = document.getElementById('checkoutTermsError');
    const agreeMarketing = document.getElementById('checkoutAgreeMarketing');
    const formErrorBox = document.getElementById('checkoutFormError');

    const elementLoading = document.getElementById('checkoutElementLoading');
    const gateNotice = document.getElementById('checkoutGateNotice');
    const stripeElementContainer = document.getElementById('stripePaymentElement');
    const installmentMandateNote = document.getElementById('checkoutInstallmentMandateNote');
    const payBtn = document.getElementById('checkoutPayBtn');
    const payBtnLabel = document.getElementById('checkoutPayBtnLabel');

    const stateProcessing = document.getElementById('checkoutStateProcessing');
    const stateSuccess = document.getElementById('checkoutStateSuccess');
    const statePending = document.getElementById('checkoutStatePending');
    const stateFailed = document.getElementById('checkoutStateFailed');
    const processingTitle = document.getElementById('checkoutProcessingTitle');
    const processingText = document.getElementById('checkoutProcessingText');
    const processingRef = document.getElementById('checkoutProcessingRef');
    const successTitle = document.getElementById('checkoutSuccessTitle');
    const successText = document.getElementById('checkoutSuccessText');
    const successRef = document.getElementById('checkoutSuccessRef');
    const pendingTitle = document.getElementById('checkoutPendingTitle');
    const pendingText = document.getElementById('checkoutPendingText');
    const pendingRef = document.getElementById('checkoutPendingRef');
    const failedTitle = document.getElementById('checkoutFailedTitle');
    const failedText = document.getElementById('checkoutFailedText');
    const recheckStatusBtn = document.getElementById('checkoutRecheckStatusBtn');
    const retryPaymentBtn = document.getElementById('checkoutRetryPaymentBtn');

    const STORAGE_KEY = 'eds_active_checkout_v1';
    const IDEM_STORAGE_KEY = 'eds_checkout_idem_v1';
    const PLAN_COPY = {
      full: {
        label: 'Peşin ödeme · 15.500 TL — Tek ödeme',
        payCta: 'Ödemeyi Onayla · 15.500 TL',
        mode: 'payment',
        amount: 1550000,
      },
      installment_3: {
        label: '3 ödemeli plan · 3 × 5.400 TL — Toplam 16.200 TL',
        payCta: 'İlk Ödemeyi Onayla · 5.400 TL',
        mode: 'subscription',
        amount: 540000,
      },
    };

    let previousActiveElement = null;
    let checkoutConfig = null;
    let stripeInstance = null;
    let stripeElements = null;
    let paymentElement = null;
    let isElementReady = false;
    let isMountingElement = false;
    let activeSession = null; // { orderId, statusToken, clientSecret, plan, firstName, lastName, email }
    let attemptIdempotencyKey = null;
    let isSubmittingCheckout = false;
    let isPollingStatus = false;
    let lastFormErrorAt = 0;

    const getApiBase = () => {
      if (typeof window.EVDEKI_SES_API_BASE === 'string' && window.EVDEKI_SES_API_BASE.trim()) {
        return window.EVDEKI_SES_API_BASE.trim().replace(/\/+$/, '');
      }
      return '';
    };

    const isFrontendGateEnabled = () => (
      checkoutModal.getAttribute('data-public-checkout-enabled') === 'true' ||
      window.EVDEKI_SES_CHECKOUT_ENABLED === true
    );

    const generateIdempotencyKey = () => {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return 'eds_' + window.crypto.randomUUID().replace(/-/g, '');
      }
      return 'eds_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 12);
    };

    const getOrCreatePersistedIdempotencyKey = (plan, email) => {
      try {
        const raw = sessionStorage.getItem(IDEM_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.key && parsed.plan === plan && parsed.email === email) {
            return parsed.key;
          }
        }
      } catch {}
      const fresh = generateIdempotencyKey();
      try {
        sessionStorage.setItem(IDEM_STORAGE_KEY, JSON.stringify({ key: fresh, plan, email }));
      } catch {}
      return fresh;
    };

    const clearPersistedIdempotencyKey = () => {
      attemptIdempotencyKey = null;
      try { sessionStorage.removeItem(IDEM_STORAGE_KEY); } catch {}
    };

    const getSelectedPlan = () => {
      const checked = document.querySelector('input[name="checkoutPlan"]:checked');
      return checked && checked.value === 'installment_3' ? 'installment_3' : 'full';
    };

    const formatFutureMonthTr = (monthsAhead) => {
      try {
        const d = new Date();
        const targetMonth = d.getMonth() + monthsAhead;
        const targetYear = d.getFullYear() + Math.floor(targetMonth / 12);
        const normMonth = ((targetMonth % 12) + 12) % 12;
        const maxDay = new Date(targetYear, normMonth + 1, 0).getDate();
        const future = new Date(targetYear, normMonth, Math.min(d.getDate(), maxDay));
        return future.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      } catch {
        return `${monthsAhead} fatura ayı sonra`;
      }
    };

    const updateInstallmentScheduleDates = () => {
      if (installmentDate2El) installmentDate2El.textContent = formatFutureMonthTr(1);
      if (installmentDate3El) installmentDate3El.textContent = formatFutureMonthTr(2);
    };

    const setFormError = (msg, { isPreviewInfo = false } = {}) => {
      if (!formErrorBox) return;
      formErrorBox.classList.toggle('is-preview-info', Boolean(msg && isPreviewInfo));
      if (!msg) {
        formErrorBox.textContent = '';
        formErrorBox.style.display = 'none';
      } else {
        lastFormErrorAt = Date.now();
        formErrorBox.textContent = msg;
        formErrorBox.style.display = 'block';
      }
    };

    const showGateNotice = (msg) => {
      if (elementLoading) elementLoading.style.display = 'none';
      if (gateNotice) {
        gateNotice.textContent = msg;
        gateNotice.style.display = 'block';
      }
    };

    const hideGateNotice = () => {
      if (gateNotice) {
        gateNotice.textContent = '';
        gateNotice.style.display = 'none';
      }
    };

    const showStep = (stepName) => {
      if (detailsStep) detailsStep.style.display = stepName === 'details' ? 'block' : 'none';
      if (statusBox) statusBox.style.display = stepName === 'status' ? 'block' : 'none';
      if (modalBody) modalBody.scrollTop = 0;
    };

    const showResultState = (stateKey) => {
      showStep('status');
      const map = {
        processing: stateProcessing,
        success: stateSuccess,
        pending: statePending,
        failed: stateFailed,
      };
      Object.keys(map).forEach(k => {
        if (map[k]) map[k].style.display = k === stateKey ? 'block' : 'none';
      });
    };

    const mapStripeErrorTr = (error) => {
      if (!error) return 'Ödeme işlemi tamamlanamadı. Lütfen tekrar dene.';
      const dict = {
        card_declined: 'Kartın bankan tarafından onaylanmadı. Farklı bir kart deneyebilir veya bankanla iletişime geçebilirsin.',
        generic_decline: 'Kartın bankan tarafından onaylanmadı. Farklı bir kart deneyebilir veya bankanla iletişime geçebilirsin.',
        lost_card: 'Kartın bankan tarafından onaylanmadı. Farklı bir kart deneyebilir veya bankanla iletişime geçebilirsin.',
        stolen_card: 'Kartın bankan tarafından onaylanmadı. Farklı bir kart deneyebilir veya bankanla iletişime geçebilirsin.',
        fraudulent: 'Kartın bankan tarafından onaylanmadı. Farklı bir kart deneyebilir veya bankanla iletişime geçebilirsin.',
        insufficient_funds: 'Kart limitin veya bakiyen bu işlem için yeterli görünmüyor.',
        expired_card: 'Kartının son kullanma tarihi geçmiş görünüyor.',
        incorrect_cvc: 'Güvenlik kodu (CVC) hatalı. Lütfen kontrol edip tekrar dene.',
        incorrect_number: 'Kart numarası geçersiz görünüyor. Lütfen kontrol et.',
        incomplete_number: 'Lütfen kart numaranı eksiksiz gir.',
        incomplete_cvc: 'Lütfen kart güvenlik kodunu (CVC) eksiksiz gir.',
        incomplete_expiry: 'Lütfen kart son kullanma tarihini eksiksiz gir.',
        authentication_required: 'Bankan 3D Secure doğrulaması talep ediyor. Lütfen doğrulamayı tamamlayıp tekrar dene.',
        payment_intent_authentication_failure: '3D Secure doğrulaması tamamlanamadı. Lütfen tekrar dene.',
        processing_error: 'Kart işlemi sırasında geçici bir hata oluştu. Lütfen birkaç saniye sonra tekrar dene.',
        do_not_honor: 'Bankan bu işlemi onaylamadı. Kartının internet ve yurt dışı/döviz işlemlerine açık olduğundan emin ol.',
      };
      if (error.decline_code && dict[error.decline_code]) return dict[error.decline_code];
      if (error.code && dict[error.code]) return dict[error.code];
      if (error.message && typeof error.message === 'string') return error.message;
      return 'Ödeme tamamlanamadı. Lütfen kart bilgilerini kontrol edip tekrar dene.';
    };

    const buildStripeAppearance = () => {
      const isLight = checkoutModal.getAttribute('data-modal-theme') === 'light';
      if (isLight) {
        return {
          theme: 'stripe',
          variables: {
            colorPrimary: '#c07f53',
            colorBackground: '#ffffff',
            colorText: '#1a1a1a',
            colorTextSecondary: '#555555',
            colorDanger: '#c62828',
            fontFamily: 'Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif',
            borderRadius: '10px',
            spacingUnit: '4px',
          },
          rules: {
            '.Input': {
              border: '1px solid rgba(26, 25, 24, 0.16)',
              boxShadow: 'none',
            },
            '.Input:focus': {
              border: '1px solid #c07f53',
              boxShadow: '0 0 0 2px rgba(192, 127, 83, 0.16)',
            },
          },
        };
      }
      return {
        theme: 'night',
        variables: {
          colorPrimary: '#e2844a',
          colorBackground: '#181a1f',
          colorText: '#f2f3f5',
          colorTextSecondary: '#a1a7b3',
          colorDanger: '#ff8a8e',
          fontFamily: 'Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif',
          borderRadius: '10px',
          spacingUnit: '4px',
        },
        rules: {
          '.Input': {
            backgroundColor: '#181a1f',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            boxShadow: 'none',
          },
          '.Input:focus': {
            border: '1px solid #e2844a',
            boxShadow: '0 0 0 2px rgba(226, 132, 74, 0.2)',
          },
        },
      };
    };

    const syncVisualViewportHeight = () => {
      if (!checkoutModal.classList.contains('is-open')) return;
      const vvh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      if (vvh && vvh > 200) {
        checkoutModal.style.setProperty('--checkout-vvh', `${Math.round(vvh)}px`);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncVisualViewportHeight);
    }
    window.addEventListener('resize', syncVisualViewportHeight);

    const fetchCheckoutConfig = async ({ forceRefresh = false } = {}) => {
      if (!forceRefresh && checkoutConfig && checkoutConfig.configured && checkoutConfig.publishableKey) {
        return checkoutConfig;
      }
      const configUrl =
        typeof window.EVDEKI_SES_CONFIG_ENDPOINT === 'string' && window.EVDEKI_SES_CONFIG_ENDPOINT.trim()
          ? window.EVDEKI_SES_CONFIG_ENDPOINT.trim()
          : `${getApiBase()}/api/checkout/config`;
      const res = await fetch(configUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Ödeme yapılandırması alınamadı.');
      }
      const data = await res.json();
      checkoutConfig = data;
      return data;
    };

    const waitForStripeJs = async (timeoutMs = 8000) => {
      if (typeof window.Stripe !== 'function') {
        const hasTag = Array.from(document.scripts).some(s => (s.src || '').includes('js.stripe.com/v3'));
        if (!hasTag) {
          const s = document.createElement('script');
          s.src = 'https://js.stripe.com/v3/';
          s.async = true;
          document.head.appendChild(s);
        }
      }
      const start = Date.now();
      while (typeof window.Stripe !== 'function') {
        if (Date.now() - start > timeoutMs) {
          throw new Error('Stripe güvenli ödeme betiği yüklenemedi. Lütfen internet bağlantını kontrol edip tekrar dene.');
        }
        await new Promise(r => setTimeout(r, 120));
      }
      return window.Stripe;
    };

    const unmountPaymentElement = () => {
      isElementReady = false;
      if (paymentElement) {
        try { paymentElement.unmount(); } catch {}
        paymentElement = null;
      }
      stripeElements = null;
      if (stripeElementContainer) stripeElementContainer.innerHTML = '';
    };

    const ensurePaymentElementMounted = async () => {
      const plan = getSelectedPlan();
      const planSpec = PLAN_COPY[plan];

      if (!isFrontendGateEnabled()) {
        unmountPaymentElement();
        showGateNotice('Kayıt ve ödeme akışı şu an kapalı. Kısa süre içinde aktif edilecektir.');
        return false;
      }

      if (stripeElements && paymentElement) {
        hideGateNotice();
        try {
          stripeElements.update({
            mode: planSpec.mode,
            amount: planSpec.amount,
            appearance: buildStripeAppearance(),
          });
        } catch {}
        return true;
      }

      if (isMountingElement) return false;
      isMountingElement = true;
      hideGateNotice();
      if (elementLoading) elementLoading.style.display = 'flex';

      try {
        const cfg = await fetchCheckoutConfig({ forceRefresh: true });
        if (!cfg || cfg.publicCheckoutEnabled === false) {
          unmountPaymentElement();
          showGateNotice('Kayıt ve ödeme akışı şu an kapalı. Kısa süre içinde aktif edilecektir.');
          return false;
        }
        if (!cfg.configured || !cfg.publishableKey) {
          unmountPaymentElement();
          showGateNotice('Ödeme altyapısı henüz aktif edilmedi. Lütfen daha sonra tekrar dene.');
          return false;
        }

        const StripeFn = await waitForStripeJs();
        if (!stripeInstance) {
          stripeInstance = StripeFn(cfg.publishableKey, { locale: 'tr' });
        }

        unmountPaymentElement();
        stripeElements = stripeInstance.elements({
          mode: planSpec.mode,
          amount: planSpec.amount,
          currency: 'try',
          paymentMethodTypes: ['card'],
          locale: 'tr',
          appearance: buildStripeAppearance(),
        });

        paymentElement = stripeElements.create('payment', {
          layout: 'tabs',
          terms: {
            // Suppress Stripe's generic indefinite-subscription wording ("iptal edene kadar")
            // and present our explicit merchant-provided finite 3-payment disclosure + checkbox.
            card: 'never',
          },
          wallets: {
            applePay: 'never',
            googlePay: 'never',
            link: 'never',
          },
          fields: {
            billingDetails: {
              name: 'never',
              email: 'never',
            },
          },
        });

        paymentElement.on('ready', () => {
          isElementReady = true;
          if (elementLoading) elementLoading.style.display = 'none';
        });

        paymentElement.on('loaderror', () => {
          isElementReady = false;
          if (elementLoading) elementLoading.style.display = 'none';
          setFormError('Kart ödeme alanı yüklenemedi. Lütfen sayfayı yenileyip tekrar dene.');
        });

        paymentElement.on('change', () => {
          if (
            !isSubmittingCheckout &&
            formErrorBox &&
            formErrorBox.style.display !== 'none' &&
            Date.now() - lastFormErrorAt > 1200
          ) {
            setFormError('');
          }
        });

        paymentElement.mount('#stripePaymentElement');
        return true;
      } catch (err) {
        if (elementLoading) elementLoading.style.display = 'none';
        showGateNotice(err && err.message ? err.message : 'Güvenli ödeme alanı şu an yüklenemedi.');
        return false;
      } finally {
        isMountingElement = false;
      }
    };

    const syncPlanUi = () => {
      const plan = getSelectedPlan();
      const planSpec = PLAN_COPY[plan];
      document.querySelectorAll('.checkout-plan-option').forEach(opt => {
        const radio = opt.querySelector('input[type="radio"]');
        opt.classList.toggle('is-selected', Boolean(radio && radio.checked));
      });
      if (installmentDisclosure) {
        installmentDisclosure.style.display = plan === 'installment_3' ? 'block' : 'none';
      }
      if (installmentMandateNote) {
        installmentMandateNote.style.display = plan === 'installment_3' ? 'block' : 'none';
      }
      if (plan !== 'installment_3' && installmentError) {
        installmentError.style.display = 'none';
      }
      if (payBtnLabel && !isSubmittingCheckout) {
        payBtnLabel.textContent = planSpec.payCta;
      }
      if (stripeElements) {
        try {
          stripeElements.update({
            mode: planSpec.mode,
            amount: planSpec.amount,
          });
        } catch {}
      }
      if (activeSession && activeSession.plan !== plan) {
        activeSession = null;
      }
      // Invalidate previous idempotency key when plan changes
      attemptIdempotencyKey = null;
    };

    const persistActiveSession = (sess) => {
      try {
        if (!sess) {
          sessionStorage.removeItem(STORAGE_KEY);
        } else {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            orderId: sess.orderId,
            statusToken: sess.statusToken,
            plan: sess.plan,
            paymentSubmitted: Boolean(sess.paymentSubmitted),
            savedAt: sess.savedAt || Date.now(),
          }));
        }
      } catch {}
    };

    const readPersistedSession = () => {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };

    const fetchAuthoritativeStatus = async (orderId, statusToken) => {
      const res = await fetch(
        `${getApiBase()}/api/checkout/status?orderId=${encodeURIComponent(orderId)}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'X-Order-Status-Token': statusToken,
          },
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.ok) {
        throw new Error((data && data.error) || 'Ödeme durumu sorgulanamadı.');
      }
      return data;
    };

    const pollServerOrderStatus = async (
      orderId,
      statusToken,
      {
        maxAttempts = 14,
        intervalMs = 1500,
        processingHeading = 'Ödemen doğrulanıyor',
        processingMessage = 'Ödeme onayın sunucu tarafında doğrulanıyor. Lütfen pencereyi kapatmadan birkaç saniye bekle.',
      } = {}
    ) => {
      if (isPollingStatus) return;
      isPollingStatus = true;
      showResultState('processing');
      if (processingTitle) processingTitle.textContent = processingHeading;
      if (processingText) processingText.textContent = processingMessage;
      if (processingRef) {
        processingRef.textContent = `Sipariş Referansı: ${orderId}`;
        processingRef.style.display = 'block';
      }

      try {
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          let st;
          try {
            st = await fetchAuthoritativeStatus(orderId, statusToken);
          } catch {
            st = null;
          }

          if (st) {
            if (st.registrationConfirmed === true) {
              persistActiveSession(null);
              clearPersistedIdempotencyKey();
              if (successTitle) {
                successTitle.textContent = 'Ödemen doğrulandı, kaydın alındı.';
              }
              if (successText) {
                successText.textContent = st.plan === 'installment_3'
                  ? '5.400 TL tutarındaki ilk ödemen ve 3 ödemeli planın (toplam 16.200 TL) doğrulandı; Evdeki Ses kaydın alındı. Kalan 2 ödeme takip eden fatura aylarında otomatik tahsil edilir ve 3. ödemeden sonra plan otomatik sona erer. Üyelik alanı aktivasyonun ve giriş bilgilerin kontrol sonrasında e-posta adresine ayrıca iletilecektir.'
                  : '15.500 TL peşin ödemen doğrulandı ve Evdeki Ses kaydın alındı. Üyelik alanı aktivasyonun ve giriş bilgilerin kontrol sonrasında e-posta adresine ayrıca iletilecektir.';
              }
              if (successRef) {
                successRef.textContent = `Sipariş Referansı: ${orderId}`;
                successRef.style.display = 'block';
              }
              showResultState('success');
              return;
            }

            if (st.status === 'failed' || st.status === 'canceled') {
              persistActiveSession(null);
              if (failedTitle) failedTitle.textContent = 'Ödeme tamamlanamadı';
              if (failedText) {
                failedText.textContent = st.failureMessage || 'Kart ödemen onaylanmadı. Farklı bir kartla veya kart bilgilerini kontrol ederek yeniden deneyebilirsin.';
              }
              showResultState('failed');
              return;
            }
          }

          if (attempt < maxAttempts) {
            await new Promise(r => setTimeout(r, intervalMs));
          }
        }

        // Still not confirmed within polling window — NEVER claim success or imply a second payment
        if (pendingTitle) pendingTitle.textContent = 'Ödeme durumu kontrol bekliyor';
        if (pendingText) {
          pendingText.innerHTML = 'Ödemen işleniyor olabilir. Mükerrer çekim oluşmaması için tekrar ödeme yapmadan önce durumu yeniden kontrol et veya sipariş referansınla <a href="mailto:destek@niluferormanli.com">destek@niluferormanli.com</a> adresinden bize ulaş.';
        }
        if (pendingRef) {
          pendingRef.textContent = `Sipariş Referansı: ${orderId}`;
        }
        if (recheckStatusBtn) recheckStatusBtn.style.display = '';
        showResultState('pending');
      } finally {
        isPollingStatus = false;
      }
    };

    const openCheckout = (e) => {
      if (e) e.preventDefault();
      if (typeof closeMobileNav === 'function' && typeof isMobileNavOpen !== 'undefined' && isMobileNavOpen) {
        closeMobileNav({ restoreScroll: false });
      }

      previousActiveElement = document.activeElement;
      checkoutModal.setAttribute('data-modal-theme', getActiveSectionTheme());
      checkoutModal.classList.add('is-open');
      checkoutModal.setAttribute('aria-hidden', 'false');
      syncVisualViewportHeight();
      updateInstallmentScheduleDates();
      syncPlanUi();
      updateModalScrollLock();

      if (!isPollingStatus && (!statusBox || statusBox.style.display === 'none')) {
        showStep('details');
        ensurePaymentElementMounted();
      }

      if (detailsStep && detailsStep.style.display !== 'none' && firstNameInput) {
        setTimeout(() => firstNameInput.focus(), 120);
      }
    };

    const closeCheckout = (e) => {
      if (e) e.preventDefault();
      if (isSubmittingCheckout || isPollingStatus) return;
      checkoutModal.classList.remove('is-open');
      checkoutModal.setAttribute('aria-hidden', 'true');
      checkoutModal.style.removeProperty('--checkout-vvh');
      updateModalScrollLock();
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        previousActiveElement.focus();
      }
    };

    openTriggers.forEach(btn => btn.addEventListener('click', openCheckout));
    closeTriggers.forEach(btn => btn.addEventListener('click', closeCheckout));

    document.addEventListener('keydown', (e) => {
      if (!checkoutModal.classList.contains('is-open')) return;
      const legalModalEl = document.getElementById('legalModal');
      const cookieModalEl = document.getElementById('cookieModal');
      const hasTopModal =
        (legalModalEl && legalModalEl.classList.contains('is-open')) ||
        (cookieModalEl && cookieModalEl.classList.contains('is-open'));

      if (e.key === 'Escape' && !hasTopModal) {
        e.stopImmediatePropagation();
        closeCheckout();
        return;
      }

      if (e.key === 'Tab' && !hasTopModal) {
        const focusable = Array.from(
          checkoutModal.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
          )
        ).filter(el => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === firstEl || !checkoutModal.contains(document.activeElement)) {
            e.preventDefault();
            lastEl.focus();
          }
        } else if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    });

    planRadios.forEach(radio => {
      radio.addEventListener('change', syncPlanUi);
    });

    [firstNameInput, lastNameInput, emailInput].forEach(input => {
      if (!input) return;
      input.addEventListener('input', () => {
        input.classList.remove('has-error');
        input.removeAttribute('aria-invalid');
        setFormError('');
        attemptIdempotencyKey = null;
        if (input === emailInput && activeSession && activeSession.email !== input.value.trim().toLowerCase()) {
          activeSession = null;
        }
      });
    });

    if (agreeTerms) {
      agreeTerms.addEventListener('change', () => {
        if (agreeTerms.checked) {
          if (termsError) termsError.style.display = 'none';
          const lbl = agreeTerms.closest('.checkout-checkbox-label');
          if (lbl) lbl.classList.remove('has-error');
        }
      });
    }

    if (agreeInstallment) {
      agreeInstallment.addEventListener('change', () => {
        if (agreeInstallment.checked) {
          if (installmentError) installmentError.style.display = 'none';
          const lbl = agreeInstallment.closest('.checkout-checkbox-label');
          if (lbl) lbl.classList.remove('has-error');
        }
      });
    }

    // Single-Step Hybrid Submit:
    // 1) Validate customer + legal consents
    // 2) Validate card fields via stripeElements.submit() BEFORE creating server intent
    // 3) Create or reuse authoritative server PaymentIntent/Subscription (/api/checkout/create-session)
    // 4) Confirm payment with 3DS support (stripe.confirmPayment)
    // 5) Poll authoritative server status (/api/checkout/status)
    if (customerForm) {
      customerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSubmittingCheckout) return;

        setFormError('');
        const plan = getSelectedPlan();
        const firstName = firstNameInput ? firstNameInput.value.trim() : '';
        const lastName = lastNameInput ? lastNameInput.value.trim() : '';
        const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        let firstInvalid = null;

        [firstNameInput, lastNameInput, emailInput].forEach(inp => {
          if (!inp) return;
          inp.classList.remove('has-error');
          inp.removeAttribute('aria-invalid');
        });

        if (firstName.length < 2) {
          if (firstNameInput) {
            firstNameInput.classList.add('has-error');
            firstNameInput.setAttribute('aria-invalid', 'true');
          }
          firstInvalid = firstInvalid || firstNameInput;
        }
        if (lastName.length < 2) {
          if (lastNameInput) {
            lastNameInput.classList.add('has-error');
            lastNameInput.setAttribute('aria-invalid', 'true');
          }
          firstInvalid = firstInvalid || lastNameInput;
        }
        if (!email || !emailRegex.test(email)) {
          if (emailInput) {
            emailInput.classList.add('has-error');
            emailInput.setAttribute('aria-invalid', 'true');
          }
          firstInvalid = firstInvalid || emailInput;
        }

        if (firstInvalid) {
          setFormError('Lütfen ad, soyad ve geçerli bir e-posta adresi gir.');
          firstInvalid.focus();
          return;
        }

        if (plan === 'installment_3' && (!agreeInstallment || !agreeInstallment.checked)) {
          if (installmentError) installmentError.style.display = 'block';
          const lbl = agreeInstallment ? agreeInstallment.closest('.checkout-checkbox-label') : null;
          if (lbl) lbl.classList.add('has-error');
          if (installmentDisclosure) installmentDisclosure.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (agreeInstallment) agreeInstallment.focus();
          return;
        }

        if (!agreeTerms || !agreeTerms.checked) {
          if (termsError) termsError.style.display = 'block';
          const lbl = agreeTerms ? agreeTerms.closest('.checkout-checkbox-label') : null;
          if (lbl) lbl.classList.add('has-error');
          if (agreeTerms) agreeTerms.focus();
          return;
        }

        if (!isFrontendGateEnabled()) {
          setFormError('Kayıt ve ödeme akışı şu an kapalı. Kısa süre içinde aktif edilecektir.');
          return;
        }

        if (!stripeInstance || !stripeElements || !isElementReady) {
          const mounted = await ensurePaymentElementMounted();
          if (!mounted || !stripeInstance || !stripeElements) {
            setFormError('Kart ödeme alanı henüz hazır değil. Lütfen birkaç saniye bekleyip tekrar dene.');
            return;
          }
          if (!isElementReady) {
            setFormError('Kart ödeme alanı yükleniyor. Lütfen kart bilgilerini girip tekrar dene.');
            return;
          }
        }

        isSubmittingCheckout = true;
        if (payBtn) payBtn.disabled = true;
        if (payBtnLabel) payBtnLabel.textContent = 'Ödeme işleniyor…';

        try {
          // Validate Stripe card fields BEFORE creating any server-side session
          const { error: submitError } = await stripeElements.submit();
          if (submitError) {
            setFormError(mapStripeErrorTr(submitError));
            return;
          }

          // Authenticated admin preview guard: validate form + live Stripe Element only,
          // NEVER create a live PaymentIntent, Subscription, D1 order, or Kartra submission.
          if (window.EVDEKI_SES_PREVIEW_ONLY === true) {
            setFormError(
              'Önizleme modu: Form bilgileri, onaylar ve canlı Stripe kart alanları doğrulandı. Canlı ödeme, abonelik ve sipariş oluşturma bu önizlemede devre dışıdır.',
              { isPreviewInfo: true }
            );
            return;
          }

          if (!attemptIdempotencyKey) {
            attemptIdempotencyKey = getOrCreatePersistedIdempotencyKey(plan, email);
          }

          const createRes = await fetch(`${getApiBase()}/api/checkout/create-session`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': attemptIdempotencyKey,
            },
            body: JSON.stringify({
              plan,
              firstName,
              lastName,
              email,
              termsAccepted: true,
              installmentConsentAccepted: plan === 'installment_3',
              installmentMandateVersion:
                plan === 'installment_3'
                  ? ((installmentMandateNote && installmentMandateNote.getAttribute('data-mandate-version')) || 'eds_inst3_v1_2026_12_09')
                  : null,
              marketingConsent: Boolean(agreeMarketing && agreeMarketing.checked),
              marketingConsentTextVersion:
                agreeMarketing && agreeMarketing.checked
                  ? (agreeMarketing.getAttribute('data-consent-version') || 'eds_mkt_v2_2026_12_08')
                  : null,
              idempotencyKey: attemptIdempotencyKey,
            }),
          });

          const sessionData = await createRes.json().catch(() => null);
          if (!createRes.ok || !sessionData || !sessionData.ok || !sessionData.clientSecret) {
            throw new Error(
              (sessionData && sessionData.error) ||
              'Ödeme oturumu başlatılamadı. Lütfen bilgilerini kontrol edip tekrar dene.'
            );
          }

          activeSession = {
            orderId: sessionData.orderId,
            statusToken: sessionData.statusToken,
            clientSecret: sessionData.clientSecret,
            plan,
            firstName,
            lastName,
            email,
            paymentSubmitted: true,
            savedAt: Date.now(),
          };
          persistActiveSession(activeSession);

          // Clean return_url with ONLY opaque order_id (NEVER customer PII in query params)
          const returnUrl = new URL(window.location.href);
          returnUrl.search = '';
          returnUrl.hash = '';
          returnUrl.searchParams.set('checkout_return', '1');
          returnUrl.searchParams.set('order_id', activeSession.orderId);

          const { error } = await stripeInstance.confirmPayment({
            elements: stripeElements,
            clientSecret: activeSession.clientSecret,
            confirmParams: {
              return_url: returnUrl.toString(),
              payment_method_data: {
                billing_details: {
                  name: `${firstName} ${lastName}`.trim(),
                  email,
                },
              },
            },
            redirect: 'if_required',
          });

          if (error) {
            // Stripe returned an explicit rejection/cancel — safe to retry with same order
            activeSession.paymentSubmitted = false;
            persistActiveSession(activeSession);
            setFormError(mapStripeErrorTr(error));
            return;
          }

          // NEVER display confirmed success from client-side response alone.
          // Always verify authoritative payment & schedule state via backend status endpoint.
          await pollServerOrderStatus(activeSession.orderId, activeSession.statusToken);
        } catch (err) {
          // If an order session was already created & submitted, NEVER ask the user to pay blindly;
          // verify authoritative status first so a network drop cannot cause duplicate charges.
          if (activeSession && activeSession.orderId && activeSession.statusToken && activeSession.paymentSubmitted) {
            await pollServerOrderStatus(activeSession.orderId, activeSession.statusToken, {
              maxAttempts: 6,
              intervalMs: 1500,
              processingHeading: 'Bağlantı kesildi, durum kontrol ediliyor',
              processingMessage: 'Bağlantı kesintisi nedeniyle işlemin sonucu sunucudan doğrulanıyor. Mükerrer çekim oluşmaması için lütfen bekle.',
            });
          } else {
            setFormError(err && err.message ? err.message : 'Ödeme onaylanırken bir hata oluştu. Lütfen tekrar dene.');
          }
        } finally {
          isSubmittingCheckout = false;
          if (payBtn) payBtn.disabled = false;
          if (payBtnLabel) {
            payBtnLabel.textContent = PLAN_COPY[getSelectedPlan()].payCta;
          }
        }
      });
    }

    // Re-check pending payment status manually
    if (recheckStatusBtn) {
      recheckStatusBtn.addEventListener('click', () => {
        if (window.EVDEKI_SES_PREVIEW_ONLY === true) {
          if (pendingText) {
            pendingText.textContent = 'Önizleme simülasyonu: Gerçek üretimde bu düğme mevcut sipariş referansı üzerinden sunucu durumunu yeniden sorgular ve yeni ödeme başlatmaz.';
          }
          return;
        }
        const sess = activeSession || readPersistedSession();
        if (sess && sess.orderId && sess.statusToken) {
          pollServerOrderStatus(sess.orderId, sess.statusToken, { maxAttempts: 8, intervalMs: 1500 });
        }
      });
    }

    // Retry after authoritatively failed/canceled payment
    if (retryPaymentBtn) {
      retryPaymentBtn.addEventListener('click', () => {
        setFormError('');
        if (window.EVDEKI_SES_PREVIEW_ONLY === true) {
          clearPreviewScenarioBanner();
          showStep('details');
          ensurePaymentElementMounted();
          return;
        }
        persistActiveSession(null);
        clearPersistedIdempotencyKey();
        activeSession = null;
        showStep('details');
        ensurePaymentElementMounted();
      });
    }

    // Handle 3D Secure redirect return AND interrupted-session page refresh recovery
    const handle3dsRedirectReturn = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const is3dsReturn = params.get('checkout_return') === '1';
        const returnedOrderId = params.get('order_id');
        const saved = readPersistedSession();

        if (is3dsReturn) {
          // Remove checkout return query params from URL cleanly
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('checkout_return');
          cleanUrl.searchParams.delete('order_id');
          cleanUrl.searchParams.delete('payment_intent');
          cleanUrl.searchParams.delete('payment_intent_client_secret');
          cleanUrl.searchParams.delete('redirect_status');
          window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);

          if (saved && saved.orderId && saved.statusToken && (!returnedOrderId || returnedOrderId === saved.orderId)) {
            activeSession = saved;
            openCheckout();
            pollServerOrderStatus(saved.orderId, saved.statusToken, {
              processingHeading: '3D Secure dönüşü doğrulanıyor',
              processingMessage: 'Banka doğrulama dönüşün alındı. Ödeme sonucun sunucu tarafından kesinleştiriliyor; lütfen bekle.',
            });
            return;
          }

          if (returnedOrderId) {
            openCheckout();
            if (pendingTitle) pendingTitle.textContent = '3D Secure dönüşü kontrol bekliyor';
            if (pendingText) {
              pendingText.innerHTML = '3D Secure doğrulamasından döndün ancak bu tarayıcı sekmesinde önceki oturum bilgisi bulunamadı. Mükerrer çekim oluşmaması için tekrar ödeme yapma; sipariş referansınla <a href="mailto:destek@niluferormanli.com">destek@niluferormanli.com</a> adresinden ödeme durumunu teyit et.';
            }
            if (pendingRef) pendingRef.textContent = `Sipariş Referansı: ${returnedOrderId}`;
            if (recheckStatusBtn) recheckStatusBtn.style.display = 'none';
            showResultState('pending');
            return;
          }
        }

        // Plain page refresh while a submitted payment session is still pending (< 30 min)
        if (
          saved &&
          saved.paymentSubmitted === true &&
          saved.orderId &&
          saved.statusToken &&
          (!saved.savedAt || Date.now() - Number(saved.savedAt) < 30 * 60 * 1000)
        ) {
          activeSession = saved;
          openCheckout();
          pollServerOrderStatus(saved.orderId, saved.statusToken, {
            processingHeading: 'Önceki oturum kontrol ediliyor',
            processingMessage: 'Önceki ödeme oturumun bulundu. Mükerrer çekimi önlemek için mevcut işlemin durumu sunucudan doğrulanıyor; lütfen bekle.',
          });
        }
      } catch {}
    };

    // Admin-only Customer Experience Preview Scenario Controller
    // Active STRICTLY when window.EVDEKI_SES_PREVIEW_ONLY === true (injected only on authenticated admin preview).
    let previewScenarioTag = null;
    const clearPreviewScenarioBanner = () => {
      if (previewScenarioTag && previewScenarioTag.parentNode) {
        previewScenarioTag.parentNode.removeChild(previewScenarioTag);
      }
      previewScenarioTag = null;
    };
    const setPreviewScenarioBanner = (label) => {
      clearPreviewScenarioBanner();
      if (!modalBody || !label) return;
      const el = document.createElement('div');
      el.id = 'checkoutPreviewScenarioBadge';
      el.setAttribute('role', 'status');
      el.style.cssText = 'margin:0 0 14px;padding:8px 12px;border-radius:8px;border:1px dashed rgba(226,132,74,0.65);background:rgba(226,132,74,0.12);font-size:12px;line-height:1.45;font-weight:600;';
      el.textContent = `SİMÜLE ÖNİZLEME (Gerçek ödeme/işlem yapılmaz): ${label}`;
      modalBody.insertBefore(el, modalBody.firstChild);
      previewScenarioTag = el;
    };

    if (window.EVDEKI_SES_PREVIEW_ONLY === true) {
      const SAMPLE_REF = 'ÖNİZLEME-EDS-2026-0001';
      const setPlanSelection = (planVal) => {
        const target = checkoutModal.querySelector(`input[name="checkoutPlan"][value="${planVal}"]`);
        if (target) {
          target.checked = true;
          syncPlanUi();
        }
      };

      window.__EVDEKI_SES_PREVIEW_API = {
        applyScenario(scenarioId) {
          isSubmittingCheckout = false;
          isPollingStatus = false;
          setFormError('');
          hideGateNotice();
          if (recheckStatusBtn) recheckStatusBtn.style.display = '';
          if (processingRef) processingRef.style.display = 'none';
          if (successRef) successRef.style.display = 'none';

          if (!checkoutModal.classList.contains('is-open')) {
            openCheckout();
          }

          if (!scenarioId || scenarioId === 'live_form') {
            clearPreviewScenarioBanner();
            showStep('details');
            setPlanSelection('full');
            ensurePaymentElementMounted();
            return { ok: true, scenario: 'live_form', simulated: false };
          }

          switch (scenarioId) {
            case 'processing':
              setPreviewScenarioBanner('Ödeme İşleniyor');
              if (processingTitle) processingTitle.textContent = 'Ödemen doğrulanıyor';
              if (processingText) processingText.textContent = 'Ödeme onayın sunucu tarafında doğrulanıyor. Lütfen pencereyi kapatmadan birkaç saniye bekle.';
              if (processingRef) {
                processingRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
                processingRef.style.display = 'block';
              }
              showResultState('processing');
              break;

            case 'threeds_transition':
              setPreviewScenarioBanner('3D Secure Geçiş / Dönüş (Banka ekranı simüle edilmez)');
              if (processingTitle) processingTitle.textContent = '3D Secure dönüşü doğrulanıyor';
              if (processingText) processingText.textContent = 'Banka 3D Secure doğrulama dönüşün alındı. Ödeme sonucun sunucu tarafından kesinleştiriliyor; lütfen pencereyi kapatmadan bekle. (Gerçek banka 3DS ekranı banka/Stripe tarafından sunulur.)';
              if (processingRef) {
                processingRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
                processingRef.style.display = 'block';
              }
              showResultState('processing');
              break;

            case 'success_full':
              setPreviewScenarioBanner('Peşin Ödeme Başarılı (15.500 TL)');
              if (successTitle) successTitle.textContent = 'Ödemen doğrulandı, kaydın alındı.';
              if (successText) successText.textContent = '15.500 TL peşin ödemen doğrulandı ve Evdeki Ses kaydın alındı. Üyelik alanı aktivasyonun ve giriş bilgilerin kontrol sonrasında e-posta adresine ayrıca iletilecektir.';
              if (successRef) {
                successRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
                successRef.style.display = 'block';
              }
              showResultState('success');
              break;

            case 'success_installment':
              setPreviewScenarioBanner('İlk Ödeme Başarılı (5.400 TL · 3 Ödemeli Plan)');
              if (successTitle) successTitle.textContent = 'Ödemen doğrulandı, kaydın alındı.';
              if (successText) successText.textContent = '5.400 TL tutarındaki ilk ödemen ve 3 ödemeli planın (toplam 16.200 TL) doğrulandı; Evdeki Ses kaydın alındı. Kalan 2 ödeme takip eden fatura aylarında otomatik tahsil edilir ve 3. ödemeden sonra plan otomatik sona erer. Üyelik alanı aktivasyonun ve giriş bilgilerin kontrol sonrasında e-posta adresine ayrıca iletilecektir.';
              if (successRef) {
                successRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
                successRef.style.display = 'block';
              }
              showResultState('success');
              break;

            case 'paid_activation_pending':
              setPreviewScenarioBanner('Ödeme Alındı · Manuel Kartra Üyelik Aktivasyonu Bekleniyor');
              if (successTitle) successTitle.textContent = 'Ödemen alındı — üyelik aktivasyonu hazırlanıyor';
              if (successText) successText.textContent = '15.500 TL ödemen doğrulandı ve siparişin kaydedildi. Üyelik alanı erişimin manuel kontrol sonrasında aktif edilecek; hoş geldin ve giriş bilgilerin e-posta adresine ayrıca gönderilecektir. Tekrar ödeme yapmana gerek yoktur.';
              if (successRef) {
                successRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
                successRef.style.display = 'block';
              }
              showResultState('success');
              break;

            case 'membership_ready_gap':
              setPreviewScenarioBanner('Mimari Boşluk: "Üyelik Hazır" Durumu Mevcut Mimaride Desteklenmiyor');
              if (pendingTitle) pendingTitle.textContent = 'Bu ekran mevcut mimaride üretilmiyor';
              if (pendingText) {
                pendingText.textContent = 'Mevcut üretim mimarisinde Kartra üyelik aktivasyonu ödeme sonrasında operatör tarafından manuel EDS-PURCHASED etiketiyle yapılır ve giriş bilgileri e-posta ile iletilir. Checkout modalı canlı Kartra üyelik durumu veya giriş bağlantısı sorgulamaz; bu nedenle kurgusal bir "Üyeliğe Git" ekranı gösterilmemektedir.';
              }
              if (pendingRef) pendingRef.textContent = 'Mimari Durum: Ödeme onayı (D1/Stripe) ≠ Anlık üyelik aktivasyonu (Kartra manuel onay)';
              if (recheckStatusBtn) recheckStatusBtn.style.display = 'none';
              showResultState('pending');
              break;

            case 'verification_pending':
              setPreviewScenarioBanner('Ödeme Doğrulaması Beklemede (Webhook Gecikmesi)');
              if (pendingTitle) pendingTitle.textContent = 'Ödeme durumu kontrol bekliyor';
              if (pendingText) {
                pendingText.innerHTML = 'Ödemen işleniyor olabilir. Mükerrer çekim oluşmaması için tekrar ödeme yapmadan önce durumu yeniden kontrol et veya sipariş referansınla <a href="mailto:destek@niluferormanli.com">destek@niluferormanli.com</a> adresinden bize ulaş.';
              }
              if (pendingRef) pendingRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
              showResultState('pending');
              break;

            case 'card_declined':
              setPreviewScenarioBanner('Kart Reddedildi (Tekrar Deneme Güvenli)');
              if (failedTitle) failedTitle.textContent = 'Ödeme tamamlanamadı';
              if (failedText) failedText.textContent = 'Kartın bankan tarafından onaylanmadı. Farklı bir kartla veya kartının internet ve yurt dışı işlemlerine açık olduğunu kontrol ederek yeniden deneyebilirsin.';
              showResultState('failed');
              break;

            case 'auth_failed':
              setPreviewScenarioBanner('3D Secure Doğrulaması İptal Edildi veya Başarısız');
              if (failedTitle) failedTitle.textContent = '3D Secure doğrulaması tamamlanamadı';
              if (failedText) failedText.textContent = 'Bankanın 3D Secure güvenlik doğrulaması iptal edildi veya onaylanmadı. Kartından tahsilat yapılmadı; doğrulamayı tamamlayarak veya farklı bir kartla tekrar deneyebilirsin.';
              showResultState('failed');
              break;

            case 'network_interruption':
              setPreviewScenarioBanner('Ağ Bağlantısı Kesildi (Mükerrer Çekim Koruması)');
              if (pendingTitle) pendingTitle.textContent = 'Bağlantı kesildi — ödeme durumu kontrol edilmeli';
              if (pendingText) {
                pendingText.innerHTML = 'İnternet bağlantısı kesildiği için ödeme sonucu alınamadı. Mükerrer çekim oluşmaması için yeni bir ödeme başlatmadan önce aşağıdan mevcut sipariş durumunu kontrol et veya <a href="mailto:destek@niluferormanli.com">destek@niluferormanli.com</a> adresine yaz.';
              }
              if (pendingRef) pendingRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
              showResultState('pending');
              break;

            case 'refresh_recovery':
              setPreviewScenarioBanner('Sayfa Yenileme / Kesintili Oturum Kurtarma');
              if (processingTitle) processingTitle.textContent = 'Önceki oturum kontrol ediliyor';
              if (processingText) processingText.textContent = 'Önceki ödeme oturumun bulundu. Mükerrer çekimi önlemek için mevcut işlemin durumu sunucudan doğrulanıyor; lütfen bekle.';
              if (processingRef) {
                processingRef.textContent = `Sipariş Referansı: ${SAMPLE_REF}`;
                processingRef.style.display = 'block';
              }
              showResultState('processing');
              break;

            case 'duplicate_customer':
              setPreviewScenarioBanner('Mükerrer / Zaten Kayıtlı Katılımcı (HTTP 409)');
              showStep('details');
              setPlanSelection('full');
              ensurePaymentElementMounted();
              setFormError('Bu e-posta adresi ile Evdeki Ses için onaylanmış veya işlenmekte olan bir kaydın zaten bulunuyor. Mükerrer ödeme önlendi; yardıma ihtiyacın varsa destek@niluferormanli.com adresinden bize ulaşabilirsin.');
              if (modalBody) modalBody.scrollTop = modalBody.scrollHeight;
              break;

            case 'checkout_closed':
              setPreviewScenarioBanner('Kayıt ve Ödeme Kapalı (Public Gate Kapalı)');
              showStep('details');
              unmountPaymentElement();
              showGateNotice('Kayıt ve ödeme akışı şu an kapalı. Kısa süre içinde aktif edilecektir.');
              if (modalBody) modalBody.scrollTop = 0;
              break;

            case 'unexpected_error':
              setPreviewScenarioBanner('Beklenmeyen Teknik Hata');
              showStep('details');
              setPlanSelection('full');
              ensurePaymentElementMounted();
              setFormError('Ödeme oturumu oluşturulurken beklenmeyen bir teknik hata oluştu. Lütfen birkaç saniye sonra tekrar dene; sorun devam ederse destek@niluferormanli.com adresinden bize ulaş.');
              if (modalBody) modalBody.scrollTop = modalBody.scrollHeight;
              break;

            default:
              return { ok: false, error: 'Unknown scenario' };
          }
          return { ok: true, scenario: scenarioId, simulated: true };
        },
      };
    }

    updateInstallmentScheduleDates();
    syncPlanUi();
    handle3dsRedirectReturn();
  };

  initCheckoutModal();

  // ═══════════════════════════════════════════════════════════
  // IN-PAGE LEGAL READER MODAL & TAB CONTROLLER
  // ═══════════════════════════════════════════════════════════
  const initLegalModals = () => {
    const legalModal = document.getElementById('legalModal');
    if (!legalModal) return;

    const closeTriggers = document.querySelectorAll('[data-close-legal="true"]');
    const legalLinks = document.querySelectorAll('[data-legal]');
    const tabs = legalModal.querySelectorAll('.legal-modal-tab');
    const views = legalModal.querySelectorAll('.legal-modal-view');
    const extLink = document.getElementById('legalModalExternalLink');

    const docUrls = {
      'on-bilgilendirme': 'legal/on-bilgilendirme.html',
      'mesafeli-satis': 'legal/mesafeli-satis.html',
      'iptal-iade': 'legal/iptal-iade.html',
      'katilim-kosullari': 'legal/katilim-kosullari.html',
      'gizlilik': 'legal/gizlilik.html',
      'kvkk': 'legal/gizlilik.html',
      'cerez': 'legal/cerez.html',
      'kullanim': 'legal/katilim-kosullari.html'
    };

    const activateTab = (docKey) => {
      const canonicalKey = (docKey === 'kvkk') ? 'gizlilik' : (docKey === 'kullanim') ? 'katilim-kosullari' : docKey;

      tabs.forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-legal-tab') === canonicalKey);
      });

      views.forEach(view => {
        view.classList.toggle('active', view.id === `legalView-${canonicalKey}`);
      });

      if (extLink && docUrls[canonicalKey]) {
        extLink.href =
          typeof window.EVDEKI_SES_LEGAL_PREVIEW_BASE === 'string' && window.EVDEKI_SES_LEGAL_PREVIEW_BASE
            ? `${window.EVDEKI_SES_LEGAL_PREVIEW_BASE}${encodeURIComponent(canonicalKey)}`
            : docUrls[canonicalKey];
      }

      // Scroll modal body to top on tab change
      const body = document.getElementById('legalModalBody');
      if (body) body.scrollTop = 0;
    };

    const openLegalModal = (docKey, triggerEl) => {
      // If mobile navigation is open, close it first cleanly
      if (typeof closeMobileNav === 'function' && typeof isMobileNavOpen !== 'undefined' && isMobileNavOpen) {
        closeMobileNav({ restoreScroll: false });
      }

      activateTab(docKey);
      const theme = getActiveSectionTheme(triggerEl);
      legalModal.setAttribute('data-modal-theme', theme);
      legalModal.classList.add('is-open');
      legalModal.setAttribute('aria-hidden', 'false');
      updateModalScrollLock();
    };

    const closeLegalModal = () => {
      legalModal.classList.remove('is-open');
      legalModal.setAttribute('aria-hidden', 'true');
      updateModalScrollLock();
    };

    legalLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        // Let middle click or Ctrl/Cmd click open actual standalone page in new tab
        if (e.button === 1 || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        const docKey = link.getAttribute('data-legal');
        openLegalModal(docKey, link);
      });
    });

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const docKey = tab.getAttribute('data-legal-tab');
        activateTab(docKey);
      });
    });

    closeTriggers.forEach(btn => {
      btn.addEventListener('click', closeLegalModal);
    });
  };

  initLegalModals();

  // ═══════════════════════════════════════════════════════════
  // COOKIE PREFERENCES MODAL
  // ═══════════════════════════════════════════════════════════
  const initCookiePreferencesModal = () => {
    const cookieModal = document.getElementById('cookieModal');
    if (!cookieModal) return;

    const openTriggers = document.querySelectorAll('[data-open-cookies="true"], .footer-cookie-pref-btn');
    const closeTriggers = document.querySelectorAll('[data-close-cookies="true"]');
    const saveBtn = document.getElementById('saveCookiePreferencesBtn');
    const funcInput = document.getElementById('cookieFunc');
    const analyticsInput = document.getElementById('cookieAnalytics');

    // Helper: synchronize modal checkboxes with stored preferences or set defaults (OFF on first visit)
    const syncModalInputsFromStorage = () => {
      try {
        const stored = localStorage.getItem('evdeki_cookie_consent');
        if (stored) {
          const saved = JSON.parse(stored);
          if (funcInput) funcInput.checked = Boolean(saved.functional);
          if (analyticsInput) analyticsInput.checked = Boolean(saved.analytics);
        } else {
          // KVKK / GDPR compliance: Non-essential cookies must start unchecked (off) on initial visit
          if (funcInput) funcInput.checked = false;
          if (analyticsInput) analyticsInput.checked = false;
        }
      } catch (_) {
        if (funcInput) funcInput.checked = false;
        if (analyticsInput) analyticsInput.checked = false;
      }
    };

    // Run on init
    syncModalInputsFromStorage();

    const openCookieModal = (e) => {
      if (e) e.preventDefault();
      // Ensure switches accurately reflect current stored state whenever opened
      syncModalInputsFromStorage();

      // If mobile navigation is open, close it first cleanly
      if (typeof closeMobileNav === 'function' && typeof isMobileNavOpen !== 'undefined' && isMobileNavOpen) {
        closeMobileNav({ restoreScroll: false });
      }

      cookieModal.setAttribute('data-modal-theme', getActiveSectionTheme());
      cookieModal.classList.add('is-open');
      cookieModal.setAttribute('aria-hidden', 'false');
      updateModalScrollLock();
    };

    const closeCookieModal = () => {
      cookieModal.classList.remove('is-open');
      cookieModal.setAttribute('aria-hidden', 'true');
      updateModalScrollLock();
    };

    openTriggers.forEach(btn => {
      btn.addEventListener('click', openCookieModal);
    });

    closeTriggers.forEach(btn => {
      btn.addEventListener('click', closeCookieModal);
    });

    // Cookie Consent Banner Handling
    const cookieBanner = document.getElementById('cookieBanner');
    const acceptAllBtn = document.getElementById('cookieAcceptAll');
    const rejectNonEssentialBtn = document.getElementById('cookieRejectNonEssential');

    const hasStoredConsent = () => {
      try {
        return !!localStorage.getItem('evdeki_cookie_consent');
      } catch (_) {
        return false;
      }
    };

    if (cookieBanner && !hasStoredConsent()) {
      setTimeout(() => {
        cookieBanner.classList.add('is-visible');
      }, 700);
    }

    if (acceptAllBtn) {
      acceptAllBtn.addEventListener('click', () => {
        const preferences = {
          necessary: true,
          functional: true,
          analytics: true,
          timestamp: new Date().toISOString()
        };
        try {
          localStorage.setItem('evdeki_cookie_consent', JSON.stringify(preferences));
        } catch (_) {}
        if (funcInput) funcInput.checked = true;
        if (analyticsInput) analyticsInput.checked = true;
        if (cookieBanner) cookieBanner.classList.remove('is-visible');
      });
    }

    if (rejectNonEssentialBtn) {
      rejectNonEssentialBtn.addEventListener('click', () => {
        const preferences = {
          necessary: true,
          functional: false,
          analytics: false,
          timestamp: new Date().toISOString()
        };
        try {
          localStorage.setItem('evdeki_cookie_consent', JSON.stringify(preferences));
        } catch (_) {}
        if (funcInput) funcInput.checked = false;
        if (analyticsInput) analyticsInput.checked = false;
        if (cookieBanner) cookieBanner.classList.remove('is-visible');
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const preferences = {
          necessary: true,
          functional: funcInput ? funcInput.checked : false,
          analytics: analyticsInput ? analyticsInput.checked : false,
          timestamp: new Date().toISOString()
        };
        try {
          localStorage.setItem('evdeki_cookie_consent', JSON.stringify(preferences));
        } catch (_) {}

        if (cookieBanner) cookieBanner.classList.remove('is-visible');
        saveBtn.textContent = 'Kaydedildi ✓';
        setTimeout(() => {
          saveBtn.textContent = 'Tercihleri Kaydet';
          closeCookieModal();
        }, 500);
      });
    }
  };

  // ═══════════════════════════════════════════════════════════
  // DISABLE TAB KEY AUTO-JUMP & OUTLINE FOCUS LEAPS
  // Prevents Tab key from causing erratic scroll jumping to testimonials or other sections
  // ═══════════════════════════════════════════════════════════
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const hasOpenDialog = Boolean(
        document.querySelector('#checkoutModal.is-open, #legalModal.is-open, #cookieModal.is-open, #faqModal.is-open')
      );
      if (hasOpenDialog) return;
      const isInput = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable);
      if (!isInput) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, { capture: true, passive: false });

  // ═══════════════════════════════════════════════════════════
  // STACKED MODAL ESCAPE KEY CONTROLLER
  // Closes only the topmost open modal without closing lower modals
  // ═══════════════════════════════════════════════════════════
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;

    const cookieModal = document.getElementById('cookieModal');
    const legalModal = document.getElementById('legalModal');
    const checkoutModal = document.getElementById('checkoutModal');
    const faqModal = document.getElementById('faqModal');

    if (cookieModal && cookieModal.classList.contains('is-open')) {
      cookieModal.classList.remove('is-open');
      cookieModal.setAttribute('aria-hidden', 'true');
      updateModalScrollLock();
      e.stopImmediatePropagation();
      return;
    }

    if (legalModal && legalModal.classList.contains('is-open')) {
      legalModal.classList.remove('is-open');
      legalModal.setAttribute('aria-hidden', 'true');
      updateModalScrollLock();
      e.stopImmediatePropagation();
      return;
    }

    if (checkoutModal && checkoutModal.classList.contains('is-open')) {
      // Handled by initCheckoutModal so active submission/polling cannot be bypassed via Escape
      return;
    }

    if (faqModal && faqModal.classList.contains('is-open')) {
      faqModal.classList.remove('is-open');
      faqModal.setAttribute('aria-hidden', 'true');
      updateModalScrollLock();
      e.stopImmediatePropagation();
      return;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // TESTIMONIALS (NİLÜFER'LE ÇALIŞANLARDAN) FULL-VIEWPORT CAROUSEL
  // Full-viewport seamless infinite loop with left-aligned active card
  // ═══════════════════════════════════════════════════════════
  const initTestimonialsCarousel = () => {
    const viewport = document.getElementById('finalCarouselViewport');
    const track = document.getElementById('finalCarouselTrack');
    const btnPrev = document.getElementById('btnFinalPrev');
    const btnNext = document.getElementById('btnFinalNext');
    const progressBar = document.getElementById('finalProgressBar');
    const counter = document.getElementById('finalTestiCounter');

    if (!viewport || !track) return;

    const originalCards = Array.from(track.children);
    const totalOriginal = originalCards.length;
    if (totalOriginal < 2) return;

    // Clone 2 cards at start, 2 cards at end for seamless infinite loop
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

    const allCards = Array.from(track.children);
    const offsetIndex = 2; // Real Card 0 is at index 2
    let currentPos = offsetIndex;
    let isTransitioning = false;
    let autoplayTimer = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function getAlignLeft() {
      const extraShift = window.innerWidth <= 860 ? 20 : 0;
      const textBlock = document.querySelector('.final-testi-header-text');
      if (textBlock) {
        return Math.max(0, textBlock.getBoundingClientRect().left - extraShift);
      }
      const container = document.querySelector('.final-container');
      if (container) {
        return Math.max(0, container.getBoundingClientRect().left - extraShift);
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

      if (counter) {
        const cur = String(realIdx + 1).padStart(2, '0');
        const tot = String(totalOriginal).padStart(2, '0');
        counter.textContent = `${cur} / ${tot}`;
      }
    }

    function moveTo(pos, animated = true) {
      isTransitioning = animated;
      const offset = getCardOffset(pos);

      if (animated && !prefersReducedMotion) {
        track.style.transition = 'transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1)';
      } else {
        track.style.transition = 'none';
      }

      track.style.transform = `translate3d(-${offset}px, 0, 0)`;
      currentPos = pos;
      updateVisuals(pos);
    }

    function goNext() {
      if (isTransitioning) return;
      moveTo(currentPos + 1, true);
    }

    function goPrev() {
      if (isTransitioning) return;
      moveTo(currentPos - 1, true);
    }

    track.addEventListener('transitionend', (e) => {
      if (e.target !== track || e.propertyName !== 'transform') return;
      isTransitioning = false;

      // Handle wrapping from clones
      if (currentPos >= offsetIndex + totalOriginal) {
        const resetPos = currentPos - totalOriginal;
        moveTo(resetPos, false);
      } else if (currentPos < offsetIndex) {
        const resetPos = currentPos + totalOriginal;
        moveTo(resetPos, false);
      }
    });

    if (btnNext) btnNext.addEventListener('click', () => { goNext(); resetAutoplay(); });
    if (btnPrev) btnPrev.addEventListener('click', () => { goPrev(); resetAutoplay(); });

    // Click on cards
    allCards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (idx !== currentPos) {
          moveTo(idx, true);
          resetAutoplay();
        }
      });
    });

    // Touch & Swipe
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDeltaX = 0;

    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchDeltaX = 0;
      pauseAutoplay();
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      touchDeltaX = e.touches[0].clientX - touchStartX;
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      if (Math.abs(touchDeltaX) > 40) {
        if (touchDeltaX < 0) {
          goNext();
        } else {
          goPrev();
        }
      }
      resetAutoplay();
    }, { passive: true });

    // Autoplay & Smooth Progress Timer
    const AUTOPLAY_DURATION = 7000;
    let animFrameId = null;
    let animStartTime = null;
    let animPausedElapsed = 0;
    let isAutoplayPaused = false;
    let isSlideHovered = false;
    let isSectionInView = true;

    function renderProgress(ratio) {
      if (progressBar) {
        const clamped = Math.max(0, Math.min(1, ratio));
        progressBar.style.transform = `scaleX(${clamped})`;
      }
    }

    function animTick(timestamp) {
      if (isAutoplayPaused) return;
      if (!animStartTime) animStartTime = timestamp - animPausedElapsed;

      const elapsed = timestamp - animStartTime;
      const ratio = elapsed / AUTOPLAY_DURATION;
      renderProgress(ratio);

      if (elapsed >= AUTOPLAY_DURATION) {
        animStartTime = timestamp;
        animPausedElapsed = 0;
        renderProgress(0);
        goNext();
        animFrameId = requestAnimationFrame(animTick);
      } else {
        animFrameId = requestAnimationFrame(animTick);
      }
    }

    function startAutoplay() {
      if (prefersReducedMotion || isSlideHovered) return;
      stopAutoplay();
      isAutoplayPaused = false;
      animStartTime = null;
      animPausedElapsed = 0;
      animFrameId = requestAnimationFrame(animTick);
    }

    function stopAutoplay() {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    }

    function pauseAutoplay() {
      if (isAutoplayPaused) return;
      isAutoplayPaused = true;
      if (animStartTime) {
        animPausedElapsed = performance.now() - animStartTime;
      }
      stopAutoplay();
    }

    function resumeAutoplay() {
      if (isSlideHovered) return;
      if (!isSectionInView) return;
      if (!isAutoplayPaused || prefersReducedMotion) return;
      isAutoplayPaused = false;
      animStartTime = performance.now() - animPausedElapsed;
      animFrameId = requestAnimationFrame(animTick);
    }

    function resetAutoplay() {
      stopAutoplay();
      animPausedElapsed = 0;
      animStartTime = null;
      renderProgress(0);
      if (isSlideHovered) {
        isAutoplayPaused = true;
      } else if (isSectionInView) {
        isAutoplayPaused = false;
        startAutoplay();
      }
    }

    // Hover on current slide / carousel viewport pauses the timer; mouseout resumes
    if (viewport) {
      viewport.addEventListener('mouseenter', () => {
        isSlideHovered = true;
        pauseAutoplay();
      });
      viewport.addEventListener('mouseleave', () => {
        isSlideHovered = false;
        resumeAutoplay();
      });
    }

    allCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        isSlideHovered = true;
        pauseAutoplay();
      });
      card.addEventListener('mouseleave', () => {
        isSlideHovered = false;
        resumeAutoplay();
      });
    });

    const testiSection = document.getElementById('deneyimler');
    if (testiSection && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            isSectionInView = true;
            if (!isSlideHovered) {
              resumeAutoplay();
            }
          } else {
            isSectionInView = false;
            pauseAutoplay();
          }
        });
      }, { threshold: 0.1 });
      observer.observe(testiSection);
    }

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.closest('#deneyimler')) {
        if (e.key === 'ArrowRight') { goNext(); resetAutoplay(); }
        if (e.key === 'ArrowLeft') { goPrev(); resetAutoplay(); }
      }
    });

    // Responsive Resize Alignment
    window.addEventListener('resize', () => {
      moveTo(currentPos, false);
    });

    // Initial position
    moveTo(offsetIndex, false);
    startAutoplay();
    setTimeout(() => moveTo(offsetIndex, false), 150);
  };

  // ═══════════════════════════════════════════════════════════
  // ÖNEMLİ KATILIM KOŞULLARI MODAL
  // ═══════════════════════════════════════════════════════════
  const initConditionsModal = () => {
    const modal = document.getElementById('conditionsModal');
    const btnOpen = document.getElementById('btnOpenConditionsModal');
    const btnClose = document.getElementById('btnCloseConditionsModal');
    const btnDismiss = document.getElementById('btnDismissConditionsModal');
    const backdrop = document.getElementById('conditionsModalBackdrop');

    if (!modal) return;

    const openConditionsModal = (e) => {
      if (e) e.preventDefault();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (btnClose) btnClose.focus();
    };

    const closeConditionsModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (btnOpen) btnOpen.focus();
    };

    if (btnOpen) btnOpen.addEventListener('click', openConditionsModal);
    if (btnClose) btnClose.addEventListener('click', closeConditionsModal);
    if (btnDismiss) btnDismiss.addEventListener('click', closeConditionsModal);
    if (backdrop) backdrop.addEventListener('click', closeConditionsModal);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeConditionsModal();
      }
    });
  };

  initCookiePreferencesModal();
  initTestimonialsCarousel();
  initConditionsModal();
});
