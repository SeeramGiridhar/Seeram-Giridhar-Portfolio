/* ═══════════════════════════════════════════════════════════
   CINEMATIC STREAMING PORTFOLIO — JAVASCRIPT
   Profile gate, row carousels, modals, search with debounce,
   GitHub API fetch, notifications, copy email, responsive nav
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => [...(ctx || document).querySelectorAll(sel)];

  /* ─── SCROLL PROGRESS & HEADER ─── */
  const progressBar = $('.scroll-progress');
  const header = $('.nf-header');

  function onScroll() {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 30);
    }
    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = maxScroll > 0 ? (scrollY / maxScroll * 100) + '%' : '0%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ─── ACTIVE NAVIGATION ─── */
  const navLinks = $$('.nf-nav a[data-nav]');
  const mobileNavLinks = $$('.mobile-tab-bar a[data-nav-mobile]');
  const sections = ['#top', '#projects', '#skills-row', '#certs-row', '#contact']
    .map(sel => $(sel))
    .filter(Boolean);

  function updateActiveNav() {
    const y = window.scrollY + 180;
    let currentId = 'top';

    sections.forEach(sec => {
      if (sec.offsetTop <= y) {
        currentId = sec.id;
      }
    });

    const activeHref = '#' + currentId;
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === activeHref);
    });
    mobileNavLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === activeHref);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  /* ─── PROFILE GATE ("WHO'S VIEWING?") ─── */
  const profileGate = $('#profile-gate');
  const pgSkip = $('#pg-skip');

  if (profileGate) {
    const hasVisited = sessionStorage.getItem('portfolio_visited');
    if (!hasVisited && typeof profileGate.showModal === 'function') {
      try {
        profileGate.showModal();
      } catch (err) {
        // Fallback if browser restricts showModal without user gesture
      }
    }

    const closeGate = (targetId) => {
      sessionStorage.setItem('portfolio_visited', 'true');
      if (typeof profileGate.close === 'function') {
        profileGate.close();
      } else {
        profileGate.removeAttribute('open');
      }
      if (targetId) {
        const targetEl = $(targetId);
        if (targetEl) {
          setTimeout(() => {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }, 150);
        }
      }
    };

    $$('.pg-card', profileGate).forEach(card => {
      card.addEventListener('click', () => {
        const target = card.getAttribute('data-target');
        closeGate(target);
      });
    });

    if (pgSkip) {
      pgSkip.addEventListener('click', () => closeGate(null));
    }
  }

  /* ─── ROW HORIZONTAL SCROLL ARROWS ─── */
  $$('.row-section').forEach(rowSection => {
    const track = $('.row-track', rowSection);
    const arrowL = $('.row-arrow-l', rowSection);
    const arrowR = $('.row-arrow-r', rowSection);

    if (track && arrowL && arrowR) {
      arrowL.addEventListener('click', () => {
        track.scrollBy({ left: -track.clientWidth * 0.75, behavior: 'smooth' });
      });
      arrowR.addEventListener('click', () => {
        track.scrollBy({ left: track.clientWidth * 0.75, behavior: 'smooth' });
      });
    }
  });

  /* ─── DETAIL MODALS (<dialog>) ─── */
  const modals = $$('dialog.modal');

  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
      document.body.style.overflow = 'hidden';
      history.replaceState(null, '', '#' + id);
    }
  }

  function closeModal(modal) {
    if (modal && typeof modal.close === 'function') {
      modal.close();
      document.body.style.overflow = '';
      if (window.location.hash.startsWith('#modal-') || window.location.hash === '#about-modal') {
        history.replaceState(null, '', window.location.pathname);
      }
    }
  }

  // Trigger buttons
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-modal]');
    if (trigger) {
      e.preventDefault();
      const modalId = trigger.getAttribute('data-modal');
      openModal(modalId);
    }
  });

  // Modal close buttons and backdrop click
  modals.forEach(m => {
    const closeBtn = $('.modal-close', m);
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeModal(m));
    }
    // Click outside backdrop
    m.addEventListener('click', (e) => {
      const rect = m.getBoundingClientRect();
      const isOutside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (isOutside) {
        closeModal(m);
      }
    });
    m.addEventListener('cancel', () => {
      document.body.style.overflow = '';
    });
  });

  // Deep link check on load
  if (window.location.hash) {
    const hashId = window.location.hash.substring(1);
    const matchingModal = document.getElementById(hashId);
    if (matchingModal && matchingModal.classList.contains('modal')) {
      openModal(hashId);
    }
  }

  /* ─── DEBOUNCED SEARCH (300ms) ─── */
  const searchContainer = $('#nf-search');
  const searchToggle = $('.nf-search-toggle', searchContainer);
  const searchInput = $('.nf-search-input', searchContainer);
  const searchEmpty = $('#search-empty');
  const searchEmptyQuery = $('#search-empty-q');

  if (searchContainer && searchToggle && searchInput) {
    searchToggle.addEventListener('click', () => {
      const isOpen = searchContainer.classList.toggle('open');
      searchToggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        searchInput.focus();
      } else {
        searchInput.value = '';
        performSearch('');
      }
    });

    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        performSearch(e.target.value.trim().toLowerCase());
      }, 300);
    });

    function performSearch(q) {
      const cards = $$('.card:not(.skeleton)');
      const rows = $$('.row-section:not(.contact-section)');
      let totalVisible = 0;

      if (!q) {
        cards.forEach(c => c.removeAttribute('hidden'));
        rows.forEach(r => r.removeAttribute('hidden'));
        if (searchEmpty) searchEmpty.hidden = true;
        return;
      }

      cards.forEach(card => {
        const tags = (card.getAttribute('data-tags') || '').toLowerCase();
        const text = card.textContent.toLowerCase();
        const matches = tags.includes(q) || text.includes(q);
        if (matches) {
          card.removeAttribute('hidden');
          totalVisible++;
        } else {
          card.setAttribute('hidden', 'true');
        }
      });

      rows.forEach(row => {
        const visibleCards = $$('.card:not([hidden])', row);
        if (visibleCards.length === 0) {
          row.setAttribute('hidden', 'true');
        } else {
          row.removeAttribute('hidden');
        }
      });

      if (searchEmpty && searchEmptyQuery) {
        if (totalVisible === 0) {
          searchEmptyQuery.textContent = q;
          searchEmpty.hidden = false;
        } else {
          searchEmpty.hidden = true;
        }
      }
    }
  }

  /* ─── DROPDOWNS (BELL & PROFILE) ─── */
  const bellContainer = $('#nf-bell');
  const bellToggle = $('.nf-bell-toggle', bellContainer);
  const bellDropdown = $('.nf-bell-dropdown', bellContainer);

  const profileContainer = $('#nf-profile');
  const profileBtn = $('.nf-profile-btn', profileContainer);
  const profileDropdown = $('.nf-profile-dropdown', profileContainer);

  function setupDropdown(toggle, dropdown) {
    if (!toggle || !dropdown) return;
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = dropdown.hasAttribute('hidden');
      $$('.nf-bell-dropdown, .nf-profile-dropdown').forEach(d => d.setAttribute('hidden', 'true'));
      if (isHidden) {
        dropdown.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
      } else {
        dropdown.setAttribute('hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  setupDropdown(bellToggle, bellDropdown);
  setupDropdown(profileBtn, profileDropdown);

  document.addEventListener('click', () => {
    if (bellDropdown) bellDropdown.setAttribute('hidden', 'true');
    if (profileDropdown) profileDropdown.setAttribute('hidden', 'true');
    if (bellToggle) bellToggle.setAttribute('aria-expanded', 'false');
    if (profileBtn) profileBtn.setAttribute('aria-expanded', 'false');
  });

  /* ─── COPY EMAIL BUTTON ─── */
  const copyBtn = $('.btn-copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.getAttribute('data-email') || 'giridharpandu22@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = `✓ Copied!`;
        setTimeout(() => {
          copyBtn.innerHTML = originalText;
        }, 2000);
      }).catch(() => {
        window.location.href = `mailto:${email}`;
      });
    });
  }

  /* ─── GITHUB API LIVE REPOS FETCH ─── */
  const githubContainer = $('#github-repos');
  if (githubContainer) {
    const fallbackRepos = [
      {
        name: 'IASO-MED',
        description: 'Comprehensive healthcare portal & medical record dashboard.',
        language: 'JavaScript',
        html_url: 'https://github.com/SeeramGiridhar/IASO-MED'
      },
      {
        name: 'CEM',
        description: 'College event management system for student registration and administration.',
        language: 'JavaScript',
        html_url: 'https://github.com/SeeramGiridhar/CEM'
      },
      {
        name: 'Seeram-Giridhar-Portfolio',
        description: 'Streaming-platform style interactive developer portfolio.',
        language: 'HTML',
        html_url: 'https://github.com/SeeramGiridhar/Seeram-Giridhar-Portfolio'
      }
    ];

    function renderRepos(repos) {
      githubContainer.innerHTML = '';
      repos.slice(0, 6).forEach(repo => {
        const card = document.createElement('a');
        card.className = 'card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('tabindex', '0');
        card.href = repo.html_url;
        card.target = '_blank';
        card.rel = 'noreferrer';
        card.setAttribute('data-tags', `${repo.name.toLowerCase()} ${repo.language ? repo.language.toLowerCase() : ''} github repo`);

        card.innerHTML = `
          <div class="card-thumb card-thumb-gradient" style="--g:linear-gradient(135deg,#1f2937,#111827)">
            <span class="card-label">${repo.name}</span>
          </div>
          <div class="card-title">${repo.name}</div>
          <div class="card-sub">${repo.description || 'GitHub Repository'}</div>
          <div class="card-hover-info">
            <div class="chi-meta">
              <span class="tag tag-outline">${repo.language || 'Code'}</span>
              <span>GitHub</span>
            </div>
          </div>
        `;
        githubContainer.appendChild(card);
      });
    }

    fetch('https://api.github.com/users/SeeramGiridhar/repos?sort=updated&per_page=6')
      .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          renderRepos(data);
        } else {
          renderRepos(fallbackRepos);
        }
      })
      .catch(() => {
        renderRepos(fallbackRepos);
      });
  }

  /* ─── KEYBOARD SHORTCUTS ─── */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      modals.forEach(m => closeModal(m));
      if (bellDropdown) bellDropdown.setAttribute('hidden', 'true');
      if (profileDropdown) profileDropdown.setAttribute('hidden', 'true');
    }
  });

})();
