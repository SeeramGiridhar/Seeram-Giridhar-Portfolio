/* ═══════════════════════════════════════════════════════════
   Premium Portfolio — JavaScript
   Theme toggle, scroll effects, tilt cards, typed text,
   GitHub API, reveal animations, mobile nav, copy email
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => [...(ctx || document).querySelectorAll(sel)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── SCROLL PROGRESS BAR ─── */
  const progressBar = $('.scroll-progress');
  function updateProgress() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (h > 0 && progressBar) progressBar.style.width = (window.scrollY / h * 100) + '%';
  }

  /* ─── HEADER SCROLL ─── */
  const header = $('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 40);
    updateProgress();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ─── ACTIVE NAV ─── */
  const navLinks = $$('[data-nav]');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);

  function updateActiveNav() {
    const y = window.scrollY + 120;
    let current = '';
    sections.forEach(s => { if (s.offsetTop <= y) current = s.id; });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  /* ─── MOBILE NAV ─── */
  const toggle = $('.menu-toggle');
  const nav = $('.main-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    $$('a', nav).forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });
  }

  /* ─── THEME TOGGLE ─── */
  const themeBtn = $('.theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const html = document.documentElement;
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  /* ─── REVEAL ON SCROLL ─── */
  const revealItems = $$('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach(el => obs.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('visible'));
  }

  /* ─── 3D TILT + SPOTLIGHT (cards) ─── */
  if (!reducedMotion && !('ontouchstart' in window)) {
    $$('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const cx = r.width / 2;
        const cy = r.height / 2;
        const rotX = ((y - cy) / cy) * -3;
        const rotY = ((x - cx) / cx) * 3;
        card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ─── TYPED TEXT ─── */
  const typedEl = $('.typed-text');
  if (typedEl && !reducedMotion) {
    const roles = JSON.parse(typedEl.dataset.roles || '[]');
    if (roles.length > 1) {
      let ri = 0;
      let ci = 0;
      let deleting = false;
      let pause = false;

      function typeStep() {
        if (pause) { pause = false; setTimeout(typeStep, 1500); return; }
        const word = roles[ri];
        if (!deleting) {
          ci++;
          typedEl.textContent = word.slice(0, ci);
          if (ci === word.length) { deleting = true; pause = true; }
          setTimeout(typeStep, 80 + Math.random() * 40);
        } else {
          ci--;
          typedEl.textContent = word.slice(0, ci);
          if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; }
          setTimeout(typeStep, 40);
        }
      }
      setTimeout(typeStep, 2000);
    }
  }

  /* ─── GITHUB API — fetch public repos ─── */
  const reposContainer = $('#github-repos');
  if (reposContainer) {
    const username = 'SeeramGiridhar';
    fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(repos => {
        if (!repos.length) {
          reposContainer.innerHTML = '<p class="github-fallback">No public repos yet.</p>';
          return;
        }
        reposContainer.innerHTML = repos.map(repo => `
          <a class="repo-card" href="${repo.html_url}" target="_blank" rel="noreferrer">
            <h3>${escapeHTML(repo.name)}</h3>
            <p>${escapeHTML(repo.description || 'No description')}</p>
            <div class="repo-meta">
              ${repo.language ? `<span class="repo-lang">${escapeHTML(repo.language)}</span>` : ''}
              ${repo.stargazers_count ? `<span>⭐ ${repo.stargazers_count}</span>` : ''}
            </div>
          </a>
        `).join('');
      })
      .catch(() => {
        reposContainer.innerHTML = `
          <p class="github-fallback">
            Couldn't load repos. <a href="https://github.com/${username}" target="_blank" rel="noreferrer" style="color:var(--accent)">View on GitHub →</a>
          </p>`;
      });
  }

  function escapeHTML(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  /* ─── COPY EMAIL ─── */
  const copyBtn = $('.copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.dataset.email;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(email).then(() => {
          const orig = copyBtn.innerHTML;
          copyBtn.innerHTML = '✓ Copied!';
          setTimeout(() => { copyBtn.innerHTML = orig; }, 2000);
        });
      } else {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = email; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
        const orig = copyBtn.innerHTML;
        copyBtn.innerHTML = '✓ Copied!';
        setTimeout(() => { copyBtn.innerHTML = orig; }, 2000);
      }
    });
  }

  /* ─── CONTACT FORM BASIC VALIDATION ─── */
  const form = $('form.contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      // If action is a placeholder, prevent submit and show message
      if (form.action.includes('[') || form.action.includes('FORMSPREE') || form.action.includes('WEB3FORMS')) {
        e.preventDefault();
        alert('Contact form endpoint not configured yet. Please email giridharpandu22@gmail.com directly.');
      }
    });
  }

})();
