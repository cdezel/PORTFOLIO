document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const DIRECT_EMAIL = 'hanzelg.guevarra@gmail.com';
  const WEB3FORMS_PLACEHOLDER = 'YOUR_WEB3FORMS_ACCESS_KEY';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsFinePointerHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ==========================================================================
     1. DYNAMIC FOOTER YEAR
     ========================================================================== */
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  /* ==========================================================================
     1B. TWO-STATE THEME TOGGLE (Wheat Editorial <-> Dark Slate Grey)
     Strictly follows modern-web-guidance dark-mode-toggle:
     - Updates <meta name="color-scheme">
     - Stores explicit override only when diverging from system preference
     - Removes stored value when returning to system preference
     - Syncs across browser tabs via storage event
     ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

  if (themeToggle && colorSchemeMeta) {
    const getSystemScheme = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    const getStoredScheme = () => {
      try {
        const val = localStorage.getItem('color-scheme');
        return val === 'light' || val === 'dark' ? val : null;
      } catch (_) {
        return null;
      }
    };

    const getRenderedScheme = () => getStoredScheme() || getSystemScheme();

    const applySchemeMeta = (scheme) => {
      colorSchemeMeta.content = scheme || 'light dark';
    };

    const commitThemeToggle = () => {
      const target = getRenderedScheme() === 'dark' ? 'light' : 'dark';
      const system = getSystemScheme();

      if (target === system) {
        try {
          localStorage.removeItem('color-scheme');
        } catch (_) {}
        applySchemeMeta(null);
      } else {
        try {
          localStorage.setItem('color-scheme', target);
        } catch (_) {}
        applySchemeMeta(target);
      }
    };

    themeToggle.addEventListener('click', async () => {
      // Progressive enhancement: circular View-Transition wipe from the theme toggle button
      if (!document.startViewTransition || prefersReducedMotion.matches) {
        commitThemeToggle();
        return;
      }

      const rect = themeToggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(() => {
        commitThemeToggle();
      });

      try {
        await transition.ready;
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 460,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      } catch (_) {
        // Gracefully ignore AbortError when toggling rapidly
      }
    });

    window.addEventListener('storage', (event) => {
      if (event.key === 'color-scheme') {
        applySchemeMeta(getStoredScheme());
      }
    });
  }

  /* ==========================================================================
     2. MOBILE NAVIGATION DRAWER
     ========================================================================== */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  if (navToggle && navMenu) {
    const closeMenu = () => {
      if (!navMenu.classList.contains('open')) return;
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open navigation menu');
    };

    const toggleMenu = () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    };

    navToggle.addEventListener('click', toggleMenu);

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 900) closeMenu();
      });
    });

    document.addEventListener('click', (event) => {
      if (
        navMenu.classList.contains('open') &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ==========================================================================
     3. STICKY HEADER & CACHED SCROLLSPY
     ========================================================================== */
  const header = document.getElementById('header');
  const sectionPairs = Array.from(document.querySelectorAll('main section[id]')).map((section) => ({
    id: section.id,
    el: section,
    link: document.querySelector(`.nav-menu a[href="#${section.id}"]`),
  }));

  const updateScrollState = () => {
    const scrollY = window.scrollY || document.documentElement.scrollTop;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 36);
    }

    const offset = 120;
    const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24;
    let activeId = null;

    if (atBottom && sectionPairs.length) {
      activeId = sectionPairs[sectionPairs.length - 1].id;
    } else {
      for (const item of sectionPairs) {
        const top = item.el.offsetTop - offset;
        if (scrollY >= top && scrollY < top + item.el.offsetHeight) {
          activeId = item.id;
          break;
        }
      }
    }

    for (const link of navLinks) {
      const isActive = activeId !== null && link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  /* ==========================================================================
     4. NATIVE <dialog> LIGHTBOX (with Prev/Next & Safari closedby fallback)
     ========================================================================== */
  const lightboxDialog = document.getElementById('lightboxDialog');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const mediaTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  let activeGalleryList = [];
  let activeIndex = 0;

  // Build deduplicated ordered media list for Prev/Next stepping
  const getVisibleMediaList = (clickedEl) => {
    const insideGallery = clickedEl.closest('#galleryGrid');
    const pool = insideGallery
      ? Array.from(document.querySelectorAll('#galleryGrid .gallery-item:not(.hidden) [data-lightbox-src]'))
      : mediaTriggers.filter((el) => !el.classList.contains('project-link-btn') && !el.closest('#galleryGrid'));

    const seen = new Set();
    return pool.filter((el) => {
      const src = el.getAttribute('data-lightbox-src');
      if (!src || seen.has(src)) return false;
      seen.add(src);
      return true;
    });
  };

  const renderLightboxItem = (index, direction = 0) => {
    if (!lightboxMedia || !activeGalleryList.length) return;
    activeIndex = (index + activeGalleryList.length) % activeGalleryList.length;
    const item = activeGalleryList[activeIndex];
    const src = item.getAttribute('data-lightbox-src');
    const alt = item.getAttribute('data-lightbox-alt') || 'Enlarged preview';
    const caption = item.getAttribute('data-lightbox-caption') || alt;

    let img = lightboxMedia.querySelector('img');
    if (!img) {
      img = document.createElement('img');
      img.className = 'lightbox-img';
      lightboxMedia.appendChild(img);
    }

    const shouldCrossfade =
      direction !== 0 &&
      lightboxDialog &&
      lightboxDialog.open &&
      !prefersReducedMotion.matches &&
      typeof img.animate === 'function';

    img.src = src;
    img.alt = alt;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeIndex + 1} / ${activeGalleryList.length}`;
    }

    if (shouldCrossfade) {
      const shiftX = direction > 0 ? 12 : -12;
      img.getAnimations().forEach((anim) => anim.cancel());
      img.animate(
        [
          { opacity: 0.25, transform: `translateX(${shiftX}px) scale(0.99)` },
          { opacity: 1, transform: 'translateX(0) scale(1)' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );

      if (lightboxCaption && typeof lightboxCaption.animate === 'function') {
        lightboxCaption.getAnimations().forEach((anim) => anim.cancel());
        lightboxCaption.animate([{ opacity: 0.35 }, { opacity: 1 }], {
          duration: 180,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        });
      }
    }

    const single = activeGalleryList.length <= 1;
    if (lightboxPrev) lightboxPrev.disabled = single;
    if (lightboxNext) lightboxNext.disabled = single;
  };

  if (lightboxDialog && lightboxMedia) {
    mediaTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const list = getVisibleMediaList(trigger);
        const targetSrc = trigger.getAttribute('data-lightbox-src');
        const idx = list.findIndex((el) => el.getAttribute('data-lightbox-src') === targetSrc);
        activeGalleryList = list.length ? list : [trigger];
        renderLightboxItem(idx >= 0 ? idx : 0, 0);

        if (!lightboxDialog.open) {
          lightboxDialog.showModal();
        }
      });
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => renderLightboxItem(activeIndex - 1, -1));
    }

    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => renderLightboxItem(activeIndex + 1, 1));
    }

    lightboxDialog.addEventListener('keydown', (event) => {
      if (!lightboxDialog.open || activeGalleryList.length <= 1) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderLightboxItem(activeIndex - 1, -1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderLightboxItem(activeIndex + 1, 1);
      }
    });

    lightboxDialog.addEventListener('close', () => {
      lightboxDialog.returnValue = '';
      lightboxMedia.replaceChildren();
    });

    // Mandatory light-dismiss fallback for browsers without closedby="any" (e.g., Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (event, dialog) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      let pressedOutside = false;
      lightboxDialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutside(event, lightboxDialog);
      });
      lightboxDialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutside(event, lightboxDialog)) {
          lightboxDialog.close();
        }
      });
    }
  }

  /* ==========================================================================
     6. ONE-CLICK CLIPBOARD COPY (with aria-live & debounced reset)
     ========================================================================== */
  const copyButtons = document.querySelectorAll('.copy-btn');
  const copyAnnouncement = document.getElementById('copyAnnouncement');
  const copyTimers = new WeakMap();

  copyButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const textToCopy = button.getAttribute('data-copy');
      const copyTargetName = button.getAttribute('data-copy-label') || 'Text';
      const labelEl = button.querySelector('.copy-label');
      if (!textToCopy) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = textToCopy;
          tempInput.style.position = 'fixed';
          tempInput.style.opacity = '0';
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }

        if (copyTimers.has(button)) {
          clearTimeout(copyTimers.get(button));
        }

        button.classList.add('copied');
        if (labelEl) labelEl.textContent = 'Copied';
        if (copyAnnouncement) {
          copyAnnouncement.textContent = `${copyTargetName} copied to clipboard.`;
        }

        const timerId = window.setTimeout(() => {
          button.classList.remove('copied');
          if (labelEl) labelEl.textContent = 'Copy';
          copyTimers.delete(button);
        }, 2200);
        copyTimers.set(button, timerId);
      } catch (err) {
        if (copyAnnouncement) {
          copyAnnouncement.textContent = `Could not copy automatically. Select and copy ${textToCopy} manually.`;
        }
      }
    });
  });

  /* ==========================================================================
     7. CONTACT FORM (Web3Forms AJAX + Safe Mailto Fallback + Accessible Validation)
     ========================================================================== */
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  const submitBtnText = document.getElementById('submitBtnText');
  const web3formsKeyInput = document.getElementById('web3formsKey');

  if (contactForm) {
    const fields = [
      {
        input: document.getElementById('userName'),
        error: document.getElementById('nameError'),
        validate: (val) => (val.trim() ? '' : 'Enter your name so I know who to reply to.'),
      },
      {
        input: document.getElementById('userEmail'),
        error: document.getElementById('emailError'),
        validate: (val) => {
          const trimmed = val.trim();
          if (!trimmed) return 'Enter your email address.';
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
            ? ''
            : 'Enter a valid email address (for example, name@company.com).';
        },
      },
      {
        input: document.getElementById('userSubject'),
        error: document.getElementById('subjectError'),
        validate: (val) => (val.trim() ? '' : 'Add a short subject line.'),
      },
      {
        input: document.getElementById('userMessage'),
        error: document.getElementById('messageError'),
        validate: (val) => {
          const trimmed = val.trim();
          if (!trimmed) return 'Write a short message before sending.';
          return trimmed.length >= 10 ? '' : 'Message should be at least 10 characters long.';
        },
      },
    ];

    const setFieldError = (field, message) => {
      if (!field.input || !field.error) return;
      field.error.textContent = message;
      if (message) {
        field.input.setAttribute('aria-invalid', 'true');
      } else {
        field.input.removeAttribute('aria-invalid');
      }
    };

    const setStatus = (type, message, linkHref, linkLabel) => {
      if (!formStatus) return;
      formStatus.className = `form-status ${type}`;
      formStatus.textContent = message;
      if (linkHref && linkLabel) {
        formStatus.appendChild(document.createTextNode(' '));
        const anchor = document.createElement('a');
        anchor.href = linkHref;
        anchor.textContent = linkLabel;
        formStatus.appendChild(anchor);
      }
    };

    const buildMailtoUrl = () => {
      const name = fields[0].input.value.trim();
      const email = fields[1].input.value.trim();
      const subject = fields[2].input.value.trim();
      const message = fields[3].input.value.trim();
      const body = `Hi Hanzel,\n\n${message}\n\n— ${name} (${email})`;
      return `mailto:${DIRECT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    // Validate on blur (once touched); clear on input only when resolved
    fields.forEach((field) => {
      if (!field.input) return;
      let touched = false;

      field.input.addEventListener('blur', () => {
        if (field.input.value.trim() || touched) {
          touched = true;
          setFieldError(field, field.validate(field.input.value));
        }
      });

      field.input.addEventListener('input', () => {
        touched = true;
        if (field.input.getAttribute('aria-invalid') === 'true') {
          const err = field.validate(field.input.value);
          if (!err) setFieldError(field, '');
        }
      });
    });

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      let firstInvalid = null;
      fields.forEach((field) => {
        const message = field.validate(field.input.value);
        setFieldError(field, message);
        if (message && !firstInvalid) {
          firstInvalid = field.input;
        }
      });

      if (firstInvalid) {
        setStatus('error', 'Please fix the highlighted fields before sending.');
        firstInvalid.focus();
        return;
      }

      const accessKey = web3formsKeyInput ? web3formsKeyInput.value.trim() : '';

      // Honest fallback when Web3Forms key is not yet configured: never wipe user's message
      if (!accessKey || accessKey === WEB3FORMS_PLACEHOLDER) {
        const mailtoUrl = buildMailtoUrl();
        setStatus(
          'info',
          'Direct form delivery is awaiting its Web3Forms key. Your draft is preserved — open it in your email app to send now:',
          mailtoUrl,
          'Open Prefilled Email'
        );
        window.location.href = mailtoUrl;
        return;
      }

      // Real Web3Forms submission (prevents double-post, preserves input on network error)
      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnText) submitBtnText.textContent = 'Sending...';
      setStatus('info', 'Sending your message...');

      try {
        const formData = new FormData(contactForm);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData,
        });
        const result = await response.json();

        if (response.ok && result.success) {
          const senderName = fields[0].input.value.trim();
          setStatus('success', `Message sent. Thank you, ${senderName} — I will reply to your email shortly.`);
          contactForm.reset();
          fields.forEach((field) => setFieldError(field, ''));
        } else {
          throw new Error(result.message || 'Submission failed');
        }
      } catch (err) {
        const mailtoUrl = buildMailtoUrl();
        setStatus(
          'error',
          'Could not reach the mail service right now. Your message is still intact — try again or send via your email app:',
          mailtoUrl,
          'Open Prefilled Email'
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitBtnText) submitBtnText.textContent = 'Send Message';
      }
    });
  }

  /* ==========================================================================
     8. SUBTLE POINTER-DRIVEN INTERACTIVE MOTION
     (Fine pointer + prefers-reduced-motion: no-preference only; zero idle loops)
     - Hero topographic contour damped drift (±8px)
     - Quiet magnetic pull on primary Burnt Orange CTAs (±3.5px)
     - Restrained radial pointer sheen on surface cards
     ========================================================================== */
  const canUsePointerMotion = () => supportsFinePointerHover.matches && !prefersReducedMotion.matches;

  // 8A. Hero topographic contour damped drift
  const heroSection = document.getElementById('hero');
  const heroTopo = document.querySelector('.hero-topo-graphic');

  if (heroSection && heroTopo) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const tickTopo = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      if (Math.abs(targetX - currentX) < 0.05 && Math.abs(targetY - currentY) < 0.05) {
        currentX = targetX;
        currentY = targetY;
        heroTopo.style.setProperty('--topo-x', `${currentX.toFixed(2)}px`);
        heroTopo.style.setProperty('--topo-y', `${currentY.toFixed(2)}px`);
        rafId = null;
        return;
      }

      heroTopo.style.setProperty('--topo-x', `${currentX.toFixed(2)}px`);
      heroTopo.style.setProperty('--topo-y', `${currentY.toFixed(2)}px`);
      rafId = window.requestAnimationFrame(tickTopo);
    };

    const scheduleTopo = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tickTopo);
      }
    };

    const resetTopo = () => {
      targetX = 0;
      targetY = 0;
      if (prefersReducedMotion.matches) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        currentX = 0;
        currentY = 0;
        heroTopo.style.setProperty('--topo-x', '0px');
        heroTopo.style.setProperty('--topo-y', '0px');
        return;
      }
      scheduleTopo();
    };

    heroSection.addEventListener('pointermove', (event) => {
      if (!canUsePointerMotion() || event.pointerType === 'touch') return;
      const rect = heroSection.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const normX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const normY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-8, Math.min(8, normX * -8));
      targetY = Math.max(-8, Math.min(8, normY * -8));
      scheduleTopo();
    });

    heroSection.addEventListener('pointerleave', resetTopo);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) resetTopo();
    });
    prefersReducedMotion.addEventListener('change', (event) => {
      if (event.matches) resetTopo();
    });
  }

  // 8B. Quiet magnetic pull on primary Burnt Orange CTAs
  const magneticTargets = document.querySelectorAll('.btn-primary, .nav-link.nav-btn');

  magneticTargets.forEach((btn) => {
    const resetMagnet = () => {
      btn.classList.remove('is-magnetic');
      btn.style.setProperty('--mag-x', '0px');
      btn.style.setProperty('--mag-y', '0px');
    };

    btn.addEventListener('pointermove', (event) => {
      if (!canUsePointerMotion() || event.pointerType === 'touch' || btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      const pullX = Math.max(-3.5, Math.min(3.5, relX * 7));
      const pullY = Math.max(-3.5, Math.min(3.5, relY * 7));
      btn.classList.add('is-magnetic');
      btn.style.setProperty('--mag-x', `${pullX.toFixed(2)}px`);
      btn.style.setProperty('--mag-y', `${pullY.toFixed(2)}px`);
    });

    btn.addEventListener('pointerleave', resetMagnet);
    btn.addEventListener('pointercancel', resetMagnet);
    btn.addEventListener('blur', resetMagnet);
  });

  // 8C. Restrained radial pointer sheen across surface cards
  const sheenCards = document.querySelectorAll('.project-card, .skill-group, .credential-card');

  sheenCards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (!canUsePointerMotion() || event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
    });
  });
});
