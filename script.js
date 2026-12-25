/* ═══════════════════════════════════════════════════════════
   Netflix-Style Portfolio — JavaScript (Polished Edition)
   Handles: glass header, active nav spy, mobile nav,
   delayed 2.2s cinematic molecule portrait (swirl + hover),
   typing role cycle, cursor glow, 3D tilt, scroll progress,
   hero parallax, staggered reveals, skill bars & autoplay audio
   ═══════════════════════════════════════════════════════════ */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

// ─── HEADER SCROLL EFFECT ───
const header = document.querySelector('.nf-header');
function onHeaderScroll() {
  if (header) header.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', onHeaderScroll, { passive: true });
onHeaderScroll();

// ─── MOBILE NAV TOGGLE ───
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nf-nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    });
  });

  // Close mobile nav when clicking outside
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    }
  });
}

// ─── ACTIVE NAV LINK SPY ───
(function initActiveNavSpy() {
  if (!('IntersectionObserver' in window)) return;
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nf-nav a[href^="#"]');
  if (!sections.length || !navLinks.length) return;

  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    });
  }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

  sections.forEach(sec => spy.observe(sec));
})();

// ─── CAROUSEL NAVIGATION ───
document.querySelectorAll('.nf-carousel-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const carousel = btn.closest('.nf-carousel');
    const track = carousel && carousel.querySelector('.nf-carousel-track');
    if (!track) return;
    const dir = parseInt(btn.dataset.dir, 10) || 1;
    track.scrollBy({ left: dir * track.clientWidth * 0.7, behavior: 'smooth' });
  });
});

// ─── SKILL BAR ANIMATION ───
const skillBars = document.querySelectorAll('.nf-skill-fill');
if (!reducedMotion && 'IntersectionObserver' in window) {
  const barObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        const width = target.style.width;
        target.style.width = '0%';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            target.style.width = width;
          });
        });
        obs.unobserve(target);
      }
    });
  }, { threshold: 0.4 });
  skillBars.forEach(bar => barObserver.observe(bar));
}

