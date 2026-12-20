/* ==========================================================================
   CP Construction Ltd — Interactions & Scroll Animations
   GSAP + ScrollTrigger + Lenis (smooth scroll). Degrades gracefully.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Config ---------- */
  const CONFIG = {
    // Quote requests are delivered to this inbox via FormSubmit (https://formsubmit.co).
    // The very first submission sends a one-time activation email to this address.
    email: 'happycdcp@hotmail.com',
    business: 'CP Construction Ltd',
    typeWords: ['new homes', 'renovations', 'extensions', 'kitchens', 'bathrooms', 'decks', 'commercial spaces'],
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  window.scrollTo(0, 0);
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (typeof window.Lenis !== 'undefined' && !reduceMotion) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollToTarget = (target) => {
    const offset = -70;
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else {
      const el = typeof target === 'number' ? null : target;
      const y = el ? el.getBoundingClientRect().top + window.scrollY + offset : target;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };
  const lockScroll = (lock) => {
    document.body.classList.toggle('is-locked', lock);
    if (lenis) lock ? lenis.stop() : lenis.start();
  };

  /* ---------- Anchor links ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2 && id !== '#') return;
      const target = id === '#top' || id === '#' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(target);
    });
  });

  /* ---------- Header ---------- */
  const header = $('#header');
  const mobileBar = $('#mobileBar');
  const toTop = $('#toTop');
  const ring = $('#toTopRing');
  const progressBar = $('#scrollProgress');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? y / max : 0;
    header.classList.toggle('is-scrolled', y > 40);
    const menuOpen = document.body.classList.contains('menu-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 600 && y > lastY + 2);
    if (y < lastY - 2) header.classList.remove('is-hidden');
    lastY = y;
    toTop.classList.toggle('is-visible', y > 600);
    mobileBar.classList.toggle('is-visible', y > window.innerHeight * 0.6);
    ring.style.strokeDashoffset = String(157 - 157 * p);
    progressBar.style.transform = `scaleX(${p})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => scrollToTarget(0));

  // Active nav link
  const navLinks = $$('.nav a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger');
  const mobileMenu = $('#mobileMenu');
  function closeMenu() {
    if (!document.body.classList.contains('menu-open')) return;
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    lockScroll(false);
  }
  burger.addEventListener('click', () => {
    const open = !document.body.classList.contains('menu-open');
    if (!open) return closeMenu();
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    header.classList.remove('is-hidden');
    lockScroll(true);
  });

  /* ---------- Typewriter ---------- */
  const typed = $('#typed');
  if (typed && !reduceMotion) {
    let wi = 0, ci = CONFIG.typeWords[0].length, deleting = true;
    const tick = () => {
      const word = CONFIG.typeWords[wi];
      ci += deleting ? -1 : 1;
      typed.textContent = word.slice(0, ci);
      let delay = deleting ? 45 : 85;
      if (!deleting && ci === word.length) { deleting = true; delay = 1900; }
      else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % CONFIG.typeWords.length; delay = 300; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 3500);
  }

  /* ---------- Custom cursor + magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    document.body.classList.add('has-cursor');
    const dot = $('.cursor');
    const cring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`; }, { passive: true });
    const loop = () => {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      cring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', (e) => {
      const t = e.target;
      cring.classList.toggle('is-view', !!t.closest('[data-cursor="view"]'));
      cring.classList.toggle('is-hover', !t.closest('[data-cursor="view"]') && !!t.closest('a, button, .chip, input, select, textarea, [data-cursor="hover"]'));
    });
    document.addEventListener('mouseleave', () => { dot.style.opacity = 0; cring.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = 1; cring.style.opacity = 1; });

    $$('.btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Spotlight glow on why cards ---------- */
  $$('.why-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- FAQ ---------- */
  $$('.faq-item').forEach((item) => {
    const q = $('.faq-q', item);
    q.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      $$('.faq-item.is-open').forEach((o) => { o.classList.remove('is-open'); $('.faq-q', o).setAttribute('aria-expanded', 'false'); });
      if (!open) { item.classList.add('is-open'); q.setAttribute('aria-expanded', 'true'); }
      if (hasGSAP) setTimeout(() => ScrollTrigger.refresh(), 650);
    });
  });

  /* ---------- Project filters ---------- */
  $$('.filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.filter').forEach((b) => b.classList.toggle('is-active', b === btn));
      const f = btn.dataset.filter;
      $$('.project').forEach((p) => p.classList.toggle('is-hidden', f !== 'all' && p.dataset.cat !== f));
    });
  });

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  const projects = $$('.project');
  let lbIndex = 0;
  const visibleProjects = () => projects.filter((p) => !p.classList.contains('is-hidden'));
  const showLb = (i) => {
    const list = visibleProjects();
    lbIndex = (i + list.length) % list.length;
    const p = list[lbIndex];
    const img = $('img', p);
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.innerHTML = `<span>${$('.project__info span', p).textContent}</span>${$('.project__info h3', p).textContent}`;
  };
  projects.forEach((p) => p.addEventListener('click', () => {
    showLb(visibleProjects().indexOf(p));
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lockScroll(true);
  }));
  const closeLb = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lockScroll(false); };
  lb.addEventListener('click', (e) => {
    const action = e.target.closest('[data-lb]')?.dataset.lb;
    if (action === 'close' || e.target === lb) closeLb();
    if (action === 'prev') showLb(lbIndex - 1);
    if (action === 'next') showLb(lbIndex + 1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Quote modal ---------- */
  const modal = $('#quoteModal');
  let lastFocus = null;
  const openModal = () => {
    closeMenu();
    lastFocus = document.activeElement;
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); lockScroll(true);
    setTimeout(() => $('input:not(.hp)', modal)?.focus({ preventScroll: true }), 350);
  };
  const closeModal = () => {
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); lockScroll(false);
    lastFocus?.focus?.({ preventScroll: true });
  };
  $$('[data-open-quote]').forEach((b) => b.addEventListener('click', openModal));
  $$('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (modal.classList.contains('is-open')) closeModal(); if (lb.classList.contains('is-open')) closeLb(); closeMenu(); }
    if (lb.classList.contains('is-open')) { if (e.key === 'ArrowLeft') showLb(lbIndex - 1); if (e.key === 'ArrowRight') showLb(lbIndex + 1); }
  });

  /* ---------- Forms (FormSubmit → email) ---------- */
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const validate = (form) => {
    let ok = true;
    $$('[required]', form).forEach((el) => {
      const field = el.closest('.field');
      let valid;
      if (el.type === 'radio') valid = !!form.querySelector(`input[name="${el.name}"]:checked`);
      else if (el.type === 'email') valid = emailRe.test(el.value.trim());
      else valid = el.value.trim().length > 0;
      field?.classList.toggle('has-error', !valid);
      if (!valid) ok = false;
    });
    return ok;
  };
  $$('.quote-form').forEach((form) => {
    form.addEventListener('input', (e) => e.target.closest('.field')?.classList.remove('has-error'));
    form.addEventListener('change', (e) => e.target.closest('.field')?.classList.remove('has-error'));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = $('.form-status', form);
      const btn = $('button[type="submit"]', form);
      const label = $('.btn-label', btn);
      status.className = 'form-status';
      if (!validate(form)) {
        status.classList.add('is-error');
        status.textContent = 'Please fill in the highlighted fields.';
        $('.has-error input, .has-error select, .has-error textarea', form)?.focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      if (data._honey) return; // bot
      delete data._honey;
      const payload = {
        _subject: `New Quote Request – ${data.project_type || 'Website'} – ${data.name}`,
        _template: 'table',
        _captcha: 'false',
        _replyto: data.email,
        'Full name': data.name,
        Phone: data.phone,
        Email: data.email,
        Location: data.location || '—',
        'Project type': data.project_type,
        Budget: data.budget || '—',
        Timeframe: data.timeframe || '—',
        Message: data.message,
        Source: `${CONFIG.business} website`,
      };

      btn.disabled = true; btn.classList.add('is-loading');
      const original = label.textContent; label.textContent = 'Sending…';
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${CONFIG.email}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || 'Request failed');
        form.reset();
        status.classList.add('is-success');
        status.innerHTML = `<span>✓</span><span><strong>Thanks ${escapeHtml(data.name.split(' ')[0])}!</strong> Your request has been sent to Craig. We'll be in touch shortly.</span>`;
        if (form.closest('#quoteModal')) setTimeout(() => { closeModal(); status.className = 'form-status'; }, 3500);
      } catch (err) {
        const body = encodeURIComponent(Object.entries(payload).filter(([k]) => !k.startsWith('_')).map(([k, v]) => `${k}: ${v}`).join('\n'));
        status.classList.add('is-error');
        status.innerHTML = `Sorry, something went wrong sending your request. Please <a href="mailto:${CONFIG.email}?subject=${encodeURIComponent(payload._subject)}&body=${body}">email us directly</a> or call <a href="tel:+64276237785">027 623 7785</a>.`;
      } finally {
        btn.disabled = false; btn.classList.remove('is-loading'); label.textContent = original;
      }
    });
  });
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------- Split text into words ---------- */
  const splitWords = (el) => {
    const frag = document.createDocumentFragment();
    const walk = (node, cls) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span');
            outer.className = 'split-line';
            const inner = document.createElement('span');
            if (cls) inner.className = cls;
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
        } else if (n.nodeType === 1) {
          walk(n, [cls, n.className].filter(Boolean).join(' '));
        }
      });
    };
    walk(el, '');
    el.innerHTML = '';
    el.appendChild(frag);
    return $$('.split-line > span', el);
  };

  // Statement words (for scroll-fill effect)
  const statement = $('#statement');
  const statementWords = [];
  if (statement) {
    const frag = document.createDocumentFragment();
    statement.childNodes.forEach((n) => {
      const isGold = n.nodeType === 1;
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = 'w' + (isGold ? ' gold-word' : '');
        w.textContent = part;
        frag.appendChild(w);
        statementWords.push(w);
      });
    });
    statement.innerHTML = '';
    statement.appendChild(frag);
  }

  /* ---------- Preloader ---------- */
  const preloader = $('#preloader');
  const preBar = $('#preBar');
  const preCount = $('#preCount');
  const runPreloader = (done) => {
    if (!preloader) return done();
    const start = performance.now();
    const minTime = reduceMotion ? 0 : 1300;
    let loaded = document.readyState === 'complete';
    window.addEventListener('load', () => { loaded = true; });
    let shown = 0;
    const step = () => {
      const elapsed = performance.now() - start;
      const target = loaded ? 100 : Math.min(90, (elapsed / 2500) * 90);
      const timeCap = minTime ? Math.min(100, (elapsed / minTime) * 100) : 100;
      shown += (Math.min(target, timeCap) - shown) * 0.12;
      if (Math.min(target, timeCap) >= 100 && shown > 99.4) shown = 100;
      preCount.textContent = Math.round(shown);
      preBar.style.transform = `scaleX(${shown / 100})`;
      if (shown >= 100 || elapsed > 4500) finish();
      else requestAnimationFrame(step);
    };
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      preCount.textContent = '100'; preBar.style.transform = 'scaleX(1)';
      if (hasGSAP && !reduceMotion) {
        const tl = gsap.timeline({ onComplete: () => { preloader.remove(); } });
        tl.to('.preloader__inner', { opacity: 0, y: -30, duration: 0.5, ease: 'power3.in' })
          .set(preloader, { background: 'transparent' })
          .to('.preloader__panel--top', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '<')
          .to('.preloader__panel--bottom', { yPercent: 100, duration: 1, ease: 'expo.inOut' }, '<')
          .add(done, '-=0.65');
      } else { preloader.remove(); done(); }
    };
    requestAnimationFrame(step);
  };

  /* ---------- No-GSAP fallback ---------- */
  if (!hasGSAP || reduceMotion) {
    statementWords.forEach((w) => (w.style.opacity = 1));
    $$('.step').forEach((s) => s.classList.add('is-active'));
    $$('[data-count]').forEach((el) => (el.textContent = el.dataset.count));
    const line = $('#processLine'); if (line) line.style.transform = 'none';
    runPreloader(() => {});
    return;
  }

  /* ======================================================================
     GSAP animations
     ====================================================================== */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
  const mm = gsap.matchMedia();

  // Pre-split headings & hide hero content until intro plays
  const heroTitle = $('.hero__title');
  const heroWords = splitWords(heroTitle);
  gsap.set(heroWords, { yPercent: 115 });
  gsap.set('[data-hero-fade]', { autoAlpha: 0, y: 30 });
  gsap.set('.hero__media img', { scale: 1.25 });

  const splitHeadings = $$('[data-split]').filter((el) => el !== heroTitle).map((el) => ({ el, words: splitWords(el) }));
  splitHeadings.forEach(({ words }) => gsap.set(words, { yPercent: 115 }));

  // Hero intro
  const heroIntro = () => {
    const tl = gsap.timeline();
    tl.to('.hero__media img', { scale: 1, duration: 2.4, ease: 'expo.out' })
      .to(heroWords, { yPercent: 0, duration: 1.2, stagger: 0.07, ease: 'expo.out' }, 0.1)
      .to('[data-hero-fade]', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12 }, 0.6);
  };

  // Hero scroll parallax
  gsap.to('.hero__media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content', { yPercent: -25, opacity: 0.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__grid', { backgroundPositionY: '200px', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Split headings reveal
  splitHeadings.forEach(({ el, words }) => {
    gsap.to(words, { yPercent: 0, duration: 1.1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  // Generic reveals
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('[data-stagger]').forEach((wrap) => {
    gsap.from(wrap.children, { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: wrap, start: 'top 88%' } });
  });

  // Clip-path image reveals
  $$('[data-clip]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const img = $('img', el);
    if (img && !img.dataset.parallax) gsap.from(img, { scale: 1.3, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  // Parallax images
  $$('[data-parallax]').forEach((img) => {
    const amt = parseFloat(img.dataset.parallax) || -10;
    gsap.fromTo(img, { yPercent: amt < 0 ? 0 : -amt }, { yPercent: amt < 0 ? amt : 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Statement scroll fill
  if (statementWords.length) {
    gsap.to(statementWords, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  }

  // Counters
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const obj = { v: 0 };
    gsap.to(obj, { v: end, duration: 2.2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = Math.round(obj.v); } });
  });

  // About badge drift
  gsap.to('.about__badge', { y: -60, rotate: 20, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Services horizontal scroll (desktop) / staggered cards (mobile)
  mm.add('(min-width: 901px)', () => {
    const trackEl = $('#servicesTrack');
    const distance = () => trackEl.scrollWidth - window.innerWidth;
    const tween = gsap.to(trackEl, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: '#servicesPin',
        start: 'top top+=90',
        end: () => '+=' + distance(),
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => gsap.set('#servicesProgress', { scaleX: self.progress }),
      },
    });
    $$('.service-card', trackEl).forEach((card) => {
      gsap.from(card, { y: 80, rotate: 3, autoAlpha: 0.3, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 100%', end: 'left 65%', scrub: true } });
      const img = $('img', card);
      gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.service-card').forEach((card) => {
      gsap.from(card, { y: 60, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 92%' } });
    });
  });

  // Process line + active steps
  const steps = $$('.step');
  mm.add('(min-width: 901px)', () => {
    gsap.fromTo('#processLine', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#processWrap', start: 'top 75%', end: 'bottom 55%', scrub: true,
      onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle('is-active', self.progress >= i / (steps.length - 1) - 0.02)) } });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.fromTo('#processLine', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#processWrap', start: 'top 70%', end: 'bottom 60%', scrub: true,
      onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle('is-active', self.progress >= i / (steps.length - 1) - 0.02)) } });
  });
  gsap.from(steps, { y: 50, autoAlpha: 0, duration: 1, stagger: 0.15, ease: 'expo.out', scrollTrigger: { trigger: '#processWrap', start: 'top 85%' } });

  // Project tiles reveal
  $$('.project').forEach((p, i) => {
    gsap.fromTo(p, { clipPath: 'inset(12% 12% 12% 12% round 18px)', autoAlpha: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', autoAlpha: 1, duration: 1.4, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: p, start: 'top 92%' } });
  });

  // CTA headline scale
  gsap.from('.cta .h-display', { scale: 0.88, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'center center', scrub: true } });

  // Footer mega text
  gsap.from('.footer__mega', { yPercent: 60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer__mega', start: 'top bottom', end: 'bottom 85%', scrub: true } });

  // Kick off
  runPreloader(heroIntro);
  window.addEventListener('load', () => ScrollTrigger.refresh());
  let refreshTimer;
  const queueRefresh = () => { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250); };
  $$('img[loading="lazy"]').forEach((img) => { if (!img.complete) img.addEventListener('load', queueRefresh, { once: true }); });
})();
