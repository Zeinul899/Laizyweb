/* ==========================================================================
   FariGM_STORE.ID — effects.js
   Background animasi, smooth scrolling, scroll reveal, scroll-spy,
   ripple wave, percikan tombol, heart pop, badge bounce, dan back-to-top.
   ========================================================================== */
(() => {
  if (window.__farigmEffectsInit) return;
  window.__farigmEffectsInit = true;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BUTTON_SELECTOR = [
    '.btn-accent',
    '.btn-outline',
    '.btn-detail',
    '.btn-quick-cart',
    '.btn-wa',
    '.cat-btn',
    '.status-btn',
    '.icon-btn',
    '.wishlist-btn',
    '.sort-trigger',
    '.mobile-filter-toggle',
    '.bottom-nav-item',
    '.help-fab',
    '.fx-top-btn',
    '.reset-link',
  ].join(', ');

  const SPARK_SELECTOR = '.btn-accent, .btn-wa, .btn-quick-cart, .btn-detail, .wishlist-btn, .help-fab';
  const SHINE_SELECTOR = '.btn-accent, .btn-wa';

  /* ------------------------------------------------------------------------
     1. AMBIENT BACKGROUND RETRO (Orbs, Horizon Line, Scan Beam, Pixel Stars)
     ------------------------------------------------------------------------ */
  function initRetroBackground() {
    const bg = document.querySelector('.retro-bg');
    if (!bg) return;

    if (!bg.querySelector('.fx-horizon-line')) {
      const horizon = document.createElement('div');
      horizon.className = 'fx-horizon-line';
      bg.appendChild(horizon);
    }

    ['fx-orb-cyan', 'fx-orb-pink', 'fx-orb-purple'].forEach((cls) => {
      if (!bg.querySelector(`.${cls}`)) {
        const orb = document.createElement('div');
        orb.className = `fx-orb ${cls}`;
        bg.appendChild(orb);
      }
    });

    if (!bg.querySelector('.fx-scan-beam')) {
      const beam = document.createElement('div');
      beam.className = 'fx-scan-beam';
      bg.appendChild(beam);
    }

    if (reducedMotion || bg.querySelector('.fx-particle-layer')) return;

    const particleLayer = document.createElement('div');
    particleLayer.className = 'fx-particle-layer';

    const w = window.innerWidth;
    const count = w <= 768 ? 10 : w <= 1024 ? 16 : 24;
    const colors = ['cyan', 'pink', 'purple'];

    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      const size = Math.round(3 + Math.random() * 6);
      const color = colors[i % colors.length];
      dot.className = `fx-particle ${color}`;
      dot.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.setProperty('--dur', `${(9 + Math.random() * 10).toFixed(2)}s`);
      dot.style.setProperty('--delay', `${(-Math.random() * 14).toFixed(2)}s`);
      dot.style.setProperty('--drift', `${(Math.random() * 70 - 35).toFixed(0)}px`);
      dot.style.setProperty('--op', (0.35 + Math.random() * 0.45).toFixed(2));
      particleLayer.appendChild(dot);
    }

    bg.appendChild(particleLayer);
  }

  /* ------------------------------------------------------------------------
     2. SCROLL PROGRESS BAR & BACK-TO-TOP BUTTON
     ------------------------------------------------------------------------ */
  let progressBarEl = null;
  let topBtnEl = null;

  function initScrollChrome() {
    if (!document.querySelector('.fx-scroll-progress')) {
      const wrap = document.createElement('div');
      wrap.className = 'fx-scroll-progress';
      wrap.setAttribute('aria-hidden', 'true');
      progressBarEl = document.createElement('div');
      progressBarEl.className = 'fx-scroll-progress-bar';
      wrap.appendChild(progressBarEl);
      document.body.appendChild(wrap);
    } else {
      progressBarEl = document.querySelector('.fx-scroll-progress-bar');
    }

    if (!document.querySelector('.fx-top-btn')) {
      topBtnEl = document.createElement('button');
      topBtnEl.type = 'button';
      topBtnEl.className = 'fx-top-btn';
      topBtnEl.setAttribute('aria-label', 'Kembali ke atas');
      topBtnEl.setAttribute('title', 'Kembali ke atas');
      topBtnEl.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">' +
        '<path d="M12 19V5M5 12l7-7 7 7" stroke-linecap="round" stroke-linejoin="round" />' +
        '</svg>';
      topBtnEl.addEventListener('click', () => {
        smoothScrollToY(0, 620);
      });
      document.body.appendChild(topBtnEl);
    } else {
      topBtnEl = document.querySelector('.fx-top-btn');
    }

    let ticking = false;
    function updateScrollUI() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressBarEl) {
        progressBarEl.style.width = `${percent.toFixed(2)}%`;
      }
      if (topBtnEl) {
        topBtnEl.classList.toggle('visible', scrollTop > 420);
      }
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateScrollUI);
        }
      },
      { passive: true }
    );

    updateScrollUI();
  }

  /* ------------------------------------------------------------------------
     3. CUSTOM SMOOTH SCROLLING (Ease-In-Out Cubic + Navbar Offset)
     ------------------------------------------------------------------------ */
  let activeScrollRaf = null;

  function cancelSmoothScroll() {
    if (activeScrollRaf) {
      window.cancelAnimationFrame(activeScrollRaf);
      activeScrollRaf = null;
    }
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function jumpInstant(y) {
    try {
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    } catch {
      window.scrollTo(0, y);
    }
  }

  function smoothScrollToY(targetY, duration = 640) {
    cancelSmoothScroll();
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));

    if (reducedMotion) {
      jumpInstant(clampedTarget);
      return;
    }

    const startY = window.scrollY || document.documentElement.scrollTop || 0;
    const distance = clampedTarget - startY;
    if (Math.abs(distance) < 4) return;

    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const nextY = startY + distance * easeInOutCubic(progress);
      jumpInstant(nextY);

      if (progress < 1) {
        activeScrollRaf = window.requestAnimationFrame(step);
      } else {
        activeScrollRaf = null;
      }
    }

    activeScrollRaf = window.requestAnimationFrame(step);
  }

  function initSmoothAnchors() {
    window.addEventListener('wheel', cancelSmoothScroll, { passive: true });
    window.addEventListener('touchstart', cancelSmoothScroll, { passive: true });

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;

      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      if (hash === '#top') {
        smoothScrollToY(0, 620);
        return;
      }

      const navbar = document.querySelector('.navbar');
      const offset = (navbar ? navbar.offsetHeight : 64) + 12;
      const targetY = target.getBoundingClientRect().top + window.scrollY - offset;
      smoothScrollToY(targetY, 680);
    });
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-SPY (Sinkronkan tab aktif di Navbar & Bottom Nav HP)
     ------------------------------------------------------------------------ */
  function initScrollSpy() {
    const sections = ['hero', 'katalog']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (sections.length === 0 || !('IntersectionObserver' in window)) return;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;

          document.querySelectorAll('.nav-link[data-nav]').forEach((el) => {
            el.classList.toggle('active', el.dataset.nav === id);
          });
          document.querySelectorAll('.bottom-nav-item[data-bottom-nav]').forEach((el) => {
            el.classList.toggle('active', el.dataset.bottomNav === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => spy.observe(section));
  }

  /* ------------------------------------------------------------------------
     5. SCROLL REVEAL (Otomatis jalan pada section & kartu dinamis)
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function registerRevealElements(root = document) {
    if (reducedMotion) return;

    const selectors = [
      '.catalog-heading',
      '.catalog-topbar',
      '.game-card',
      '.why-card',
      '.about-card',
      '.review-card',
      '.footer-col',
      '.footer-brand',
    ];

    const targets = [];
    selectors.forEach((sel) => {
      root.querySelectorAll(sel).forEach((el) => {
        if (!el.classList.contains('fx-reveal')) {
          targets.push(el);
        }
      });
    });

    targets.forEach((el, idx) => {
      el.classList.add('fx-reveal', 'fx-reveal-ready');
      el.style.transitionDelay = `${Math.min((idx % 4) * 55, 165)}ms`;

      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 || !revealObserver) {
        el.classList.add('fx-in');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function initScrollReveal() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fx-in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    registerRevealElements(document);

    const gamesGrid = document.getElementById('games-grid');
    if (gamesGrid && 'MutationObserver' in window) {
      const gridWatcher = new MutationObserver(() => {
        window.requestAnimationFrame(() => registerRevealElements(gamesGrid));
      });
      gridWatcher.observe(gamesGrid, { childList: true });
    }

    window.setTimeout(() => {
      document.querySelectorAll('.fx-reveal-ready:not(.fx-in)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('fx-in');
        }
      });
    }, 1200);
  }

  /* ------------------------------------------------------------------------
     6. ANIMASI TOMBOL (Ripple Wave, Spark Burst, Shine Sweep, Bounce, Haptic)
     ------------------------------------------------------------------------ */
  let sparkLayerEl = null;

  function ensureSparkLayer() {
    if (!sparkLayerEl) {
      sparkLayerEl = document.createElement('div');
      sparkLayerEl.className = 'fx-spark-layer';
      sparkLayerEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(sparkLayerEl);
    }
    return sparkLayerEl;
  }

  function ensureRippleHost(button) {
    if (window.getComputedStyle(button).position === 'static') {
      button.classList.add('fx-pos-rel');
    }
    let host = button.querySelector(':scope > .fx-ripple-host');
    if (!host) {
      host = document.createElement('span');
      host.className = 'fx-ripple-host';
      host.setAttribute('aria-hidden', 'true');
      button.appendChild(host);
    }
    return host;
  }

  function spawnRipple(button, clientX, clientY) {
    const rect = button.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const host = ensureRippleHost(button);
    const size = Math.max(rect.width, rect.height) * 1.1;
    const x = (clientX || rect.left + rect.width / 2) - rect.left - size / 2;
    const y = (clientY || rect.top + rect.height / 2) - rect.top - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'fx-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    host.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 650);

    if (button.matches(SHINE_SELECTOR)) {
      const shine = document.createElement('span');
      shine.className = 'fx-shine';
      host.appendChild(shine);
      window.setTimeout(() => shine.remove(), 720);
    }
  }

  function spawnSparks(clientX, clientY, isGreen = false) {
    if (reducedMotion || (!clientX && !clientY)) return;
    const layer = ensureSparkLayer();
    const palette = isGreen ? ['#22c55e', '#86efac', '#00e5ff'] : ['#00e5ff', '#ff2e97', '#c084fc'];
    const total = window.innerWidth <= 768 ? 6 : 8;

    for (let i = 0; i < total; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'fx-spark';
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.45;
      const dist = 24 + Math.random() * 26;
      spark.style.left = `${clientX}px`;
      spark.style.top = `${clientY}px`;
      spark.style.background = palette[i % palette.length];
      spark.style.boxShadow = `0 0 8px ${palette[i % palette.length]}`;
      spark.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      spark.style.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      layer.appendChild(spark);
      window.setTimeout(() => spark.remove(), 600);
    }
  }

  function triggerBounce(button) {
    button.classList.remove('fx-pressed-pop');
    void button.offsetWidth;
    button.classList.add('fx-pressed-pop');
    window.setTimeout(() => button.classList.remove('fx-pressed-pop'), 380);
  }

  function initButtonEffects() {
    document.addEventListener('pointerdown', (event) => {
      const button = event.target.closest(BUTTON_SELECTOR);
      if (!button || button.disabled) return;

      spawnRipple(button, event.clientX, event.clientY);

      if (button.matches(SPARK_SELECTOR)) {
        const isGreen = button.classList.contains('btn-wa') || button.classList.contains('help-fab');
        spawnSparks(event.clientX, event.clientY, isGreen);
      }

      if (button.matches('.wishlist-btn')) {
        button.classList.remove('fx-heart-pop');
        void button.offsetWidth;
        button.classList.add('fx-heart-pop');
      }

      if (window.innerWidth <= 768 && navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch {
          // abaikan bila browser memblokir vibrate
        }
      }
    });

    document.addEventListener('click', (event) => {
      const button = event.target.closest(BUTTON_SELECTOR);
      if (!button || button.disabled) return;
      triggerBounce(button);
    });
  }

  /* ------------------------------------------------------------------------
     7. BADGE BOUNCE (Saat jumlah Wishlist atau Keranjang berubah)
     ------------------------------------------------------------------------ */
  function initBadgeBounce() {
    if (!('MutationObserver' in window)) return;
    ['cart-badge', 'bottom-cart-badge', 'wishlist-badge'].forEach((id) => {
      const badge = document.getElementById(id);
      if (!badge) return;
      const watcher = new MutationObserver(() => {
        badge.classList.remove('fx-badge-pop');
        void badge.offsetWidth;
        badge.classList.add('fx-badge-pop');
      });
      watcher.observe(badge, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ------------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------------ */
  function boot() {
    initRetroBackground();
    initScrollChrome();
    initSmoothAnchors();
    initScrollSpy();
    initScrollReveal();
    initButtonEffects();
    initBadgeBounce();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();