// ─── DELAYED CINEMATIC MOLECULE / PARTICLE PORTRAIT (2.2s DELAY) ───
(function initMoleculePortrait() {
  const container = document.querySelector('.nf-hero-portrait');
  const canvas = document.getElementById('molecule-canvas');
  if (!canvas || !container) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = 420;
  canvas.width = size;
  canvas.height = size;
  const ENTRANCE_DELAY_MS = 2200; // 2.2s cinematic delay before forming

  const img = new Image();
  img.src = 'profile.jpg';

  img.onload = () => {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');

    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;

    octx.save();
    octx.beginPath();
    octx.arc(size / 2, size / 2, size * 0.44, 0, Math.PI * 2);
    octx.closePath();
    octx.clip();
    octx.drawImage(img, sx, sy, minSide, minSide, size * 0.06, size * 0.06, size * 0.88, size * 0.88);
    octx.restore();

    const data = octx.getImageData(0, 0, size, size).data;
    const gap = 5;
    const particles = [];

    for (let y = 0; y < size; y += gap) {
      for (let x = 0; x < size; x += gap) {
        const i = (y * size + x) * 4;
        if (data[i + 3] < 120) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const brightness = (r + g + b) / 3;
        if (brightness < 22) continue;
        if (r > 240 && g > 240 && b > 240) continue;

        const radius = brightness > 180 ? 2.15 : brightness > 110 ? 1.7 : 1.3;

        // Swirl start angle offset from target pixel angle for cinematic vortex reveal
        const baseAngle = Math.atan2(y - size / 2, x - size / 2);
        const swirlAngle = baseAngle + (Math.random() * 0.9 + 0.65);
        const dist = size * (0.68 + Math.random() * 0.95);

        // Netflix cinematic crimson-to-white palette
        const t = brightness / 255;
        let pr, pg, pb, pa;
        if (t < 0.45) {
          const k = t / 0.45;
          pr = Math.round(130 + 99 * k);
          pg = Math.round(10 + 10 * k);
          pb = Math.round(12 + 12 * k);
          pa = 0.58 + 0.3 * k;
        } else {
          const k = (t - 0.45) / 0.55;
          pr = Math.round(229 + 26 * k);
          pg = Math.round(20 + 215 * k);
          pb = Math.round(24 + 211 * k);
          pa = 0.82 + 0.18 * k;
        }

        particles.push({
          tx: x,
          ty: y,
          x: size / 2 + Math.cos(swirlAngle) * dist,
          y: size / 2 + Math.sin(swirlAngle) * dist,
          vx: 0,
          vy: 0,
          r: radius,
          phase: Math.random() * Math.PI * 2,
          color: `rgba(${pr}, ${pg}, ${pb}, ${pa.toFixed(2)})`
        });
      }
    }

    // Immediate static render for reduced-motion users
    if (reducedMotion) {
      container.classList.add('entered');
      ctx.clearRect(0, 0, size, size);
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.tx, p.ty, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    const mouse = { x: -9999, y: -9999, radius: 60 };
    if (!isTouchDevice) {
      canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * size;
        mouse.y = ((e.clientY - rect.top) / rect.height) * size;
      }, { passive: true });
      canvas.addEventListener('mouseleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    let animStart = 0;
    let running = true;

    function animate(now) {
      if (!running) return;
      if (!animStart) animStart = now;
      const elapsed = (now - animStart) * 0.001; // seconds since entrance

      // Smooth ramp spring stiffness so vortex pulls in gracefully over ~1.8s
      const ramp = Math.min(1, elapsed / 1.4);
      const spring = 0.018 + 0.036 * ramp * ramp;
      const damping = 0.8 + 0.04 * ramp;

      ctx.clearRect(0, 0, size, size);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Subtle organic idle shimmer once settled
        const drift = ramp > 0.85 ? 0.45 : 0;
        const targetX = p.tx + Math.sin(elapsed * 1.3 + p.phase) * drift;
        const targetY = p.ty + Math.cos(elapsed * 1.1 + p.phase) * drift;

        const dx = targetX - p.x;
        const dy = targetY - p.y;
        p.vx += dx * spring;
        p.vy += dy * spring;

        // Desktop cursor repel interaction
        if (!isTouchDevice) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < mouse.radius && mdist > 0.1) {
            const force = (mouse.radius - mdist) / mouse.radius;
            p.vx += (mdx / mdist) * force * 5;
            p.vy += (mdy / mdist) * force * 5;
          }
        }

        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(animate);
    }

    // Pause canvas loop when tab is hidden to save battery/CPU
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        running = false;
      } else if (!running && container.classList.contains('entered')) {
        running = true;
        requestAnimationFrame(animate);
      }
    });

    // Wait 2.2s after load before triggering the visual reveal + swirl formation
    setTimeout(() => {
      container.classList.add('entered');
      requestAnimationFrame(animate);
      setTimeout(() => {
        container.classList.add('settled');
      }, 1250);
    }, ENTRANCE_DELAY_MS);
  };
})();

// ─── HERO TYPING ANIMATION ───
(function initTyping() {
  const el = document.getElementById('nf-typed-role');
  if (!el || reducedMotion) return;
  const roles = ['Full Stack Developer', 'Backend Developer', 'AI Enthusiast'];
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = true;

  function tick() {
    const current = roles[roleIdx];
    if (!deleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tick, 1800);
        return;
      }
      setTimeout(tick, 70);
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 42);
    }
  }
  setTimeout(tick, 1900);
})();

