/**
 * Sirajulhaq Wahaj — Personal Website
 * All interactive features: particles, typewriter, scroll, theme, tabs, counters
 */
'use strict';

/* ===== UTILITIES ===== */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

function rafThrottle(fn) {
  let ticking = false;
  return function (...args) {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => { fn.apply(this, args); ticking = false; });
    }
  };
}

/* ===== PARTICLES ===== */
(function initParticles() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let isVisible = true;
  let isMobile = window.innerWidth < 768;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    isMobile = window.innerWidth < 768;
    createParticles();
  }

  function getColor() {
    return document.documentElement.getAttribute('data-theme') === 'dark'
      ? '99,102,241' : '79,70,229';
  }

  function createParticles() {
    const count = isMobile
      ? Math.min(25, Math.floor((canvas.width * canvas.height) / 40000))
      : Math.min(55, Math.floor((canvas.width * canvas.height) / 20000));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.4 + 0.1
      });
    }
  }

  function animate() {
    if (!isVisible) { requestAnimationFrame(animate); return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const color = getColor();
    const maxDist = isMobile ? 80 : 100;
    const maxDistSq = maxDist * maxDist;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color},${p.opacity})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxDistSq) {
          const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.12;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${color},${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }

  document.addEventListener('visibilitychange', () => { isVisible = !document.hidden; });
  resize();
  animate();
  window.addEventListener('resize', debounce(resize, 250));
})();

/* ===== TYPEWRITER ===== */
(function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const phrases = [
    'cloud infrastructure.',
    'CI/CD pipelines.',
    'Kubernetes clusters.',
    'DevOps workflows.',
    'Helm charts.',
    'scalable systems.',
    'container platforms.',
  ];

  if (prefersReducedMotion) { el.textContent = phrases[0]; return; }

  let phraseIdx = 0, charIdx = 0, isDeleting = false;

  function tick() {
    const current = phrases[phraseIdx];
    if (isDeleting) {
      el.textContent = current.substring(0, charIdx--);
    } else {
      el.textContent = current.substring(0, charIdx++);
    }
    let delay = isDeleting ? 35 : 70;
    if (!isDeleting && charIdx === current.length + 1) {
      delay = 2200;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      delay = 500;
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1200);
})();

/* ===== NAVBAR ===== */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  let lastScroll = 0;
  let navHidden = false;

  const onScroll = rafThrottle(() => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    // Progress bar
    if (scrollProgress && docHeight > 0) {
      const pct = Math.round(scrollY / docHeight * 100);
      scrollProgress.style.width = pct + '%';
      scrollProgress.setAttribute('aria-valuenow', pct);
    }

    // Navbar shadow
    navbar.classList.toggle('scrolled', scrollY > 20);

    // Hide/show on scroll direction
    if (scrollY > 300) {
      if (scrollY > lastScroll + 10 && !navHidden) {
        navbar.classList.add('hidden');
        navHidden = true;
      } else if (scrollY < lastScroll - 10 && navHidden) {
        navbar.classList.remove('hidden');
        navHidden = false;
      }
    } else {
      navbar.classList.remove('hidden');
      navHidden = false;
    }
    lastScroll = scrollY;

    // Active nav link
    let current = '';
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop - 120) current = sec.getAttribute('id');
    });
    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    // Back to top
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 500);
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
})();

/* ===== MOBILE MENU ===== */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const overlay = document.getElementById('mobileOverlay');
  if (!hamburger || !mobileMenu) return;

  function open() {
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close menu');
    if (overlay) { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); }
    document.body.style.overflow = 'hidden';
    const spans = hamburger.querySelectorAll('span');
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    // Focus first link
    const firstLink = mobileMenu.querySelector('.mobile-link');
    if (firstLink) setTimeout(() => firstLink.focus(), 100);
  }

  function close() {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
    document.body.style.overflow = '';
    const spans = hamburger.querySelectorAll('span');
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    hamburger.focus();
  }

  hamburger.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? close() : open();
  });
  if (overlay) overlay.addEventListener('click', close);
  document.querySelectorAll('.mobile-link').forEach(link => link.addEventListener('click', close));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) close();
  });
})();

