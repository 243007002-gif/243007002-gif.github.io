/* ====================================================
   BUILDCRAFT – main.js
   Handles: scroll effects, counters, filter, form, animations
   ==================================================== */

(function () {
  'use strict';

  /* ─── Utility ─── */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ─── Navbar scroll behaviour ─── */
  const navbar = qs('#navbar');
  const backToTop = qs('#backToTop');

  function onScroll() {
    const y = window.scrollY;

    // Navbar
    if (y > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Back-to-top button
    if (y > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }

    // Highlight active nav link
    updateActiveLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ─── Active nav link on scroll ─── */
  function updateActiveLink() {
    const sections = qsa('section[id]');
    const navLinks = qsa('.nav-links a');
    const scrollY = window.scrollY + 120;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + id);
        });
      }
    });
  }

  /* ─── Hamburger mobile menu ─── */
  const hamburger = qs('#hamburger');
  const navLinks = qs('#navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close menu when a link is clicked
  qsa('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ─── Scroll reveal with IntersectionObserver ─── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  qsa('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });

  /* ─── Counter animation ─── */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 2000;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }

    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  qsa('[data-target]').forEach(el => counterObserver.observe(el));

  /* ─── Projects filter ─── */
  const filterBtns = qsa('.filter-btn');
  const projectCards = qsa('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      projectCards.forEach(card => {
        const category = card.dataset.category;
        const show = filter === 'all' || category === filter;

        if (show) {
          card.style.display = '';
          // Trigger re-animation
          card.classList.remove('revealed');
          setTimeout(() => card.classList.add('revealed'), 20);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  /* ─── Contact form ─── */
  const contactForm = qs('#contactForm');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    // Validate basic fields
    const fields = contactForm.querySelectorAll('[required]');
    let valid = true;
    fields.forEach(field => {
      if (!field.value.trim()) {
        valid = false;
        field.style.borderColor = '#e74c3c';
        setTimeout(() => (field.style.borderColor = ''), 2000);
      }
    });

    if (!valid) return;

    btn.innerHTML = 'Sending… &#8987;';
    btn.disabled = true;

    // Simulate async submission
    setTimeout(() => {
      btn.innerHTML = '&#10003; Message Sent!';
      btn.style.background = '#27ae60';
      contactForm.reset();

      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
        btn.disabled = false;
      }, 3500);
    }, 1500);
  });

  /* ─── Newsletter form ─── */
  const newsletterForm = qs('#newsletterForm');

  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input');
    const btn   = newsletterForm.querySelector('button');

    if (!input.value.trim()) return;

    btn.textContent = '✓';
    btn.style.background = '#27ae60';
    input.value = '';

    setTimeout(() => {
      btn.textContent = '→';
      btn.style.background = '';
    }, 3000);
  });

  /* ─── Back to top ─── */
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ─── Hero: smooth entrance on page load ─── */
  window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    // Trigger hero reveals immediately
    qsa('.hero .reveal-up').forEach((el, i) => {
      setTimeout(() => el.classList.add('revealed'), i * 120);
    });
  });

  /* ─── Parallax effect on hero grid ─── */
  const heroGrid = qs('.hero-grid-lines');
  if (heroGrid) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      heroGrid.style.transform = `translateY(${y * 0.3}px)`;
    }, { passive: true });
  }

  /* ─── Magnetic hover on service cards ─── */
  qsa('.service-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 6;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 6;
      card.style.transform = `translateY(-6px) rotateX(${-y}deg) rotateY(${x}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease, border-color 0.35s ease, box-shadow 0.35s ease';
    });
  });

})();
