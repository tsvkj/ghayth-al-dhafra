/* ==========================================================================
   Ghayth Al Dhafra — Smart Agricultural Monitoring
   Interaction layer: pointer-reactive hero, scroll-linked scenes, sensor
   scrollytelling, and the interactive irrigation-advisory simulator.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const round = (v, digits = 0) => {
    const m = Math.pow(10, digits);
    return Math.round(v * m) / m;
  };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;
  motionQuery.addEventListener('change', (e) => { reduceMotion = e.matches; });

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let compact = window.matchMedia('(max-width: 960px)').matches;

  /* ------------------------------------------------------------------------
     Boot animation
     ------------------------------------------------------------------------ */

  requestAnimationFrame(() => {
    requestAnimationFrame(() => root.classList.add('is-ready'));
  });

  /* ------------------------------------------------------------------------
     Hero dust
     ------------------------------------------------------------------------ */

  function seeded(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  const dustHost = $('#heroDust');
  if (dustHost) {
    const rnd = seeded(20260311);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 26; i++) {
      const d = document.createElement('span');
      d.className = 'dust';
      const gold = i % 5 === 4;
      d.style.cssText =
        `--x:${round(rnd() * 100, 2)}%;` +
        `--y:${round(rnd() * 100, 2)}%;` +
        `--s:${round(1.6 + rnd() * 2.8, 2)}px;` +
        `--o:${round(0.14 + rnd() * 0.42, 2)};` +
        `--dp:${round(6 + rnd() * 26, 1)};` +
        `--dur:${round(5 + rnd() * 6, 1)}s;` +
        `--dly:${round(-rnd() * 8, 1)}s;` +
        (gold ? 'background:rgba(240,190,116,.78);box-shadow:0 0 10px rgba(240,190,116,.5);' : '');
      frag.appendChild(d);
    }
    dustHost.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     Pointer: hero parallax, field lens, cursor aura, tilt cards, magnets
     ------------------------------------------------------------------------ */

  const hero = $('#top');
  const lens = $('#fieldLens');
  const aura = $('.cursor-aura');
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, ax: innerWidth / 2, ay: innerHeight / 2 };
  const heroTarget = { x: 0, y: 0 };
  const heroSmooth = { x: 0, y: 0 };

  if (hero && finePointer && !reduceMotion) {
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      if (!r.height) return;
      heroTarget.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      heroTarget.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      heroTarget.x = 0;
      heroTarget.y = 0;
    });
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (!aura) return;
    const sec = e.target instanceof Element ? e.target.closest('section[data-nav]') : null;
    const dark = sec ? sec.dataset.nav === 'dark' : false;
    const wasOn = aura.classList.contains('is-on');
    if (dark && !reduceMotion) {
      if (!wasOn) {
        pointer.ax = pointer.x;
        pointer.ay = pointer.y;
      }
      aura.classList.add('is-on');
    } else {
      aura.classList.remove('is-on');
    }
  }, { passive: true });

  /* Tilt cards with glare (root-zone frame + sensor plates) */
  $$('[data-tilt]').forEach((host) => {
    const target = $('.tiltable', host) || host;
    const max = host.classList.contains('zone-visual') ? 5 : 6.5;

    const reset = () => {
      target.style.setProperty('--rx', '0deg');
      target.style.setProperty('--ry', '0deg');
      host.style.setProperty('--pmx', '0');
      host.style.setProperty('--pmy', '0');
    };

    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || reduceMotion) return;
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      target.style.setProperty('--rx', (-ny * max).toFixed(2) + 'deg');
      target.style.setProperty('--ry', (nx * max * 1.15).toFixed(2) + 'deg');
      target.style.setProperty('--gx', (22 + (nx * 0.5 + 0.5) * 58).toFixed(1) + '%');
      target.style.setProperty('--gy', (10 + (ny * 0.5 + 0.5) * 34).toFixed(1) + '%');
      host.style.setProperty('--pmx', nx.toFixed(3));
      host.style.setProperty('--pmy', ny.toFixed(3));
    }, { passive: true });

    host.addEventListener('pointerleave', reset);
  });

  /* Magnetic CTAs */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate3d(${(dx * 0.16).toFixed(1)}px, ${(dy * 0.26).toFixed(1)}px, 0)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* Continuous smoothing loop for hero + aura */
  function cursorTick() {
    if (!reduceMotion) {
      if (hero && finePointer) {
        heroSmooth.x = lerp(heroSmooth.x, heroTarget.x, 0.075);
        heroSmooth.y = lerp(heroSmooth.y, heroTarget.y, 0.075);
        hero.style.setProperty('--pmx', heroSmooth.x.toFixed(4));
        hero.style.setProperty('--pmy', heroSmooth.y.toFixed(4));
        if (lens) {
          lens.style.setProperty('--rx', (-heroSmooth.y * 7.5).toFixed(3) + 'deg');
          lens.style.setProperty('--ry', (heroSmooth.x * 9.5).toFixed(3) + 'deg');
          lens.style.setProperty('--lx', (26 + (heroSmooth.x * 0.5 + 0.5) * 48).toFixed(2) + '%');
          lens.style.setProperty('--ly', (12 + (heroSmooth.y * 0.5 + 0.5) * 36).toFixed(2) + '%');
        }
      }
      if (aura) {
        pointer.ax = lerp(pointer.ax, pointer.x, 0.13);
        pointer.ay = lerp(pointer.ay, pointer.y, 0.13);
        aura.style.transform = `translate3d(${pointer.ax.toFixed(1)}px, ${pointer.ay.toFixed(1)}px, 0)`;
      }
    }
    requestAnimationFrame(cursorTick);
  }
  requestAnimationFrame(cursorTick);

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */

  const menuToggle = $('.menu-toggle');
  const mobileMenu = $('#mobileMenu');

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    document.body.classList.toggle('menu-open', open);
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      const first = $('a', mobileMenu);
      if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 200);
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      setMenu(!document.body.classList.contains('menu-open'));
    });

    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------------------ */

  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* Study cards: each card plays a staged entrance when it scrolls into
     view; cards arriving together are staggered in reading order. */
  const studyEls = $$('[data-study-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const studyIO = new IntersectionObserver((entries) => {
      const incoming = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target)
        .sort((a, b) => studyEls.indexOf(a) - studyEls.indexOf(b));
      incoming.forEach((el, i) => {
        el.style.setProperty('--rd', (i * 0.09).toFixed(2) + 's');
        el.classList.add('is-in');
        studyIO.unobserve(el);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -9% 0px' });
    studyEls.forEach((el) => studyIO.observe(el));
  } else {
    studyEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ------------------------------------------------------------------------
     Scroll-linked chrome: progress rail, adaptive header, dunes, hero fade
     ------------------------------------------------------------------------ */

  const header = $('#siteHeader');
  const rail = $('.scroll-rail');
  const railNum = $('.rail-num');
  const navLinks = $$('.nav-links a[data-nav-link]');
  const sections = $$('main > section[data-nav]');
  const dunes = $$('.dune');

  /* ------------------------------------------------------------------------
     Sensors — sticky scrollytelling on desktop, tabbed showcase on compact
     ------------------------------------------------------------------------ */

  const sensorsSec = $('#sensors');
  const sensorsPin = $('.sensors-pin');
  const sensorTabs = $$('.sensor-tab');
  const sensorPanels = $$('.sensor-panel');
  let sensorIndex = 0;
  let clickLock = null;

  function setSensor(i, force) {
    i = clamp(i, 0, sensorPanels.length - 1);
    if (!force && i === sensorIndex) return;
    sensorIndex = i;
    sensorTabs.forEach((tab, idx) => {
      const on = idx === i;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    sensorPanels.forEach((panel, idx) => panel.classList.toggle('is-active', idx === i));
    if (sensorsPin) sensorsPin.dataset.active = String(i);
  }

  function updateSensors(y) {
    if (!sensorsSec) return;

    if (compact) {
      if (clickLock && Date.now() - clickLock.start > 1200) clickLock = null;
      setSensor(clickLock ? clickLock.index : sensorIndex);
      return;
    }

    const total = sensorsSec.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    const p = clamp((y - sensorsSec.offsetTop) / total, 0, 1);
    let active = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;

    if (clickLock) {
      if (Math.abs(y - clickLock.target) < 3 || Date.now() - clickLock.start > 1600) {
        clickLock = null;
      } else {
        active = clickLock.index;
      }
    }
    setSensor(active);
  }

  sensorTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      if (compact || !sensorsSec) {
        setSensor(i);
        return;
      }
      const total = sensorsSec.offsetHeight - window.innerHeight;
      const stop = [0.17, 0.5, 0.84][i];
      const target = Math.round(sensorsSec.offsetTop + Math.max(0, total) * stop);
      clickLock = { index: i, target, start: Date.now() };
      setSensor(i, true);
      window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  ['wheel', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, () => { clickLock = null; }, { passive: true });
  });

  /* ------------------------------------------------------------------------
     Pipeline fill + roadmap rail
     ------------------------------------------------------------------------ */

  const flow = $('#flow');
  const flowSteps = $$('.flow-step');
  const roadmapList = $('#roadmapList');
  const roadmapRail = roadmapList ? $('.roadmap-rail', roadmapList) : null;
  const phases = roadmapList ? $$('.phase', roadmapList) : [];

  function updateFlow() {
    if (!flow) return;
    const vh = window.innerHeight;
    const r = flow.getBoundingClientRect();
    const startLine = vh * 0.8;
    const endLine = vh * 0.55;
    const p = clamp((startLine - r.top) / Math.max(1, r.height + startLine - endLine), 0, 1);
    flow.style.setProperty('--fp', (p * 100).toFixed(2) + '%');
    const lastIdx = Math.max(1, flowSteps.length - 1);
    flowSteps.forEach((step, i) => {
      step.classList.toggle('is-lit', p >= i / lastIdx - 0.012);
    });
  }

  const flowTrack = flow ? $('.flow-track', flow) : null;

  /* Span the connector exactly from the first node centre to the last one.
     Uses layout offsets (not rects) so reveal transforms never skew it. */
  function layoutFlow() {
    if (!flow || !flowTrack || flowSteps.length < 2) return;
    const firstStep = flowSteps[0];
    const lastStep = flowSteps[flowSteps.length - 1];
    const firstNode = $('.step-node', firstStep);
    const lastNode = $('.step-node', lastStep);
    if (!firstNode || !lastNode) return;

    const hx = firstNode.offsetWidth / 2;
    const hy = firstNode.offsetHeight / 2;
    const x1 = firstStep.offsetLeft + firstNode.offsetLeft + hx;
    const y1 = firstStep.offsetTop + firstNode.offsetTop + hy;
    const x2 = lastStep.offsetLeft + lastNode.offsetLeft + lastNode.offsetWidth / 2;
    const y2 = lastStep.offsetTop + lastNode.offsetTop + lastNode.offsetHeight / 2;

    flowTrack.style.right = 'auto';
    flowTrack.style.bottom = 'auto';
    if (compact) {
      flowTrack.style.left = (x1 - 1).toFixed(1) + 'px';
      flowTrack.style.top = y1.toFixed(1) + 'px';
      flowTrack.style.width = '2px';
      flowTrack.style.height = Math.max(0, y2 - y1).toFixed(1) + 'px';
    } else {
      flowTrack.style.left = x1.toFixed(1) + 'px';
      flowTrack.style.top = (y1 - 1).toFixed(1) + 'px';
      flowTrack.style.width = Math.max(0, x2 - x1).toFixed(1) + 'px';
      flowTrack.style.height = '2px';
    }
  }

  function layoutRail() {
    if (!roadmapList || !roadmapRail || !phases.length) return;
    const listTop = roadmapList.getBoundingClientRect().top;
    const centerOf = (phase) => {
      const marker = $('.phase-marker', phase);
      if (!marker) return 0;
      const r = marker.getBoundingClientRect();
      return r.top + r.height / 2 - listTop;
    };
    const top = centerOf(phases[0]);
    const bottom = centerOf(phases[phases.length - 1]);
    roadmapRail.style.top = top.toFixed(1) + 'px';
    roadmapRail.style.bottom = 'auto';
    roadmapRail.style.height = Math.max(0, bottom - top).toFixed(1) + 'px';
  }

  function updateRoadmap() {
    if (!roadmapList || !roadmapRail) return;
    const vh = window.innerHeight;
    const r = roadmapList.getBoundingClientRect();
    const p = clamp((vh * 0.68 - r.top) / Math.max(1, r.height - vh * 0.08), 0, 1);
    roadmapRail.style.setProperty('--rp', (p * 100).toFixed(2) + '%');

    const railRect = roadmapRail.getBoundingClientRect();
    phases.forEach((phase) => {
      const marker = $('.phase-marker', phase);
      if (!marker) return;
      const mr = marker.getBoundingClientRect();
      const threshold = railRect.height > 0 ? (mr.top + mr.height / 2 - railRect.top) / railRect.height : 0;
      phase.classList.toggle('is-lit', p >= threshold - 0.01);
    });
  }

  /* ------------------------------------------------------------------------
     Master scroll handler
     ------------------------------------------------------------------------ */

  function onScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight;

    /* progress rail */
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const sp = clamp(y / maxScroll, 0, 1);
    if (rail) rail.style.setProperty('--sp', sp.toFixed(4));
    if (railNum) railNum.textContent = String(Math.round(sp * 100)).padStart(2, '0');

    /* header state, theme and active link */
    if (header) header.classList.toggle('is-scrolled', y > 24);

    let current = sections[0] || null;
    const probe = Math.min(46, vh * 0.1);
    for (let i = 0; i < sections.length; i++) {
      const r = sections[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) {
        current = sections[i];
        break;
      }
    }
    if (current && header) {
      header.dataset.theme = current.dataset.nav === 'light' ? 'light' : 'dark';
    }
    const activeId = current ? current.id : '';
    navLinks.forEach((a) => {
      a.classList.toggle('is-current', a.dataset.navLink === activeId);
    });

    /* hero parallax */
    if (hero && !reduceMotion) {
      const hp = clamp(y / Math.max(1, hero.offsetHeight * 0.95), 0, 1);
      hero.style.setProperty('--hp', hp.toFixed(4));
    }

    /* dune drift */
    if (!reduceMotion) {
      dunes.forEach((dune, i) => {
        const r = dune.getBoundingClientRect();
        if (r.bottom < -160 || r.top > vh + 160) return;
        const off = (r.top + r.height / 2 - vh / 2) / Math.max(1, vh);
        dune.style.setProperty('--dshift', (off * (i % 2 ? 34 : -34)).toFixed(1));
      });
    }

    updateSensors(y);
    updateFlow();
    updateRoadmap();
  }

  let scrollQueued = false;
  function requestScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      onScroll();
    });
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });

  let resizeQueued = false;
  window.addEventListener('resize', () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      compact = window.matchMedia('(max-width: 960px)').matches;
      if (!compact) clickLock = null;
      if (window.innerWidth > 960 && document.body.classList.contains('menu-open')) setMenu(false);
      layoutFlow();
      layoutRail();
      onScroll();
    });
  }, { passive: true });

  /* ------------------------------------------------------------------------
     Live advisory simulator
     ------------------------------------------------------------------------ */

  const THRESH = { moistLow: 30, moistHigh: 60, tdsHigh: 800, tempK: 0.02 };

  const ICONS = {
    irrigate: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3.8c4.3 5.4 6.9 8.8 6.9 12.3a6.9 6.9 0 0 1-13.8 0c0-3.5 2.6-6.9 6.9-12.3Z"/><path d="M14 11.3v7.2M11 15.7l3 3 3-3"/></svg>',
    hold: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.6 3.8h8.8l5.8 5.8v8.8l-5.8 5.8H9.6l-5.8-5.8V9.6l5.8-5.8Z"/><path d="M14 8.8v6.4"/><circle cx="14" cy="19.3" r="1.15" fill="currentColor" stroke="none"/></svg>',
    monitor: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 14S6.4 7 14 7s11.4 7 11.4 7-3.8 7-11.4 7S2.6 14 2.6 14Z"/><circle cx="14" cy="14" r="3.4"/></svg>',
    rest: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="14" r="10.2"/><path d="M9.2 14.4l3.3 3.3 6.4-6.9"/></svg>'
  };

  const PRESETS = {
    balanced: { moist: 38, rawTds: 719, temp: 33 },
    dry: { moist: 22, rawTds: 700, temp: 36 },
    salty: { moist: 27, rawTds: 985, temp: 35 },
    rain: { moist: 72, rawTds: 410, temp: 24 }
  };

  const sim = { moist: 38, rawTds: 719, temp: 33, preset: 'balanced' };

  const el = {
    inMoist: $('#inMoist'), inTds: $('#inTds'), inTemp: $('#inTemp'),
    outMoist: $('#outMoist'), outTds: $('#outTds'), outTemp: $('#outTemp'),
    mMoist: $('#mMoist'), mTds: $('#mTds'), mTemp: $('#mTemp'),
    chipMoist: $('#chipMoist'), chipTds: $('#chipTds'), chipTemp: $('#chipTemp'),
    subTds: $('#subTds'),
    sparkMoist: $('#sparkMoist'), sparkTds: $('#sparkTds'), sparkTemp: $('#sparkTemp'),
    advisory: $('#advisory'), advBadge: $('#advBadge'), advIcon: $('#advIcon'),
    advTitle: $('#advTitle'), advText: $('#advText'), advPump: $('#advPump'),
    pumpState: $('#pumpState'), advReasons: $('#advReasons'),
    thMoistVal: $('#thMoistVal'), thTdsVal: $('#thTdsVal'),
    thMoistBar: $('#thMoistBar'), thTdsBar: $('#thTdsBar'),
    moistChart: $('#moistChart'), moistArea: $('#moistArea'), moistLine: $('#moistLine'),
    moistDot: $('#moistDot'), moistHalo: $('#moistHalo'), chartCard: $('.chart-card'),
    metricMoist: $('.metric--moist'), metricTds: $('.metric--tds'), metricTemp: $('.metric--temp'),
    presets: $$('.preset'),
    bindMoist: $$('[data-bind="moist"]'), bindTds: $$('[data-bind="tds"]'), bindTemp: $$('[data-bind="temp"]')
  };

  const hasDash = !!(el.inMoist && el.moistLine && el.advisory);

  function shiftReason(temp) {
    const pct = Math.round((temp - 25) * THRESH.tempK * 100);
    if (pct > 0) {
      return `At <strong>${temp.toFixed(1)} °C</strong> the probe reads about <strong>${pct}% high</strong>; temperature compensation already removed that shift.`;
    }
    if (pct < 0) {
      return `At <strong>${temp.toFixed(1)} °C</strong> the probe reads about <strong>${Math.abs(pct)}% low</strong>; temperature compensation already corrected it.`;
    }
    return 'At <strong>25.0 °C</strong> the probe sits at its reference, so no correction is needed.';
  }

  function describe(state, d) {
    if (state === 'irrigate') {
      return {
        badge: 'Act now',
        title: 'Irrigate now',
        text: 'The root zone is below the working band and the water is safe to apply. Run a measured irrigation cycle, then watch moisture recover.',
        pump: 'On · pumping',
        pumpMode: 'on',
        reasons: [
          `Soil moisture <strong>${d.moist}%</strong> is below the 30% trigger.`,
          `Compensated TDS <strong>${d.tds25} ppm</strong> is under the 800 ppm hold line.`,
          shiftReason(d.temp)
        ]
      };
    }

    if (state === 'hold') {
      const over = d.tds25 - THRESH.tdsHigh;
      return {
        badge: 'Salinity risk',
        title: 'Hold irrigation',
        text: 'The water is too salty to put on the roots right now. Pause the pump and blend or switch to a lower-salinity source before watering.',
        pump: 'Off · blocked by salinity',
        pumpMode: 'hold',
        reasons: [
          `Compensated TDS <strong>${d.tds25} ppm</strong> is ${over} ppm above the 800 ppm hold line.`,
          d.moist < THRESH.moistLow
            ? `Soil is dry at <strong>${d.moist}%</strong>, but watering now would add salt stress.`
            : `Soil moisture is <strong>${d.moist}%</strong>; wait for a safer water source before irrigating.`,
          shiftReason(d.temp)
        ]
      };
    }

    if (state === 'rest') {
      return {
        badge: 'Pause',
        title: 'No water needed',
        text: 'The root zone is well supplied. Skip irrigation and let the soil drain and breathe; resume watching as moisture falls back toward 60%.',
        pump: 'Off · not needed',
        pumpMode: 'off',
        reasons: [
          `Soil moisture <strong>${d.moist}%</strong> is above the 60% upper mark.`,
          `Compensated TDS <strong>${d.tds25} ppm</strong> is below the 800 ppm hold line.`,
          shiftReason(d.temp)
        ]
      };
    }

    return {
      badge: 'In range',
      title: 'Keep watching',
      text: 'Moisture is in the working band and the water is safe. Recheck in two hours; the next dry-down decides the next irrigation.',
      pump: 'Off · standing by',
      pumpMode: 'off',
      reasons: [
        `Soil moisture <strong>${d.moist}%</strong> is inside the 30–60% working band.`,
        `Compensated TDS <strong>${d.tds25} ppm</strong> is below the 800 ppm hold line.`,
        shiftReason(d.temp)
      ]
    };
  }

  function evaluate() {
    const moist = clamp(Math.round(sim.moist), 10, 80);
    const rawTds = clamp(Math.round(sim.rawTds), 100, 1000);
    const temp = clamp(sim.temp, 15, 45);
    const tds25raw = rawTds / (1 + THRESH.tempK * (temp - 25));
    const tds25 = Math.round(tds25raw);

    let state;
    if (tds25 > THRESH.tdsHigh) state = 'hold';
    else if (moist < THRESH.moistLow) state = 'irrigate';
    else if (moist <= THRESH.moistHigh) state = 'monitor';
    else state = 'rest';

    return { moist, rawTds, temp, tds25raw, tds25, state };
  }

  /* --- SVG curve helpers --- */

  function smoothD(pts) {
    if (pts.length < 2) return '';
    let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    return d;
  }

  const CHART = { x0: 44, x1: 626, yTop: 18, yBottom: 158, vMin: 10, vMax: 80, base: 174 };
  const yFor = (v) => {
    const value = clamp(v, CHART.vMin + 0.6, CHART.vMax - 0.6);
    return CHART.yBottom - ((value - CHART.vMin) / (CHART.vMax - CHART.vMin)) * (CHART.yBottom - CHART.yTop);
  };

  const NOISE_HIST = [0.2, -0.35, 0.15, -0.2, 0.3, -0.15, 0.1, -0.25, 0.2, -0.1, 0.05, 0];
  const HISTORY_META = {
    irrigate: { offset: 15, amp: 2.2 },
    monitor: { offset: 9, amp: 2.0 },
    hold: { offset: 8, amp: 1.8 },
    rest: { offset: -13, amp: 2.8 }
  };

  function moistSeries(current, state) {
    const n = NOISE_HIST.length;
    const meta = HISTORY_META[state] || HISTORY_META.monitor;
    const start = clamp(current + meta.offset, 12, 78);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const eased = t * t * (3 - 2 * t);
      const trend = start + (current - start) * (0.45 * t + 0.55 * eased);
      const value = i === n - 1 ? current : clamp(trend + NOISE_HIST[i] * meta.amp, 10, 80);
      pts.push([CHART.x0 + (CHART.x1 - CHART.x0) * t, yFor(value)]);
    }
    return pts;
  }

  const SPARK = { w: 240, h: 48, x0: 4, x1: 234, y0: 39, y1: 7 };
  const SPARK_NOISE = [0.15, -0.3, 0.1, -0.2, 0.3, 0.05, -0.25, 0.2, -0.15, 0.1, 0.3, -0.2, 0.05, -0.3, 0.2, -0.1, 0.15, 0];

  function renderSpark(svg, value, min, max, color, drift, amp) {
    if (!svg) return;
    const n = SPARK_NOISE.length;
    const span = max - min;
    const start = clamp(value + drift, min, max);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const eased = t * t * (3 - 2 * t);
      const base = start + (value - start) * (0.35 * t + 0.65 * eased);
      const v = i === n - 1 ? value : clamp(base + SPARK_NOISE[i] * amp, min, max);
      const x = SPARK.x0 + (SPARK.x1 - SPARK.x0) * t;
      const y = SPARK.y0 - ((v - min) / span) * (SPARK.y0 - SPARK.y1);
      pts.push([x, y]);
    }
    const line = smoothD(pts);
    const first = pts[0];
    const last = pts[n - 1];
    const area = `${line} L${last[0].toFixed(2)} ${SPARK.h - 3} L${first[0].toFixed(2)} ${SPARK.h - 3} Z`;
    svg.innerHTML =
      `<path d="${area}" fill="${color}" fill-opacity="0.11"></path>` +
      `<path d="${line}" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path>` +
      `<circle cx="${last[0].toFixed(2)}" cy="${last[1].toFixed(2)}" r="2.7" fill="${color}"></circle>`;
  }

  function setChip(node, text, hot) {
    if (!node) return;
    if (node.textContent !== text) node.textContent = text;
    node.classList.toggle('is-hot', !!hot);
  }

  let lastIconState = '';
  let lastAdvKey = '';

  function render() {
    if (!hasDash) return;

    const d = evaluate();
    const content = describe(d.state, d);
    const tempTxt = d.temp.toFixed(1);

    /* slider fills + outputs */
    el.inMoist.style.setProperty('--p', (((d.moist - 10) / 70) * 100).toFixed(1) + '%');
    el.inTds.style.setProperty('--p', (((d.rawTds - 100) / 900) * 100).toFixed(1) + '%');
    el.inTemp.style.setProperty('--p', (((d.temp - 15) / 30) * 100).toFixed(1) + '%');
    el.outMoist.textContent = `${d.moist}%`;
    el.outTds.textContent = `${d.rawTds} ppm`;
    el.outTemp.textContent = `${tempTxt} °C`;

    /* metric cards */
    el.mMoist.textContent = String(d.moist);
    el.mTds.textContent = String(d.tds25);
    el.mTemp.textContent = tempTxt;
    el.subTds.textContent = `at 25 °C · from ${d.rawTds} ppm raw`;

    setChip(el.chipMoist, d.moist < THRESH.moistLow ? 'below 30%' : d.moist > THRESH.moistHigh ? 'above 60%' : 'in range', d.moist < THRESH.moistLow);
    setChip(el.chipTds, d.tds25 > THRESH.tdsHigh ? 'above 800' : d.tds25 >= 700 ? 'near limit' : 'under 800', d.tds25 > THRESH.tdsHigh);
    setChip(el.chipTemp, d.temp > 40 ? 'hot' : d.temp < 20 ? 'cool' : 'normal', d.temp > 40);

    if (el.metricMoist) el.metricMoist.classList.toggle('is-alert', d.moist < THRESH.moistLow);
    if (el.metricTds) el.metricTds.classList.toggle('is-alert', d.tds25 > THRESH.tdsHigh);
    if (el.metricTemp) el.metricTemp.classList.toggle('is-alert', d.temp > 40);

    /* sparklines */
    const drift = { irrigate: 9, hold: 5, rest: -11, monitor: 5 }[d.state] || 5;
    renderSpark(el.sparkMoist, d.moist, 10, 80, '#7cf5d2', drift, 2.6);
    renderSpark(el.sparkTds, d.tds25, 100, 1000, '#f0be74', 45, 24);
    renderSpark(el.sparkTemp, d.temp, 15, 45, '#ff9d7e', -0.9, 0.6);

    /* main chart */
    const pts = moistSeries(d.moist, d.state);
    const line = smoothD(pts);
    const first = pts[0];
    const last = pts[pts.length - 1];
    el.moistLine.setAttribute('d', line);
    el.moistArea.setAttribute('d', `${line} L${last[0].toFixed(2)} ${CHART.base} L${first[0].toFixed(2)} ${CHART.base} Z`);
    el.moistDot.setAttribute('cy', last[1].toFixed(2));
    el.moistHalo.setAttribute('cy', last[1].toFixed(2));
    if (el.chartCard) el.chartCard.classList.toggle('is-low', d.moist < THRESH.moistLow);
    el.moistChart.setAttribute('aria-label', `Soil moisture over the last 12 hours, trending to ${d.moist}% now, against a 30% irrigation trigger.`);

    /* advisory */
    el.advisory.dataset.state = d.state;
    const advKey = d.state + '|' + content.badge + '|' + content.title;
    if (advKey !== lastAdvKey) {
      lastAdvKey = advKey;
      el.advBadge.textContent = content.badge;
      el.advTitle.textContent = content.title;
    }
    el.advText.textContent = content.text;
    if (lastIconState !== d.state) {
      el.advIcon.innerHTML = ICONS[d.state];
      lastIconState = d.state;
    }
    el.pumpState.textContent = content.pump;
    el.advPump.classList.toggle('is-on', content.pumpMode === 'on');
    el.advPump.classList.toggle('is-hold', content.pumpMode === 'hold');
    el.advReasons.innerHTML = content.reasons.map((r) => `<li>${r}</li>`).join('');

    /* thresholds */
    el.thMoistVal.textContent = `${d.moist}%`;
    el.thTdsVal.textContent = `${d.tds25} ppm`;
    el.thMoistBar.style.width = (((clamp(d.moist, 10, 80) - 10) / 70) * 100).toFixed(1) + '%';
    el.thMoistBar.classList.toggle('is-hot', d.moist < THRESH.moistLow);
    el.thTdsBar.style.width = (((clamp(d.tds25, 100, 1000) - 100) / 900) * 100).toFixed(1) + '%';
    el.thTdsBar.classList.toggle('is-hot', d.tds25 > THRESH.tdsHigh);

    /* mirror the demo in the hero lens and root-zone pins */
    el.bindMoist.forEach((n) => { n.textContent = String(d.moist); });
    el.bindTds.forEach((n) => { n.textContent = String(d.tds25); });
    el.bindTemp.forEach((n) => { n.textContent = tempTxt; });
  }

  function clearPreset() {
    if (!sim.preset) return;
    sim.preset = '';
    el.presets.forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-pressed', 'false');
    });
  }

  function applyPreset(name) {
    const p = PRESETS[name];
    if (!p) return;
    sim.moist = p.moist;
    sim.rawTds = p.rawTds;
    sim.temp = p.temp;
    sim.preset = name;
    el.inMoist.value = String(p.moist);
    el.inTds.value = String(p.rawTds);
    el.inTemp.value = String(p.temp);
    el.presets.forEach((b) => {
      const on = b.dataset.preset === name;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    render();
  }

  if (hasDash) {
    el.inMoist.addEventListener('input', () => { sim.moist = Number(el.inMoist.value); clearPreset(); render(); });
    el.inTds.addEventListener('input', () => { sim.rawTds = Number(el.inTds.value); clearPreset(); render(); });
    el.inTemp.addEventListener('input', () => { sim.temp = Number(el.inTemp.value); clearPreset(); render(); });
    el.presets.forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset)));
    applyPreset('balanced');
  }

  /* ------------------------------------------------------------------------
     Initial paint
     ------------------------------------------------------------------------ */

  setSensor(0, true);
  layoutFlow();
  layoutRail();
  onScroll();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      layoutFlow();
      layoutRail();
      onScroll();
    }).catch(() => {});
  }
  window.addEventListener('load', () => {
    layoutFlow();
    layoutRail();
    onScroll();
  });
})();
