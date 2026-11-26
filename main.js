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
      conceptualImg.src = 'assets/scene-07-mobile.webp';
    }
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
  // 🎛️ BÖLÜM VE EKRAN BOYUTU BAZLI PARALAKS / GÖRSEL BOYUTU AYARLARI
  // Her ekran boyutu bloğunda, her section'ın ve her haftanın hızını/boyutunu ayrı ayrı ayarlayabilirsiniz:
  // - hiz:  Paralaks hareket katsayısı (0 = hareketsiz, 0.04 = sakin, 0.10 = hızlı)
  // - size: Görselin ekrandaki boyutu / ölçeği (1.0 = orijinal, 1.06 = %6 daha büyük taşmalı)
  // ══════════════════════════════════════════════════════════════════════
  window.EVDEKISES_PARALLAX_CONFIG = {

    // ─────────────────────────────────────────────────────────────
    // EKRAN BOYU 1: MASAÜSTÜ (Desktop - 1024px üstü)
    // ─────────────────────────────────────────────────────────────
    desktop: {
      hero:         { hiz: 0.60, size: 1.05 },
      tanima:       { hiz: 0.60, size: 1.05 },
      icDunya:      { hiz: 0.60, size: 1 },
      karsilasma:   { hiz: 0.60, size: 1 },
      kavramsal:    { hiz: 0.60, size: 1 },
      // 6 Hafta Yolculuk — her hafta bağımsız ayarlanabilir:
      hafta0:       { hiz: 0.60, size: 1 },    // Başlangıç (Prologue)
      hafta1:       { hiz: 0.60, size: 1.1 },    // 1. Hafta: Kazı & Çağrı
      hafta2:       { hiz: 0.60, size: 1 },    // 2. Hafta: Beden & Ses
      hafta3:       { hiz: 0.60, size: 1 },    // 3. Hafta: Ritim & Odak
      hafta4:       { hiz: 0.60, size: 1 },    // 4. Hafta: Form & Alan
      hafta5:       { hiz: 0.60, size: 1 },    // 5. Hafta: Eşik & Paylaşım
      hafta6:       { hiz: 0.60, size: 1 },    // 6. Hafta: Dünya & Yankı
      programRitim: { hiz: 0.60, size: 1 },
      nilufer:      { hiz: 0.60, size: 1 }
    },

    // ─────────────────────────────────────────────────────────────
    // EKRAN BOYU 2: TABLET (Tablet - 769px ile 1024px arası)
    // ─────────────────────────────────────────────────────────────
    tablet: {
      hero:         { hiz: 0.05, size: 1.03 },
      tanima:       { hiz: 0.05, size: 1.03 },
      icDunya:      { hiz: 0.05, size: 1.03 },
      karsilasma:   { hiz: 0.05, size: 1.03 },
      kavramsal:    { hiz: 0.05, size: 1.03 },
      // 6 Hafta Yolculuk (Tablet):
      hafta0:       { hiz: 0.05, size: 1.03 },
      hafta1:       { hiz: 0.05, size: 1.03 },
      hafta2:       { hiz: 0.05, size: 1 },
      hafta3:       { hiz: 0.05, size: 1.03 },
      hafta4:       { hiz: 0.05, size: 1.03 },
      hafta5:       { hiz: 0.05, size: 1.03 },
      hafta6:       { hiz: 0.05, size: 1.03 },
      programRitim: { hiz: 0.05, size: 1.03 },
      nilufer:      { hiz: 0.05, size: 1.05 }
    },

    // ─────────────────────────────────────────────────────────────
    // EKRAN BOYU 3: MOBİL (Mobil - 768px ve altı)
    // ─────────────────────────────────────────────────────────────
    mobile: {
      hero:         { hiz: 0.04, size: 1.02 },
      tanima:       { hiz: 0.04, size: 1.02 },
      icDunya:      { hiz: 0.04, size: 1.02 },
      karsilasma:   { hiz: 0.04, size: 1.02 },
      kavramsal:    { hiz: 0.04, size: 1.02 },
      // 6 Hafta Yolculuk (Mobil):
      hafta0:       { hiz: 0.04, size: 1.02 },
      hafta1:       { hiz: 0.04, size: 1.02 },
      hafta2:       { hiz: 0.04, size: 1.02 },
      hafta3:       { hiz: 0.04, size: 1.02 },
      hafta4:       { hiz: 0.04, size: 1.02 },
      hafta5:       { hiz: 0.04, size: 1.02 },
      hafta6:       { hiz: 0.04, size: 1.02 },
      programRitim: { hiz: 0.04, size: 1.02 },
      nilufer:      { hiz: 0.04, size: 1.02 }
    }
  };

  const updateJourneyParallax = () => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const vh = window.innerHeight || 1;
    const width = window.innerWidth;
    const isMobileView = width <= 768;

    // Aktif ekran boyu bloğunu seç (desktop, tablet, mobile)
    const config = window.EVDEKISES_PARALLAX_CONFIG || {};
    let block = config.desktop;
    if (width <= 768) {
      block = config.mobile;
    } else if (width <= 1024) {
      block = config.tablet;
    }
    if (!block) return;

    // Fullpage dikey görsel hedefleri ve config anahtarları
    const fullpageTargets = [
      { key: 'hero', sec: document.getElementById('hero'), selector: '.hero-photo-picture' },
      { key: 'tanima', sec: document.getElementById('recognition'), selector: '.recognition-photo' },
      { key: 'icDunya', sec: document.getElementById('inside-world'), selector: '.editorial-photo' },
      { key: 'karsilasma', sec: document.getElementById('encounter'), selector: '.encounter-photo' },
      { key: 'kavramsal', sec: document.getElementById('conceptual-scene'), selector: '.conceptual-photo' },
      { key: 'programRitim', sec: document.getElementById('program-ritim'), selector: '.program-ritim-photo' },
      { key: 'nilufer', sec: document.getElementById('nilufer'), selector: '.nilufer-photo-picture' }
    ];

    for (let i = 0; i < fullpageTargets.length; i++) {
      const item = fullpageTargets[i];
      if (!item.sec) continue;
      const rect = item.sec.getBoundingClientRect();
      if (rect.bottom >= -100 && rect.top <= vh + 100) {
        const slideCenter = rect.top + rect.height / 2;
        const viewportCenter = vh / 2;
        const diff = viewportCenter - slideCenter;

        // İlgili section için hız ve boyut değerlerini al
        const secConfig = block[item.key] || { hiz: 0.07, size: 1.05 };
        const hiz = secConfig.hiz !== undefined ? secConfig.hiz : 0.07;
        const size = secConfig.size !== undefined ? secConfig.size : 1.05;
        const maxOffset = Math.max(20, Math.round(hiz * 650));

        let offset = Math.round(diff * hiz);
        if (offset > maxOffset) offset = maxOffset;
        if (offset < -maxOffset) offset = -maxOffset;
        const photo = item.sec.querySelector(item.selector);
        if (photo) {
          if (width <= 860 && item.key === 'programRitim') {
            photo.style.transform = 'scale(1)';
          } else if (isMobileView && (item.key === 'hero' || item.key === 'tanima')) {
            photo.style.transform = 'none';
          } else {
            photo.style.transform = `translate3d(0, ${offset}px, 0) scale(${size})`;
          }
        }
      }
    }

    // 6 Hafta Yolculuk slaytları ayarları (Her haftaya bağımsız müdahale)
    if (width <= 860) {
      for (let i = 0; i < weekSections.length; i++) {
        const photo = weekSections[i].querySelector('.journey-slide-photo');
        if (photo) {
          photo.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
        }
      }
    } else if (!isMobileView) {
      for (let i = 0; i < weekSections.length; i++) {
        const slide = weekSections[i];
        const weekIdx = slide.getAttribute('data-week-index') || i;
        const wConfig = block['hafta' + weekIdx] || block.haftalar || { hiz: 0.07, size: 1.05 };
        const wHiz = wConfig.hiz !== undefined ? wConfig.hiz : 0.07;
        const wSize = wConfig.size !== undefined ? wConfig.size : 1.05;
        const wMaxOffset = Math.max(20, Math.round(wHiz * 650));

        const rect = slide.getBoundingClientRect();
        if (rect.bottom >= -100 && rect.top <= vh + 100) {
          const slideCenter = rect.top + rect.height / 2;
          const viewportCenter = vh / 2;
          const diff = viewportCenter - slideCenter;
          let offset = Math.round(diff * wHiz);
          if (offset > wMaxOffset) offset = wMaxOffset;
          if (offset < -wMaxOffset) offset = -wMaxOffset;
          const photo = slide.querySelector('.journey-slide-photo');
          if (photo) {
            photo.style.transform = `translate3d(0, ${offset}px, 0) scale(${wSize})`;
          }
        }
      }
    } else {
      const track = document.getElementById('journeyCarouselTrack');
      if (track) {
        const trackScrollLeft = track.scrollLeft;
        const trackWidth = track.clientWidth || 1;
        for (let i = 0; i < weekSections.length; i++) {
          const slide = weekSections[i];
          const weekIdx = slide.getAttribute('data-week-index') || i;
          const wConfig = block['hafta' + weekIdx] || block.haftalar || { hiz: 0.04, size: 1.02 };
          const wHiz = wConfig.hiz !== undefined ? wConfig.hiz : 0.04;
          const wSize = wConfig.size !== undefined ? wConfig.size : 1.02;
          const wMaxOffset = Math.max(16, Math.round(wHiz * 600));
          const horizMax = Math.round(wMaxOffset * 0.85);

          const slideLeft = slide.offsetLeft;
          const diffX = (slideLeft + trackWidth / 2) - (trackScrollLeft + trackWidth / 2);
          let offsetX = Math.round(-diffX * wHiz);
          if (offsetX > horizMax) offsetX = horizMax;
          if (offsetX < -horizMax) offsetX = -horizMax;
          const photo = slide.querySelector('.journey-slide-photo');
          if (photo) {
            photo.style.transform = `translate3d(${offsetX}px, 0, 0) scale(${wSize})`;
          }
        }
      }
    }
  };

  const handleScroll = () => {
    if (!header) return;
    const currentScrollY = window.scrollY || window.pageYOffset;

    // Smooth Universal Section Isolation (Active across all devices to prevent edge peeking)
    if (snapSections.length > 0) {
      const viewCenter = currentScrollY + window.innerHeight * 0.5;

      let activeIdx = 0;
      for (let i = 0; i < snapSections.length; i++) {
        const sec = snapSections[i];
        const top = sec.offsetTop;
        const bottom = top + sec.offsetHeight;
        if (viewCenter >= top && viewCenter < bottom) {
          activeIdx = i;
          break;
        }
      }

      const activeSec = snapSections[activeIdx];
      const activeTop = activeSec.offsetTop;
      const activeBottom = activeTop + activeSec.offsetHeight - window.innerHeight;
      const isTall = activeSec.offsetHeight > window.innerHeight + 10;
      const atTop = Math.abs(currentScrollY - activeTop) <= 35;
      const atBottom = isTall && Math.abs(currentScrollY - activeBottom) <= 35;
      const inMiddle = isTall && (currentScrollY > activeTop + 35 && currentScrollY < activeBottom - 35);
      const isSettled = !isTall ? atTop : (atTop || inMiddle);

      for (let i = 0; i < snapSections.length; i++) {
        const sec = snapSections[i];
        if (i === activeIdx) {
          if (sec.classList.contains('is-section-hidden')) {
            sec.classList.remove('is-section-hidden');
          }
        } else if (isTall) {
          if (inMiddle) {
            if (!sec.classList.contains('is-section-hidden')) sec.classList.add('is-section-hidden');
          } else if (atTop) {
            if (i === activeIdx - 1 && !sec.classList.contains('is-section-hidden')) sec.classList.add('is-section-hidden');
            if (i === activeIdx + 1 && sec.classList.contains('is-section-hidden')) sec.classList.remove('is-section-hidden');
          } else if (atBottom) {
            // At the bottom boundary of tall section (e.g. FAQ or Timeline), next section (Practical/Ritim) MUST be unhidden!
            if (i === activeIdx + 1 && sec.classList.contains('is-section-hidden')) sec.classList.remove('is-section-hidden');
            if (i < activeIdx && !sec.classList.contains('is-section-hidden')) sec.classList.add('is-section-hidden');
          } else {
            if (i === activeIdx - 1 || i === activeIdx + 1) {
              if (sec.classList.contains('is-section-hidden')) sec.classList.remove('is-section-hidden');
            }
          }
        } else if (isSettled && (i === activeIdx - 1 || i === activeIdx + 1)) {
          if (!sec.classList.contains('is-section-hidden')) {
            sec.classList.add('is-section-hidden');
          }
        } else if (!isSettled && (i === activeIdx - 1 || i === activeIdx + 1)) {
          if (sec.classList.contains('is-section-hidden')) {
            sec.classList.remove('is-section-hidden');
          }
        } else {
          if (!sec.classList.contains('is-section-hidden')) {
            sec.classList.add('is-section-hidden');
          }
        }
      }
    }

    if (heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      const checkY = 28;
      if (heroRect.top <= checkY && heroRect.bottom >= checkY) {
        if (!header.classList.contains('is-on-hero')) header.classList.add('is-on-hero');
      } else {
        if (header.classList.contains('is-on-hero')) header.classList.remove('is-on-hero');
      }
    }

    if (currentScrollY > SCROLL_THRESHOLD) {
      if (!header.classList.contains('is-scrolled')) {
        header.classList.add('is-scrolled');
      }

      // Context-aware surface check for smooth material adaptation
      const headerRect = header.getBoundingClientRect();
      const headerMidY = headerRect.top + headerRect.height / 2;

      let activeSectionKey = null;

      // Check specific dark sections first
      const specificSections = [
        { id: 'recognition', key: 'sect-3' },
        { id: 'inside-world', key: 'sect-5' },
        { id: 'encounter', key: 'sect-6' },
        { id: 'conceptual-scene', key: 'sect-7' },
        { id: 'program-ritim', key: 'program-ritim' },
        { id: 'nilufer', key: 'nilufer' }
      ];

      for (let i = 0; i < specificSections.length; i++) {
        const targetEl = document.getElementById(specificSections[i].id);
        if (targetEl) {
          const rect = targetEl.getBoundingClientRect();
          if (rect.top <= headerMidY && rect.bottom >= headerMidY) {
            activeSectionKey = specificSections[i].key;
            break;
          }
        }
      }

      // Check journey slides if not matched yet
      let isJourneyActive = false;
      if (!activeSectionKey) {
        for (let i = 0; i < weekSections.length; i++) {
          const wRect = weekSections[i].getBoundingClientRect();
          if (wRect.top <= headerMidY && wRect.bottom >= headerMidY) {
            activeSectionKey = weekSections[i].id || 'journey';
            isJourneyActive = true;
            break;
          }
        }
      }

      let onLight = false;
      if (!activeSectionKey) {
        for (let i = 0; i < lightSurfaceSections.length; i++) {
          const section = lightSurfaceSections[i];
          const rect = section.getBoundingClientRect();
          if (rect.top <= headerMidY && rect.bottom >= headerMidY) {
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

    // Dynamic Deep Black theme adaptation for Journey Slides (7 slides)
    const journeyWrapper = document.getElementById('journeyCarouselWrapper');
    const metaTheme = document.getElementById('metaThemeColor');

    let isDarkActive = false;
    const vh = window.innerHeight || 1;

    if (journeyWrapper) {
      const jRect = journeyWrapper.getBoundingClientRect();
      if (jRect.top < vh * 0.5 && jRect.bottom > vh * 0.5) {
        isDarkActive = true;
      }
    }

    if (isDarkActive) {
      if (!document.documentElement.classList.contains('is-theme-journey')) {
        document.documentElement.classList.add('is-theme-journey');
        if (metaTheme) metaTheme.setAttribute('content', '#080A0C');
      }
    } else {
      if (document.documentElement.classList.contains('is-theme-journey')) {
        document.documentElement.classList.remove('is-theme-journey');
        if (metaTheme) metaTheme.setAttribute('content', '#ffffff');
      }
    }

    updateJourneyParallax();

    ticking = false;
  };

  // Touch directional detection: only reveal vertical neighbor sections during genuine VERTICAL scroll,
  // keeping vertical neighbors hidden while user swipes horizontally through weeks or testimonials.
  let touchStartX = 0;
  let touchStartY = 0;
  let isGliding = false;
  let glideCooldownTimer = null;

  const isInteractiveTarget = (el) => {
    return !el ? false : !!el.closest('a, button, summary, input, select, textarea, .faq-modal-overlay, .legal-modal-overlay, .cookie-pref-modal, .cookie-banner, .site-header');
  };

  const getActiveSectionIndex = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < snapSections.length; i++) {
      const sec = snapSections[i];
      const diff = Math.abs(scrollY - sec.offsetTop);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }
    const activeSec = snapSections[closestIdx];
    if (activeSec && activeSec.offsetHeight > window.innerHeight + 40) {
      if (scrollY >= activeSec.offsetTop + activeSec.offsetHeight - window.innerHeight - 35) {
        return closestIdx;
      }
    }
    return closestIdx;
  };

  window.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length > 0) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isGliding = false;
      if (glideCooldownTimer) clearTimeout(glideCooldownTimer);
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!e.touches || e.touches.length === 0) return;
    if (window.innerWidth > 768) return; // Mobile only
    if (document.body.classList.contains('modal-open')) return;

    if (isGliding) {
      if (e.cancelable) e.preventDefault();
      return;
    }

    const touchTarget = e.target;
    if (isInteractiveTarget(touchTarget)) return;

    const deltaX = e.touches[0].clientX - touchStartX;
    const deltaY = e.touches[0].clientY - touchStartY;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    // Unhide vertical neighbors during vertical gesture so transition is immediate
    if (absY > absX && absY > 8) {
      const activeIdx = getActiveSectionIndex();
      if (activeIdx > 0) snapSections[activeIdx - 1].classList.remove('is-section-hidden');
      if (activeIdx < snapSections.length - 1) snapSections[activeIdx + 1].classList.remove('is-section-hidden');
    }

    // Fast threshold: 14px vertical movement with clear vertical dominance
    if (absY < 14 || absY <= absX * 1.25) return;

    const activeIdx = getActiveSectionIndex();
    const currentSec = snapSections[activeIdx];
    if (!currentSec) return;

    const isSwipingDown = deltaY < 0; // Finger moving UP -> Next section
    const isSwipingUp = deltaY > 0;   // Finger moving DOWN -> Previous section

    // 1. Horizontal Carousels: If horizontal gesture, don't hijack
    if (currentSec.classList.contains('journey-carousel-wrapper') || currentSec.classList.contains('scene-testimonials')) {
      if (absX > 15) return;
    }

    // 2. Tall sections (Timeline or tall FAQ):
    // Program Timeline and FAQ have more content than device height.
    // Allow natural internal scrolling until reaching the section edge!
    const secHeight = currentSec.offsetHeight;
    if (secHeight > window.innerHeight + 30) {
      const scrollY = window.scrollY || window.pageYOffset;
      if (isSwipingDown) {
        // Going to next section: only swap if user is at the bottom of the tall section
        const atBottom = scrollY + window.innerHeight >= currentSec.offsetTop + secHeight - 35;
        if (!atBottom) return; // Allow natural scrolling inside section
      } else if (isSwipingUp) {
        // Going to prev section: only swap if user is at the top of the tall section
        const atTop = scrollY <= currentSec.offsetTop + 35;
        if (!atTop) return; // Allow natural scrolling inside section
      }
    }

    // Calculate target section
    let targetIdx = activeIdx;
    if (isSwipingDown && activeIdx < snapSections.length - 1) {
      targetIdx = activeIdx + 1;
    } else if (isSwipingUp && activeIdx > 0) {
      targetIdx = activeIdx - 1;
    }

    if (targetIdx !== activeIdx) {
      const targetSec = snapSections[targetIdx];
      if (targetSec) {
        if (e.cancelable) e.preventDefault();
        isGliding = true;

        // Reset touch start so this same drag gesture doesn't re-trigger
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;

        // Unhide target section so it fades in smoothly as it glides into view
        if (targetSec.classList.contains('is-section-hidden')) {
          targetSec.classList.remove('is-section-hidden');
        }

        // When scrolling back up to a tall section from below, land at the bottom of it
        const blockAlign = isSwipingUp && (targetSec.offsetHeight > window.innerHeight + 30) ? 'end' : 'start';

        targetSec.scrollIntoView({
          behavior: 'smooth',
          block: blockAlign
        });

        // Release glide lock after 350ms (or on touchend)
        glideCooldownTimer = setTimeout(() => {
          isGliding = false;
        }, 350);
      }
    }
  }, { passive: false });

  window.addEventListener('touchend', () => {
    isGliding = false;
  }, { passive: true });

  let scrollSettleTimeout = null;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(handleScroll);
      ticking = true;
    }
    clearTimeout(scrollSettleTimeout);
    scrollSettleTimeout = setTimeout(() => {
      handleScroll();
    }, 100);
  }, { passive: true });

  window.addEventListener('scrollend', () => {
    handleScroll();
  }, { passive: true });

  handleScroll();

  // Smooth scroll for internal anchor links (excluding FAQ and Checkout modal triggers and pending destinations)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '' || this.hasAttribute('data-open-faq') || this.hasAttribute('data-open-checkout') || this.hasAttribute('data-pending')) return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        if (targetEl.classList.contains('is-section-hidden')) {
          targetEl.classList.remove('is-section-hidden');
        }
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

  const openMobileNav = () => {
    if (isMobileNavOpen || !mobileNavOverlay) return;
    isMobileNavOpen = true;

    // Record exact current scroll position before locking
    savedScrollTop = window.scrollY || window.pageYOffset;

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

    document.body.classList.remove('mobile-nav-open');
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
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const targetEl = document.querySelector(targetSelector);
      if (targetEl) {
        if (targetEl.classList.contains('is-section-hidden')) {
          targetEl.classList.remove('is-section-hidden');
        }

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

  const updateChatVisibility = () => {
    if (!liveChatAnchor) return;
    const scrollY = window.scrollY || window.pageYOffset;
    const viewMid = scrollY + window.innerHeight / 2;

    const allSections = document.querySelectorAll('section[id]');
    let currentSectionId = null;

    for (let i = 0; i < allSections.length; i++) {
      const sec = allSections[i];
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (viewMid >= top && viewMid <= bottom) {
        currentSectionId = sec.id;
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

      // Check if chat anchor is over a light surface
      const chatRect = liveChatAnchor.getBoundingClientRect();
      const chatMidY = chatRect.top + chatRect.height / 2;
      let chatOnLight = false;
      for (let i = 0; i < lightSurfaceSections.length; i++) {
        const sec = lightSurfaceSections[i];
        const rect = sec.getBoundingClientRect();
        if (rect.top <= chatMidY && rect.bottom >= chatMidY) {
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
  };

  window.addEventListener('scroll', updateChatVisibility, { passive: true });
  window.addEventListener('resize', updateChatVisibility, { passive: true });
  updateChatVisibility();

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
          // On 7th slide, clicking right arrow smoothly scrolls down to #program
          const programEl = document.getElementById('program');
          if (programEl) {
            const programInner = document.querySelector('.scene-program-timeline .program-timeline-container');
            if (programInner) programInner.scrollTop = 0;
            programEl.scrollIntoView({ behavior: 'smooth' });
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
        const programEl = document.getElementById('program');
        if (programEl) {
          const programInner = document.querySelector('.scene-program-timeline .program-timeline-container');
          if (programInner) programInner.scrollTop = 0;
          programEl.scrollIntoView({ behavior: 'smooth' });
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
  // CHECKOUT PREVIEW MODAL (C01–C07 IMPLEMENTATION)
  // ═══════════════════════════════════════════════════════════
  const initCheckoutModal = () => {
    const checkoutModal = document.getElementById('checkoutModal');
    if (!checkoutModal) return;

    const openTriggers = document.querySelectorAll('[data-open-checkout="true"]');
    const closeTriggers = document.querySelectorAll('[data-close-checkout="true"]');
    const planRadios = document.querySelectorAll('input[name="checkoutPlan"]');
    const checkoutForm = document.getElementById('checkoutPreviewForm');
    const agreeTerms = document.getElementById('checkoutAgreeTerms');
    const termsError = document.getElementById('checkoutTermsError');
    const successBox = document.getElementById('checkoutSuccessNotice');
    const submitBtn = document.getElementById('checkoutSubmitBtn');

    let previousActiveElement = null;

    const openCheckout = (e) => {
      if (e) e.preventDefault();
      // If mobile navigation is open, close it first cleanly
      if (typeof closeMobileNav === 'function' && typeof isMobileNavOpen !== 'undefined' && isMobileNavOpen) {
        closeMobileNav({ restoreScroll: false });
      }

      previousActiveElement = document.activeElement;
      checkoutModal.setAttribute('data-modal-theme', getActiveSectionTheme());
      checkoutModal.classList.add('is-open');
      checkoutModal.setAttribute('aria-hidden', 'false');
      updateModalScrollLock();

      // Focus first input
      const firstInput = checkoutModal.querySelector('#checkoutName');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
      }
    };

    const closeCheckout = (e) => {
      if (e) e.preventDefault();
      checkoutModal.classList.remove('is-open');
      checkoutModal.setAttribute('aria-hidden', 'true');
      updateModalScrollLock();
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        previousActiveElement.focus();
      }
    };

    openTriggers.forEach(btn => {
      btn.addEventListener('click', openCheckout);
    });

    closeTriggers.forEach(btn => {
      btn.addEventListener('click', closeCheckout);
    });

    planRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        document.querySelectorAll('.checkout-plan-option').forEach(opt => opt.classList.remove('is-selected'));
        const parentLabel = radio.closest('.checkout-plan-option');
        if (parentLabel) parentLabel.classList.add('is-selected');
      });
    });

    const resetBtn = document.getElementById('btnResetCheckoutForm');
    const simStateButtons = document.querySelectorAll('.btn-sim-state');
    const simStates = {
      'simulated-success': document.getElementById('checkoutStateSimSuccess'),
      'processing': document.getElementById('checkoutStateProcessing'),
      'pending': document.getElementById('checkoutStatePending'),
      'failed': document.getElementById('checkoutStateFailed')
    };

    const activateSimState = (stateKey) => {
      simStateButtons.forEach(btn => {
        const isTarget = btn.getAttribute('data-sim-state') === stateKey;
        btn.classList.toggle('active', isTarget);
        btn.classList.toggle('is-active', isTarget);
      });
      Object.keys(simStates).forEach(key => {
        const el = simStates[key];
        if (el) {
          el.style.display = (key === stateKey) ? 'block' : 'none';
        }
      });
    };

    simStateButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetState = btn.getAttribute('data-sim-state');
        activateSimState(targetState);
      });
    });

    if (checkoutForm) {
      const nameInput = document.getElementById('checkoutName');
      const emailInput = document.getElementById('checkoutEmail');

      if (nameInput) {
        nameInput.addEventListener('input', () => {
          if (nameInput.value.trim()) nameInput.classList.remove('has-error');
        });
      }

      if (emailInput) {
        emailInput.addEventListener('input', () => {
          if (emailInput.value.trim()) emailInput.classList.remove('has-error');
        });
      }

      checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();

        let hasFieldErrors = false;

        if (nameInput) {
          if (!nameInput.value.trim()) {
            nameInput.classList.add('has-error');
            hasFieldErrors = true;
          } else {
            nameInput.classList.remove('has-error');
          }
        }

        if (emailInput) {
          const emailVal = emailInput.value.trim();
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailVal || !emailRegex.test(emailVal)) {
            emailInput.classList.add('has-error');
            hasFieldErrors = true;
          } else {
            emailInput.classList.remove('has-error');
          }
        }

        if (hasFieldErrors) {
          if (nameInput && !nameInput.value.trim()) {
            nameInput.focus();
          } else if (emailInput) {
            emailInput.focus();
          }
          return;
        }

        if (!agreeTerms || !agreeTerms.checked) {
          if (termsError) termsError.style.display = 'block';
          const label = agreeTerms ? agreeTerms.closest('.checkout-checkbox-label') : null;
          if (label) label.classList.add('has-error');
          return;
        }

        if (termsError) termsError.style.display = 'none';
        const label = agreeTerms.closest('.checkout-checkbox-label');
        if (label) label.classList.remove('has-error');

        // Show simulated preview confirmation (defaults to simulated-success)
        checkoutForm.style.display = 'none';
        if (successBox) successBox.style.display = 'block';
        activateSimState('simulated-success');
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (checkoutForm) {
          checkoutForm.reset();
          checkoutForm.style.display = 'block';
          const nameInput = document.getElementById('checkoutName');
          const emailInput = document.getElementById('checkoutEmail');
          if (nameInput) nameInput.classList.remove('has-error');
          if (emailInput) emailInput.classList.remove('has-error');
          // Ensure first plan option remains visually active
          document.querySelectorAll('.checkout-plan-option').forEach((opt, idx) => {
            if (idx === 0) {
              opt.classList.add('is-selected');
              const r = opt.querySelector('input[type="radio"]');
              if (r) r.checked = true;
            } else {
              opt.classList.remove('is-selected');
            }
          });
        }
        if (successBox) successBox.style.display = 'none';
        if (termsError) termsError.style.display = 'none';
        const label = agreeTerms ? agreeTerms.closest('.checkout-checkbox-label') : null;
        if (label) label.classList.remove('has-error');
      });
    }

    if (agreeTerms) {
      agreeTerms.addEventListener('change', () => {
        if (agreeTerms.checked) {
          if (termsError) termsError.style.display = 'none';
          const label = agreeTerms.closest('.checkout-checkbox-label');
          if (label) label.classList.remove('has-error');
        }
      });
    }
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
        extLink.href = docUrls[canonicalKey];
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
      checkoutModal.classList.remove('is-open');
      checkoutModal.setAttribute('aria-hidden', 'true');
      updateModalScrollLock();
      e.stopImmediatePropagation();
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
