/* ==========================================================================
   Dr. Snehalata Joshi — Editorial Academic Portfolio
   Shared vanilla JavaScript interactions
   ========================================================================== */

(function () {
  'use strict';

  /* Toast notification helper */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  /* Clipboard helper with legacy fallback */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.left = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    if (!ok) throw new Error('Copy command failed');
    return true;
  }

  /* College logo slot fallback ("DYPCOEI" text if dypcoei-logo.png is absent) */
  document.querySelectorAll('.logo-slot img').forEach((img) => {
    const slot = img.closest('.logo-slot');
    const activateFallback = () => {
      if (slot) slot.classList.add('is-fallback');
    };
    img.addEventListener('error', activateFallback);
    if (img.complete && img.naturalWidth === 0) {
      activateFallback();
    }
  });

  /* Mobile navigation drawer */
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.querySelector('.toggle-label').textContent = isOpen ? 'Close' : 'Menu';
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.querySelector('.toggle-label').textContent = 'Menu';
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.querySelector('.toggle-label').textContent = 'Menu';
        navToggle.focus();
      }
    });
  }

  /* Copy BibTeX buttons (publications.html) */
  document.querySelectorAll('[data-copy-bibtex]').forEach((btn) => {
    const defaultHTML = btn.innerHTML;
    btn.addEventListener('click', async () => {
      const pubItem = btn.closest('.pub-item');
      const source = pubItem ? pubItem.querySelector('.bibtex-source') : null;
      if (!source) return;

      const bibtex = source.textContent.trim();
      try {
        await copyText(bibtex);
        btn.classList.add('is-copied');
        btn.textContent = 'Copied ✓';
        showToast('BibTeX citation copied to clipboard.');
        setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.innerHTML = defaultHTML;
        }, 2000);
      } catch (err) {
        showToast('Unable to copy automatically. Please try again.');
      }
    });
  });

  /* Expandable Abstract toggles (publications.html) */
  document.querySelectorAll('[data-toggle-abstract]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      const willOpen = !panel.classList.contains('is-open');
      panel.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      btn.querySelector('.toggle-text').textContent = willOpen ? 'Hide Abstract' : 'Read Abstract';
    });
  });

  /* Filter & Search — Publications */
  const pubFilterBtns = document.querySelectorAll('[data-pub-filter]');
  const pubSearchInput = document.getElementById('pub-search');
  const pubCategories = document.querySelectorAll('.pub-category');
  const pubEmpty = document.getElementById('pub-empty');

  if (pubFilterBtns.length || pubSearchInput) {
    let activeCategory = 'all';

    function filterPublications() {
      const query = pubSearchInput ? pubSearchInput.value.trim().toLowerCase() : '';
      let totalVisible = 0;

      pubCategories.forEach((section) => {
        const cat = section.getAttribute('data-category');
        const matchesCat = activeCategory === 'all' || cat === activeCategory;
        let visibleInSection = 0;

        section.querySelectorAll('.pub-item').forEach((item) => {
          const text = item.textContent.toLowerCase();
          const show = matchesCat && (!query || text.includes(query));
          item.classList.toggle('is-hidden', !show);
          if (show) {
            visibleInSection += 1;
            totalVisible += 1;
          }
        });

        section.classList.toggle('is-hidden', visibleInSection === 0);
        const countEl = section.querySelector('.pub-count');
        if (countEl) {
          countEl.textContent = `${visibleInSection} ${visibleInSection === 1 ? 'Entry' : 'Entries'}`;
        }
      });

      if (pubEmpty) {
        pubEmpty.classList.toggle('is-visible', totalVisible === 0);
      }
    }

    pubFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-pub-filter');
        pubFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        filterPublications();
      });
    });

    if (pubSearchInput) {
      pubSearchInput.addEventListener('input', filterPublications);
    }
  }

  /* Filter — Projects & Events */
  const eventFilterBtns = document.querySelectorAll('[data-event-filter]');
  const eventCards = document.querySelectorAll('[data-event-category]');
  const eventEmpty = document.getElementById('event-empty');

  if (eventFilterBtns.length && eventCards.length) {
    eventFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-event-filter');
        eventFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        let visible = 0;

        eventCards.forEach((card) => {
          const show = filter === 'all' || card.getAttribute('data-event-category') === filter;
          card.classList.toggle('is-hidden', !show);
          if (show) visible += 1;
        });

        if (eventEmpty) {
          eventEmpty.classList.toggle('is-visible', visible === 0);
        }
      });
    });
  }

  /* Copy Email button (connect.html) */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const defaultLabel = btn.textContent;
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      try {
        await copyText(email);
        btn.classList.add('is-copied');
        btn.textContent = 'Copied ✓';
        showToast('Email address copied to clipboard.');
        setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.textContent = defaultLabel;
        }, 2000);
      } catch (err) {
        showToast('Could not copy email address.');
      }
    });
  });

  /* Research / Collaboration Enquiry Form (connect.html) */
  const enquiryForm = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');
  if (enquiryForm && formStatus) {
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }

      const name = enquiryForm.querySelector('#sender-name').value.trim();
      const email = enquiryForm.querySelector('#sender-email').value.trim();
      const type = enquiryForm.querySelector('#enquiry-type').value;
      const subject = encodeURIComponent(`[DYPCOEI Portfolio] ${type} — ${name}`);
      const message = enquiryForm.querySelector('#sender-message').value.trim();
      const body = encodeURIComponent(
        `Dear Dr. Joshi,\n\n${message}\n\nRegards,\n${name}\n${email}`
      );

      formStatus.innerHTML =
        `Thank you, <strong>${escapeHtml(name)}</strong>. Your enquiry draft for ` +
        `<strong>${escapeHtml(type)}</strong> has been validated locally. Because this is a static academic portfolio, ` +
        `please <a href="mailto:snehalata.joshi@dypcoei.edu.in?subject=${subject}&body=${body}" ` +
        `style="text-decoration:underline;font-weight:600;">open your email client to send it directly</a> to ` +
        `<code>snehalata.joshi@dypcoei.edu.in</code>.`;
      formStatus.classList.add('is-visible');
      showToast('Enquiry draft ready to send via email.');
      enquiryForm.reset();
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Dynamic copyright year */
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
