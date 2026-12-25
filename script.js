/* ═══════════════════════════════════════════════════════════
   Netflix-Style Portfolio — JavaScript
   Handles: header scroll effect, mobile nav, reveal on scroll,
   and horizontal carousel navigation
   ═══════════════════════════════════════════════════════════ */

// ─── HEADER SCROLL EFFECT ───
const header = document.querySelector('.nf-header');
let lastScrollY = 0;

function onScroll() {
  const y = window.scrollY;
  if (header) {
    header.classList.toggle('scrolled', y > 40);
  }
  lastScrollY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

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
}

// ─── REVEAL ON SCROLL (Intersection Observer) ───
const revealItems = document.querySelectorAll('.reveal');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}

// ─── CAROUSEL NAVIGATION ───
document.querySelectorAll('.nf-carousel-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const carousel = btn.closest('.nf-carousel');
    const track = carousel.querySelector('.nf-carousel-track');
    if (!track) return;
    const dir = parseInt(btn.dataset.dir, 10);
    const scrollAmount = track.clientWidth * 0.7;
    track.scrollBy({ left: dir * scrollAmount, behavior: 'smooth' });
  });
});

// ─── SKILL BAR ANIMATION ───
const skillBars = document.querySelectorAll('.nf-skill-fill');
if ('IntersectionObserver' in window) {
  const barObserver = new IntersectionObserver((entries) => {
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
        barObserver.unobserve(target);
      }
    });
  }, { threshold: 0.5 });
  skillBars.forEach(bar => barObserver.observe(bar));
}


// ─── HERO MOLECULE / PARTICLE PORTRAIT ───
(function initMoleculePortrait() {
  const canvas = document.getElementById('molecule-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = 420;
  canvas.width = size;
  canvas.height = size;

  const img = new Image();
  img.src = 'profile.jpg';

  img.onload = () => {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');

    // Circular mask crop (center square)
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
        const a = data[i + 3];
        if (a < 120) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const brightness = (r + g + b) / 3;
        if (brightness < 22) continue;
        // Skip pure white background so only the face & suit form on the dark hero
        if (r > 240 && g > 240 && b > 240) continue;

        const radius = brightness > 180 ? 2.1 : brightness > 110 ? 1.7 : 1.3;
        const angle = Math.random() * Math.PI * 2;
        const dist = size * (0.65 + Math.random() * 0.85);

        // Netflix cinematic crimson-to-white tint based on brightness
        const t = brightness / 255;
        let pr, pg, pb, pa;
        if (t < 0.45) {
          // Deep shadows: dark crimson -> Netflix red
          const k = t / 0.45;
          pr = Math.round(130 + 99 * k);
          pg = Math.round(10 + 10 * k);
          pb = Math.round(12 + 12 * k);
          pa = 0.55 + 0.3 * k;
        } else {
          // Highlights: Netflix red -> warm white
          const k = (t - 0.45) / 0.55;
          pr = Math.round(229 + 26 * k);
          pg = Math.round(20 + 215 * k);
          pb = Math.round(24 + 211 * k);
          pa = 0.8 + 0.2 * k;
        }

        particles.push({
          tx: x,
          ty: y,
          x: size / 2 + Math.cos(angle) * dist,
          y: size / 2 + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
          r: radius,
          color: `rgba(${pr}, ${pg}, ${pb}, ${pa.toFixed(2)})`
        });
      }
    }

    const mouse = { x: -9999, y: -9999, radius: 55 };
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * size;
      mouse.y = ((e.clientY - rect.top) / rect.height) * size;
    });
    canvas.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    if (reducedMotion) {
      ctx.clearRect(0, 0, size, size);
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.tx, p.ty, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    function animate() {
      ctx.clearRect(0, 0, size, size);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Spring back to face pixel
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        p.vx += dx * 0.045;
        p.vy += dy * 0.045;

        // Mouse repel interaction
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < mouse.radius && mdist > 0.1) {
          const force = (mouse.radius - mdist) / mouse.radius;
          p.vx += (mdx / mdist) * force * 4.5;
          p.vy += (mdy / mdist) * force * 4.5;
        }

        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(animate);
    }

    animate();
  };
})();