// ─── CUSTOM CURSOR GLOW (DESKTOP ONLY) ───
(function initCursorGlow() {
  if (reducedMotion || isTouchDevice) return;
  const glow = document.createElement('div');
  glow.className = 'nf-cursor-glow';
  document.body.appendChild(glow);

  let mx = -300, my = -300, gx = -300, gy = -300;
  let active = false;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    glow.style.opacity = '1';
    if (!active) {
      active = true;
      requestAnimationFrame(loop);
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  function loop() {
    gx += (mx - gx) * 0.14;
    gy += (my - gy) * 0.14;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -50%)`;
    if (Math.abs(mx - gx) > 0.2 || Math.abs(my - gy) > 0.2) {
      requestAnimationFrame(loop);
    } else {
      active = false;
    }
  }
})();

// ─── 3D TILT EFFECT ON PROJECT CARDS (DESKTOP) ───
(function initTiltCards() {
  if (reducedMotion || isTouchDevice) return;
  document.querySelectorAll('.nf-project-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      if (!card.classList.contains('tilt-ready')) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
    }, { passive: true });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// ─── SCROLL PROGRESS BAR + PARALLAX (DESKTOP SAFE) ───
(function initScrollFX() {
  const bar = document.createElement('div');
  bar.className = 'nf-scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  const orbs = document.querySelector('.nf-hero-orbs');
  const portrait = document.querySelector('.nf-hero-portrait');

  let ticking = false;
  function updateScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    bar.style.width = `${pct.toFixed(2)}%`;

    if (!reducedMotion && scrollTop < window.innerHeight * 1.25) {
      if (orbs) orbs.style.transform = scrollTop > 0 ? `translate3d(0, ${(scrollTop * 0.16).toFixed(1)}px, 0)` : '';
      if (portrait) {
        if (window.innerWidth > 900 && scrollTop > 0 && portrait.classList.contains('entered')) {
          portrait.style.transform = `translate3d(0, calc(-48% + ${(scrollTop * 0.08).toFixed(1)}px), 0) scale(1)`;
        } else {
          // Keep CSS entrance transform intact at scrollY=0 and never apply -48% on mobile
          portrait.style.transform = '';
        }
      }
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (portrait && window.innerWidth <= 900) portrait.style.transform = '';
  }, { passive: true });
  updateScroll();
})();

// ─── STAGGERED & DIRECTIONAL SCROLL REVEALS ───
(function initDirectionalReveals() {
  document.querySelectorAll('.nf-about-card').forEach((card, i) => {
    card.classList.add(i % 2 === 0 ? 'reveal-left' : 'reveal-right');
    card.style.transitionDelay = `${i * 90}ms`;
  });

  document.querySelectorAll('.nf-skill-card').forEach((card, i) => {
    card.classList.add('reveal-up');
    card.style.transitionDelay = `${i * 75}ms`;
  });

  document.querySelectorAll('.nf-project-card').forEach((card, i) => {
    card.classList.add('reveal-zoom');
    card.style.transitionDelay = `${i * 120}ms`;
  });

  document.querySelectorAll('.nf-edu-card').forEach((card, i) => {
    card.classList.add('reveal-up');
    card.style.transitionDelay = `${i * 90}ms`;
  });

  const targets = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-zoom');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach(el => {
      el.classList.add('visible');
      if (el.classList.contains('nf-project-card')) el.classList.add('tilt-ready');
    });
    return;
  }

  const obs = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('visible');
      observer.unobserve(el);

      // Clear reveal delay on project cards once revealed so 3D tilt responds instantaneously
      if (el.classList.contains('nf-project-card')) {
        const delayMs = parseFloat(el.style.transitionDelay) || 0;
        setTimeout(() => {
          el.style.transitionDelay = '';
          el.classList.add('tilt-ready');
        }, delayMs + 780);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  targets.forEach(el => obs.observe(el));
})();

// ─── BACKGROUND AUDIO AUTOPLAY FROM 0:38 (NO ICON) ───
(function initAudioAutoplay() {
  const audio = document.getElementById('bg-audio');
  if (!audio) return;

  const START_TIME = 38;
  audio.volume = 0.35;
  let initializedStart = false;

  function seekToStart() {
    if (initializedStart) return;
    if (audio.readyState >= 1 && (!audio.duration || audio.duration > START_TIME)) {
      try {
        audio.currentTime = START_TIME;
        initializedStart = true;
      } catch {}
    }
  }

  audio.addEventListener('loadedmetadata', seekToStart);
  audio.addEventListener('canplay', seekToStart, { once: true });

  audio.addEventListener('ended', () => {
    try {
      audio.currentTime = START_TIME;
      audio.play().catch(() => {});
    } catch {}
  });

  async function startAudio() {
    try {
      seekToStart();
      await audio.play();
      if (!initializedStart) seekToStart();
      return true;
    } catch {
      return false;
    }
  }

  startAudio().then((ok) => {
    if (ok) return;
    const events = ['pointerdown', 'click', 'touchstart', 'keydown'];
    const unlock = async () => {
      const played = await startAudio();
      if (played) {
        events.forEach(ev => document.removeEventListener(ev, unlock));
      }
    };
    events.forEach(ev => document.addEventListener(ev, unlock, { passive: true }));
  });
})();