/* ===== SMOOTH SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const href = anchor.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  });
});

/* ===== THEME TOGGLE ===== */
(function initTheme() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    const existing = document.querySelector('meta[name="theme-color"]:not([media])');
    if (existing) existing.remove();
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = theme === 'dark' ? '#0a0e1a' : '#f8fafc';
    document.head.appendChild(meta);
  }

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    apply(current === 'dark' ? 'light' : 'dark');
  });
})();

/* ===== REVEAL ON SCROLL ===== */
(function initReveal() {
  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal, .reveal-item').forEach(el => el.classList.add('visible'));
    return;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  const itemObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const siblings = entry.target.parentElement.querySelectorAll('.reveal-item');
        const idx = Array.from(siblings).indexOf(entry.target);
        entry.target.style.transitionDelay = (idx * 0.08) + 's';
        entry.target.classList.add('visible');
        itemObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  document.querySelectorAll('.reveal-item').forEach(el => itemObserver.observe(el));
})();

/* ===== SKILL BARS ===== */
(function initSkillBars() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-fill').forEach(fill => {
          fill.style.width = fill.getAttribute('data-width') + '%';
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.skill-category').forEach(cat => observer.observe(cat));
})();

/* ===== COUNTER ANIMATION ===== */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target'), 10);
        const suffix = el.getAttribute('data-suffix') || '';

        if (prefersReducedMotion) { el.textContent = target + suffix; observer.unobserve(el); return; }

        const duration = 1200;
        const start = performance.now();
        function update(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

/* ===== ACCESSIBLE TABS ===== */
(function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  if (!tabBtns.length) return;

  function switchTab(btn) {
    const tabId = btn.dataset.tab;
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
      b.tabIndex = -1;
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    btn.tabIndex = 0;

    tabContents.forEach(c => { c.classList.remove('active'); c.hidden = true; });
    const panel = document.getElementById(`tab-${tabId}`);
    if (panel) { panel.classList.add('active'); panel.hidden = false; }

    // Re-trigger reveal items
    if (panel && !prefersReducedMotion) {
      panel.querySelectorAll('.reveal-item').forEach((el, i) => {
        el.classList.remove('visible');
        el.style.transitionDelay = '';
        setTimeout(() => { el.style.transitionDelay = (i * 0.08) + 's'; el.classList.add('visible'); }, 50);
      });
    }
  }

  tabBtns.forEach(btn => btn.addEventListener('click', () => switchTab(btn)));

  // Keyboard navigation
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    tablist.addEventListener('keydown', (e) => {
      const tabs = Array.from(tabBtns);
      const idx = tabs.indexOf(document.activeElement);
      let newIdx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); newIdx = (idx + 1) % tabs.length; }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); newIdx = (idx - 1 + tabs.length) % tabs.length; }
      else if (e.key === 'Home') { e.preventDefault(); newIdx = 0; }
      else if (e.key === 'End') { e.preventDefault(); newIdx = tabs.length - 1; }
      if (newIdx !== undefined) { tabs[newIdx].focus(); switchTab(tabs[newIdx]); }
    });
  }
})();

/* ===== TERMINAL TYPING ===== */
(function initTerminal() {
  if (prefersReducedMotion) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const lines = entry.target.querySelectorAll('.terminal-line');
        lines.forEach((line, i) => {
          line.style.opacity = '0';
          line.style.transform = 'translateX(-6px)';
          line.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          line.style.transitionDelay = (i * 0.1) + 's';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => { line.style.opacity = '1'; line.style.transform = 'none'; });
          });
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const terminal = document.querySelector('.terminal-body');
  if (terminal) observer.observe(terminal);
})();

/* ===== PROJECT CARD MOUSE EFFECT ===== */
(function initProjectCards() {
  if (prefersReducedMotion || window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
    });
  });
})();

/* ===== PAGE LOADED ===== */
window.addEventListener('load', () => { document.body.classList.add('loaded'); });
