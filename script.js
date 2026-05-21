/* ============================================================
   EMBER & OAK — Main JavaScript
   Author: Ember & Oak Studio
   Sections:
     1. Sticky Navigation & Active Link Highlighting
     2. Mobile Hamburger Menu
     3. Menu Tab Filter
     4. Testimonials Slider
     5. Scroll Reveal Animations
     6. Back-to-Top Button
     7. Contact Form Submission
     8. Utility Helpers
   ============================================================ */

'use strict';

/* ============================================================
   1. STICKY NAVIGATION & ACTIVE LINK HIGHLIGHTING
   ============================================================ */
(function initNav() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  /* Add .scrolled class once user scrolls past hero */
  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    highlightActiveLink();
  }

  /* Highlight nav link whose section is in view */
  function highlightActiveLink() {
    let currentId = '';

    sections.forEach(section => {
      const sectionTop    = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run on load
})();


/* ============================================================
   2. MOBILE HAMBURGER MENU
   ============================================================ */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function toggleMenu() {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  hamburger.addEventListener('click', toggleMenu);

  /* Close menu when a link is clicked */
  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));

  /* Close menu on Escape key */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
})();


/* ============================================================
   3. MENU TAB FILTER
   ============================================================ */
(function initMenuTabs() {
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;

      /* Update active tab button */
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      /* Show/hide cards with a short fade */
      menuCards.forEach(card => {
        if (card.dataset.category === target) {
          card.classList.remove('hidden');
          /* Re-trigger reveal animation */
          card.classList.remove('in-view');
          requestAnimationFrame(() => {
            setTimeout(() => card.classList.add('in-view'), 30);
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  /* Show starters by default */
  const defaultTab = document.querySelector('.tab-btn[data-tab="starters"]');
  if (defaultTab) defaultTab.click();
})();


/* ============================================================
   4. TESTIMONIALS SLIDER
   ============================================================ */
(function initSlider() {
  const track    = document.getElementById('testimonialsTrack');
  const slides   = track ? track.querySelectorAll('.testimonial-slide') : [];
  const dotsWrap = document.getElementById('sliderDots');
  const prevBtn  = document.getElementById('prevBtn');
  const nextBtn  = document.getElementById('nextBtn');

  if (!track || slides.length === 0) return;

  let current    = 0;
  let autoTimer  = null;

  /* Build dot indicators */
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.classList.add('dot');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;

    /* Update dots */
    dotsWrap.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  nextBtn.addEventListener('click', () => { next(); resetAuto(); });
  prevBtn.addEventListener('click', () => { prev(); resetAuto(); });

  /* Auto-advance every 5 seconds */
  function startAuto() {
    autoTimer = setInterval(next, 5000);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  /* Pause on hover */
  track.parentElement.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.parentElement.addEventListener('mouseleave', startAuto);

  /* Touch/swipe support */
  let touchStartX = 0;

  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? next() : prev();
      resetAuto();
    }
  }, { passive: true });

  startAuto();
})();


/* ============================================================
   5. SCROLL REVEAL ANIMATIONS
   ============================================================ */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');

  if (!revealEls.length) return;

  /* Use IntersectionObserver for performance */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target); // Animate once
        }
      });
    },
    {
      threshold: 0.12,       // Trigger when 12% visible
      rootMargin: '0px 0px -40px 0px'
    }
  );

  revealEls.forEach(el => observer.observe(el));
})();


/* ============================================================
   6. BACK-TO-TOP BUTTON
   ============================================================ */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ============================================================
   7. CONTACT FORM SUBMISSION
   ============================================================ */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');

  if (!form) return;

  /* Set minimum date to today */
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    /* Basic validation */
    if (!validateForm()) return;

    /* Simulate async submission (replace with real API call) */
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    setTimeout(() => {
      /* Hide form, show success */
      form.style.display = 'none';
      success.style.display = 'flex';
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1200);
  });

  function validateForm() {
    const required = form.querySelectorAll('[required]');
    let valid = true;

    required.forEach(field => {
      field.style.borderColor = '';
      if (!field.value.trim()) {
        field.style.borderColor = '#c0392b';
        valid = false;
      }
    });

    /* Email format check */
    const emailField = document.getElementById('email');
    if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
      emailField.style.borderColor = '#c0392b';
      valid = false;
    }

    return valid;
  }

  /* Clear error styling on input */
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.style.borderColor = '';
    });
  });
})();


/* ============================================================
   8. SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const navHeight = document.getElementById('navbar').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ============================================================
   SIDE PANEL — trigger, open/close, form, date min
   ============================================================ */
(function initSidePanel() {
  const trigger   = document.getElementById('sideTrigger');
  const panel     = document.getElementById('sidePanel');
  const overlay   = document.getElementById('sideOverlay');
  const closeBtn  = document.getElementById('sideClose');
  const form      = document.getElementById('sideForm');
  const success   = document.getElementById('sideFormSuccess');

  if (!trigger || !panel) return;

  /* Set min date on the side form date input */
  const dateInput = document.getElementById('sDate');
  if (dateInput) {
    dateInput.setAttribute('min', new Date().toISOString().split('T')[0]);
  }

  function openPanel() {
    panel.classList.add('open');
    overlay.classList.add('active');
    trigger.classList.add('hidden');
    panel.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closePanel() {
    panel.classList.remove('open');
    overlay.classList.remove('active');
    trigger.classList.remove('hidden');
    panel.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  trigger.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);
  overlay.addEventListener('click', closePanel);

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
  });

  /* Side reservation form submit */
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();

      /* Basic validation */
      let valid = true;
      form.querySelectorAll('[required]').forEach(field => {
        field.style.borderColor = '';
        if (!field.value.trim()) {
          field.style.borderColor = '#c0392b';
          valid = false;
        }
      });

      const emailField = document.getElementById('sEmail');
      if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
        emailField.style.borderColor = '#c0392b';
        valid = false;
      }

      if (!valid) return;

      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = 'Sending…';
      btn.disabled = true;

      setTimeout(() => {
        form.style.display = 'none';
        success.style.display = 'flex';
      }, 1200);
    });

    /* Clear error on input */
    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('input', () => { field.style.borderColor = ''; });
    });
  }
})();