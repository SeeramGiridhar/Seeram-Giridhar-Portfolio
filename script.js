/* ═══════════════════════════════════════════════════════════
   Netflix-Style Portfolio — JavaScript (v14 Full-Screen FX)
   Features:
   - Full-viewport particle storm collecting into face on open
   - Automatic re-transformation whenever scrolling back to top
   - Advanced Skills showcase: category filter pills, spotlight
     cursor sheen, animated % counters, drag-to-scroll & dots
   - Glass header, active nav spy, typing role cycle, cursor glow,
     3D tilt cards, scroll progress, hero parallax & autoplay audio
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

  // Clear active nav highlight when back at the top hero
  window.addEventListener('scroll', () => {
    if (window.scrollY < 200) {
      navLinks.forEach(link => link.classList.remove('active'));
    }
  }, { passive: true });
})();

// ─── ADVANCED GLASS TECHNICAL SKILLS CAROUSEL ───
(function initAdvancedSkills() {
  const track = document.getElementById('skills-track');
  const dotsWrap = document.getElementById('skills-dots');
  const cards = Array.from(document.querySelectorAll('.nf-skill-card.nf-skill-pro'));
  if (!track || !cards.length) return;

  // Arrow navigation
  document.querySelectorAll('.nf-carousel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const carousel = btn.closest('.nf-carousel');
      const t = carousel && carousel.querySelector('.nf-carousel-track');
      if (!t) return;
      const dir = parseInt(btn.dataset.dir, 10) || 1;
      t.scrollBy({ left: dir * 320, behavior: 'smooth' });
    });
  });

  // Mouse-tracked spotlight sheen per card
  if (!isTouchDevice) {
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
      }, { passive: true });
    });
  }

  // Pagination dots synchronized with cards & scroll
  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    if (cards.length <= 1) return;
    cards.forEach((card, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'nf-carousel-dot' + (idx === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to skill card ${idx + 1}`);
      dot.addEventListener('click', () => {
        track.scrollTo({
          left: Math.max(0, card.offsetLeft - track.offsetLeft - 4),
          behavior: 'smooth'
        });
      });
      dotsWrap.appendChild(dot);
    });
  }

  function updateFocusDot() {
    if (!dotsWrap || !cards.length) return;
    const scrollMid = track.scrollLeft + 40;
    let activeIdx = 0;
    let minDist = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.offsetLeft - track.offsetLeft - scrollMid);
      if (dist < minDist) {
        minDist = dist;
        activeIdx = i;
      }
    });
    const dots = dotsWrap.querySelectorAll('.nf-carousel-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    cards.forEach((c, i) => c.classList.toggle('is-focused', i === activeIdx));
  }

  track.addEventListener('scroll', () => requestAnimationFrame(updateFocusDot), { passive: true });
  buildDots();
  updateFocusDot();

  // Desktop drag-to-scroll
  if (!isTouchDevice) {
    let isDown = false;
    let startX = 0;
    let startScroll = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;
      isDown = true;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      track.classList.add('dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      track.scrollLeft = startScroll - (e.clientX - startX);
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('dragging');
    });
  }
})();

// ─── FULL-SCREEN PARTICLE COLLECTION + RE-TRANSFORM ON SCROLL TO TOP ───
(function initMoleculePortrait() {
  const container = document.querySelector('.nf-hero-portrait');
  const canvas = document.getElementById('molecule-canvas');
  const overlay = document.getElementById('particle-overlay');
  if (!canvas || !container || !overlay) return;

  const ctx = canvas.getContext('2d');
  const octxOverlay = overlay.getContext('2d');
  if (!ctx || !octxOverlay) return;

  const size = 460;
  canvas.width = size;
  canvas.height = size;

  const isMobile = () => window.innerWidth <= 900;
  const img = new Image();
  img.src = 'profile.jpg';

  let baseParticles = []; // normalized [0..1] portrait coordinates
  let settledParticles = [];
  let idleRaf = 0;
  let gatherRaf = 0;
  let isGathering = false;
  let hasLeftHero = false;
  let lastGatherTime = 0;
  let initialGatherAudioTried = false;
  let tabVisible = true;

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

  function resizeOverlay() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    overlay.width = Math.round(window.innerWidth * dpr);
    overlay.height = Math.round(window.innerHeight * dpr);
    octxOverlay.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawStaticPortrait() {
    ctx.clearRect(0, 0, size, size);
    for (const p of settledParticles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.tx, p.ty, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let idleStart = 0;
  const auraEl = container.querySelector('.nf-portrait-aura');
  const orbEls = document.querySelectorAll('.nf-orb');
  const half = size / 2;

  function idleLoop(now) {
    if (!tabVisible || isGathering) {
      idleRaf = 0;
      return;
    }
    if (!idleStart) idleStart = now;
    const elapsed = (now - idleStart) * 0.001;

    // Real-time Web Audio beat values (0..1) — drives ONLY background aura & orbs,
    // keeping face particles 100% crisp & undistorted like the original portrait.
    const beat = window.__nfGetBeat ? window.__nfGetBeat() : { bass: 0, energy: 0, active: false };
    const bass = beat.bass;

    if (beat.active) {
      if (auraEl) {
        auraEl.style.animation = 'none';
        auraEl.style.transform = `scale(${(0.95 + bass * 0.22).toFixed(3)})`;
        auraEl.style.opacity = (0.55 + bass * 0.4).toFixed(3);
      }
      if (orbEls.length) {
        const orbOpacity = (0.3 + beat.energy * 0.26).toFixed(3);
        orbEls.forEach(o => { o.style.opacity = orbOpacity; });
      }
    }

    ctx.clearRect(0, 0, size, size);

    for (let i = 0; i < settledParticles.length; i++) {
      const p = settledParticles[i];
      const tx = p.tx + Math.sin(elapsed * 1.3 + p.phase) * 0.35;
      const ty = p.ty + Math.cos(elapsed * 1.1 + p.phase) * 0.35;

      p.vx += (tx - p.x) * 0.08;
      p.vy += (ty - p.y) * 0.08;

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

      p.vx *= 0.78;
      p.vy *= 0.78;
      p.x += p.vx;
      p.y += p.vy;

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    idleRaf = requestAnimationFrame(idleLoop);
  }

  function startIdle() {
    if (reducedMotion || !tabVisible || idleRaf) return;
    idleRaf = requestAnimationFrame(idleLoop);
  }

  // Full-screen collection storm: scatter across entire viewport -> converge into face!
  function runFullScreenGather() {
    if (reducedMotion || !baseParticles.length || isGathering) return;
    const nowMs = Date.now();
    if (nowMs - lastGatherTime < 1400) return;
    lastGatherTime = nowMs;
    isGathering = true;

    // Trigger song start ONLY on the very first particle collection after load
    if (!initialGatherAudioTried) {
      initialGatherAudioTried = true;
      if (window.__startPortfolioAudio) window.__startPortfolioAudio();
    }

    if (idleRaf) {
      cancelAnimationFrame(idleRaf);
      idleRaf = 0;
    }
    if (gatherRaf) {
      cancelAnimationFrame(gatherRaf);
      gatherRaf = 0;
    }

    resizeOverlay();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = container.getBoundingClientRect();

    // Hide hero portrait briefly while overlay swarm collects from the whole screen
    container.classList.add('gathering');
    container.classList.remove('settled');
    overlay.classList.add('active');

    // Compute exact screen-space target coordinates for each molecule
    const flying = baseParticles.map(p => {
      const targetX = rect.left + p.nx * rect.width;
      const targetY = rect.top + p.ny * rect.height;
      // Start scattered across the ENTIRE screen with slight margin outside edges too
      const startX = (Math.random() * 1.08 - 0.04) * vw;
      const startY = (Math.random() * 1.08 - 0.04) * vh;
      const delay = 0.35 + Math.random() * 0.42; // 0.35s full-screen ember hold -> wave convergence
      return {
        sx: startX,
        sy: startY,
        tx: targetX,
        ty: targetY,
        r: Math.max(1.1, p.r * (rect.width / size) * 1.02),
        color: p.color,
        delay,
        dur: 1.55 + Math.random() * 0.5,
        swirl: (Math.random() - 0.5) * 130,
        driftX: (Math.random() - 0.5) * 24,
        driftY: (Math.random() - 0.5) * 24
      };
    });

    const t0 = performance.now();
    const totalDuration = 2950; // ms: full-screen particles hold -> dramatic swirl into face

    function frame(now) {
      if (!tabVisible) {
        finishGather();
        return;
      }
      const elapsed = (now - t0) * 0.001;
      octxOverlay.clearRect(0, 0, vw, vh);

      const liveRect = container.getBoundingClientRect();
      const dxRect = liveRect.left - rect.left;
      const dyRect = liveRect.top - rect.top;

      let allDone = true;
      for (let i = 0; i < flying.length; i++) {
        const f = flying[i];
        const raw = (elapsed - f.delay) / f.dur;
        if (raw < 1) allDone = false;

        let x, y;
        if (raw <= 0) {
          // Opening shimmer phase: particles float across the entire viewport before rushing in
          const w = Math.sin(elapsed * 3 + i) * 0.5 + 0.5;
          x = f.sx + f.driftX * w;
          y = f.sy + f.driftY * (1 - w);
        } else {
          const p = Math.min(1, raw);
          const ease = 1 - Math.pow(1 - p, 3.2);
          const arc = Math.sin(p * Math.PI) * f.swirl * (1 - p);
          const tx = f.tx + dxRect;
          const ty = f.ty + dyRect;
          x = f.sx + (tx - f.sx) * ease + arc;
          y = f.sy + (ty - f.sy) * ease - arc * 0.45;
        }

        octxOverlay.fillStyle = f.color;
        octxOverlay.beginPath();
        octxOverlay.arc(x, y, f.r, 0, Math.PI * 2);
        octxOverlay.fill();
      }

      if (!allDone && (now - t0) < totalDuration) {
        gatherRaf = requestAnimationFrame(frame);
      } else {
        finishGather();
      }
    }

    function finishGather() {
      gatherRaf = 0;
      // Snap settled portrait particles into exact place before crossfade
      settledParticles.forEach(p => {
        p.x = p.tx;
        p.y = p.ty;
        p.vx = 0;
        p.vy = 0;
      });
      drawStaticPortrait();

      container.classList.remove('gathering');
      container.classList.add('entered', 'settled');
      overlay.classList.remove('active');
      isGathering = false;

      setTimeout(() => {
        if (!isGathering) octxOverlay.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }, 400);

      startIdle();
    }

    gatherRaf = requestAnimationFrame(frame);
  }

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
    const gap = isMobile() ? 6 : 5;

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
        const t = brightness / 255;
        let pr, pg, pb, pa;
        if (t < 0.45) {
          const k = t / 0.45;
          pr = Math.round(130 + 99 * k);
          pg = Math.round(10 + 10 * k);
          pb = Math.round(12 + 12 * k);
          pa = 0.6 + 0.3 * k;
        } else {
          const k = (t - 0.45) / 0.55;
          pr = Math.round(229 + 26 * k);
          pg = Math.round(20 + 215 * k);
          pb = Math.round(24 + 211 * k);
          pa = 0.84 + 0.16 * k;
        }

        const color = `rgba(${pr}, ${pg}, ${pb}, ${pa.toFixed(2)})`;
        baseParticles.push({ nx: x / size, ny: y / size, r: radius, color });
        settledParticles.push({
          tx: x, ty: y, x, y, vx: 0, vy: 0, r: radius,
          phase: Math.random() * Math.PI * 2,
          color
        });
      }
    }

    if (reducedMotion) {
      container.classList.add('entered', 'settled');
      drawStaticPortrait();
      return;
    }

    // Launch full-screen particle storm right as the 1.5s intro curtain fades
    setTimeout(() => requestAnimationFrame(() => runFullScreenGather()), 1300);

    // Re-trigger full-screen transformation whenever user scrolls back to top from below!
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const leaveThreshold = Math.max(420, window.innerHeight * 0.55);
      if (y > leaveThreshold) {
        hasLeftHero = true;
      } else if (hasLeftHero && y < 90 && !isGathering) {
        hasLeftHero = false;
        runFullScreenGather();
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (isGathering) resizeOverlay();
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      tabVisible = !document.hidden;
      if (tabVisible && container.classList.contains('entered') && !isGathering) {
        startIdle();
      }
    });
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
      revealEl(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px 0px 0px' });

  function revealEl(el) {
    el.classList.add('visible');
    if (el.classList.contains('nf-project-card') && !el.classList.contains('tilt-ready')) {
      const delayMs = parseFloat(el.style.transitionDelay) || 0;
      setTimeout(() => {
        el.style.transitionDelay = '';
        el.classList.add('tilt-ready');
      }, delayMs + 780);
    }
  }

  // Fallback: ensure bottom section (#contact) always reveals on fast jumps to bottom
  window.addEventListener('scroll', () => {
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80) {
      document.querySelectorAll('#contact .reveal, #contact .reveal-up').forEach(el => {
        revealEl(el);
        obs.unobserve(el);
      });
    }
  }, { passive: true });

  targets.forEach(el => obs.observe(el));
})();

// ─── BACKGROUND AUDIO AUTOPLAY + WEB AUDIO BEAT ANALYSER ───
(function initAudioAutoplay() {
  const audio = document.getElementById('bg-audio');
  if (!audio) return;

  const START_TIME = 38;
  audio.volume = 0.35;
  let initializedStart = false;

  // Web Audio API AnalyserNode (lazy-connected safely on play)
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let sourceConnected = false;

  function ensureAnalyser() {
    if (sourceConnected) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      // Never hijack <audio> into a suspended AudioContext on mobile — that silences output!
      if (audioCtx.state !== 'running') return;
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;
      const src = audioCtx.createMediaElementSource(audio);
      src.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      sourceConnected = true;
    } catch {
      // Fail silently — regular audio playback always continues unmuted
    }
  }

  window.__nfGetBeat = function getBeat() {
    if (!analyser || !freqData || audio.paused || !audioCtx || audioCtx.state !== 'running') {
      return { bass: 0, energy: 0, active: false };
    }
    analyser.getByteFrequencyData(freqData);
    let bassSum = 0;
    const bassBins = 8; // low frequencies (~20-350 Hz)
    for (let i = 0; i < bassBins; i++) bassSum += freqData[i];
    let totalSum = 0;
    for (let i = 0; i < freqData.length; i++) totalSum += freqData[i];
    return {
      bass: bassSum / (bassBins * 255),
      energy: totalSum / (freqData.length * 255),
      active: true
    };
  };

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

  let unlockBound = false;
  function bindUnlock() {
    if (unlockBound) return;
    unlockBound = true;
    const events = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'];
    const unlock = async () => {
      const played = await startAudio();
      if (played) {
        events.forEach(ev => document.removeEventListener(ev, unlock));
      }
    };
    events.forEach(ev => document.addEventListener(ev, unlock, { passive: true }));
  }

  async function startAudio() {
    // Never interrupt or restart an already playing song
    if (!audio.paused) {
      ensureAnalyser();
      return true;
    }
    try {
      seekToStart();
      // Call play() FIRST synchronously inside user gesture (no await before play!)
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      if (!initializedStart) seekToStart();
      // Attach beat analyser only AFTER audio is genuinely unlocked & playing
      ensureAnalyser();
      return true;
    } catch {
      bindUnlock();
      return false;
    }
  }

  // Exposed for the FIRST runFullScreenGather() call only
  window.__startPortfolioAudio = startAudio;
  // Always keep earliest-gesture fallback ready in case browser blocks initial autoplay
  bindUnlock();
})();


// ─── v22 CINEMATIC SUITE ───

// 1. Netflix-style Intro Curtain (1.5s hold -> smooth fade out)
(function initIntroCurtain() {
  const curtain = document.getElementById('intro-curtain');
  if (!curtain) return;
  if (reducedMotion) {
    curtain.remove();
    return;
  }
  setTimeout(() => {
    curtain.classList.add('done');
    setTimeout(() => curtain.remove(), 650);
  }, 1500);
})();

// 2. Cursor Spotlight Glow on ALL Cards (Desktop only)
(function initAllCardSpotlights() {
  if (reducedMotion || isTouchDevice) return;
  const selector = '.nf-about-card, .nf-edu-card, .nf-project-card, .nf-contact-card';
  document.querySelectorAll(selector).forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    }, { passive: true });
  });
})();

// 3. Magnetic Hover Pull on Hero Buttons (Desktop only)
(function initMagneticButtons() {
  if (reducedMotion || isTouchDevice) return;
  document.querySelectorAll('.nf-billboard-actions .nf-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      const cx = Math.max(-6, Math.min(6, dx));
      const cy = Math.max(-6, Math.min(6, dy));
      btn.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    }, { passive: true });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();

// 5. Scroll-Linked Stats Count-Up — replays smoothly on every scroll in & About click
(function initStatsCountUp() {
  const statsWrap = document.querySelector('.nf-about-card-stats');
  const stats = document.querySelectorAll('.nf-about-stat strong');
  if (!statsWrap || !stats.length || reducedMotion || !('IntersectionObserver' in window)) return;

  const items = [];
  stats.forEach(el => {
    const textNode = Array.from(el.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!textNode) return;
    const raw = textNode.textContent.trim();
    const match = raw.match(/^([\d.]+)(.*)$/);
    if (!match) return;
    items.push({
      textNode,
      raw,
      target: parseFloat(match[1]),
      suffix: match[2] || '',
      decimals: (match[1].split('.')[1] || '').length,
      raf: 0
    });
  });
  if (!items.length) return;

  function playCountUp() {
    items.forEach(m => {
      if (m.raf) {
        cancelAnimationFrame(m.raf);
        m.raf = 0;
      }
      const dur = 1400;
      const start = performance.now();
      m.textNode.textContent = (0).toFixed(m.decimals) + m.suffix;
      function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = m.target * eased;
        m.textNode.textContent = (m.decimals === 0 ? Math.round(val) : val.toFixed(m.decimals)) + m.suffix;
        if (p < 1) {
          m.raf = requestAnimationFrame(tick);
        } else {
          m.textNode.textContent = m.raw;
          m.raf = 0;
        }
      }
      m.raf = requestAnimationFrame(tick);
    });
  }

  function resetZero() {
    items.forEach(m => {
      if (m.raf) {
        cancelAnimationFrame(m.raf);
        m.raf = 0;
      }
      m.textNode.textContent = (0).toFixed(m.decimals) + m.suffix;
    });
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        playCountUp();
      } else {
        resetZero();
      }
    });
  }, { threshold: 0.15 });

  obs.observe(statsWrap);

  // Also replay cleanly if user taps About nav link
  document.querySelectorAll('a[href="#about"]').forEach(a => {
    a.addEventListener('click', () => setTimeout(playCountUp, 350));
  });
})();


// ─── v24 SCROLL-TO-TOP PROGRESS RING BUTTON ───
(function initScrollTopRing() {
  const btn = document.getElementById('scroll-top-btn');
  const ring = btn && btn.querySelector('.nf-ring-fill');
  if (!btn || !ring) return;

  const CIRCUMFERENCE = 2 * Math.PI * 21; // 131.95
  ring.style.strokeDasharray = String(CIRCUMFERENCE);
  ring.style.strokeDashoffset = String(CIRCUMFERENCE);

  function update() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - pct));
    btn.classList.toggle('visible', y > 320);
  }

  window.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });
  update();
})();
