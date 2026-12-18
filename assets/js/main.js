(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const clamp01 = (v) => clamp(v, 0, 1);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------ data
  // Simulation clips (deployed policy, C5 punch library). Times are simulated seconds.
  const SIM_SOURCES = { h2: 'DuoBox, retargeted', duobox: 'DuoBox', accad: 'ACCAD' };
  const SIM_FAMILIES = [['jab', 'Jab'], ['cross', 'Cross'], ['left_hook', 'Left hook'], ['right_hook', 'Right hook']];
  const CLIPS = /*CLIPS*/[
    {"id": "jab_nominal", "family": "jab", "familyLabel": "Jab", "source": "h2", "ttc": 0.43, "ret": 1.33, "arr": 1.33, "dur": 2.33, "clr": 5.2, "lag": 0.0, "head": 20.8, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "jab_004_01107", "family": "jab", "familyLabel": "Jab", "source": "h2", "ttc": 0.37, "ret": 1.645, "arr": 1.645, "dur": 2.64, "clr": 4.3, "lag": 0.0, "head": 48.3, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "duobox_jab_nominal", "family": "jab", "familyLabel": "Jab", "source": "duobox", "ttc": 0.4, "ret": 1.37, "arr": 1.37, "dur": 2.37, "clr": 4.8, "lag": 0.0, "head": 47.8, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "accad_e1_jab_left", "family": "jab", "familyLabel": "Jab", "source": "accad", "ttc": 0.4, "ret": 1.92, "arr": 1.92, "dur": 2.92, "clr": 3.5, "lag": 0.0, "head": 21.6, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "cross_nominal", "family": "cross", "familyLabel": "Cross", "source": "h2", "ttc": 0.37, "ret": 1.305, "arr": 1.305, "dur": 1.6, "clr": 4.4, "lag": 0.0, "head": 30.6, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "cross_012_01441", "family": "cross", "familyLabel": "Cross", "source": "h2", "ttc": 0.37, "ret": 1.53, "arr": 1.53, "dur": 2.53, "clr": 3.6, "lag": 0.0, "head": 19.3, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "duobox_cross_nominal", "family": "cross", "familyLabel": "Cross", "source": "duobox", "ttc": 0.37, "ret": 1.335, "arr": 1.335, "dur": 2.33, "clr": 5.8, "lag": 0.0, "head": 38.2, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "duobox_cross_012_01441", "family": "cross", "familyLabel": "Cross", "source": "duobox", "ttc": 0.37, "ret": 1.22, "arr": 1.22, "dur": 2.22, "clr": 3.6, "lag": 0.0, "head": 36.4, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "accad_e4_cross_right", "family": "cross", "familyLabel": "Cross", "source": "accad", "ttc": 0.37, "ret": 1.94, "arr": 1.94, "dur": 2.94, "clr": 3.6, "lag": 0.0, "head": 45.0, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "left_hook_nominal", "family": "left_hook", "familyLabel": "Left hook", "source": "h2", "ttc": 0.37, "ret": 1.635, "arr": 1.635, "dur": 2.63, "clr": 2.6, "lag": 0.0, "head": 18.0, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "left_hook_013_03243", "family": "left_hook", "familyLabel": "Left hook", "source": "h2", "ttc": 0.37, "ret": 1.52, "arr": 1.52, "dur": 2.52, "clr": 5.9, "lag": 0.0, "head": 21.5, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "duobox_left_hook_nominal", "family": "left_hook", "familyLabel": "Left hook", "source": "duobox", "ttc": 0.37, "ret": 1.32, "arr": 1.32, "dur": 2.32, "clr": 3.8, "lag": 0.0, "head": 18.5, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "duobox_left_hook_013_03243", "family": "left_hook", "familyLabel": "Left hook", "source": "duobox", "ttc": 0.37, "ret": 1.215, "arr": 1.215, "dur": 2.21, "clr": 4.5, "lag": 0.0, "head": 17.4, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "accad_e5_hook_left", "family": "left_hook", "familyLabel": "Left hook", "source": "accad", "ttc": 0.37, "ret": 2.13, "arr": 2.13, "dur": 3.13, "clr": 5.1, "lag": 0.0, "head": 16.7, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "right_hook_nominal", "family": "right_hook", "familyLabel": "Right hook", "source": "h2", "ttc": 0.37, "ret": 1.67, "arr": 1.67, "dur": 2.67, "clr": 5.0, "lag": 0.0, "head": 22.3, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "right_hook_014_02074", "family": "right_hook", "familyLabel": "Right hook", "source": "h2", "ttc": 0.37, "ret": 1.52, "arr": 1.52, "dur": 2.52, "clr": 5.9, "lag": 0.0, "head": 19.5, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "duobox_right_hook_nominal", "family": "right_hook", "familyLabel": "Right hook", "source": "duobox", "ttc": 0.37, "ret": 1.325, "arr": 1.325, "dur": 2.32, "clr": 2.9, "lag": 0.0, "head": 17.9, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "duobox_right_hook_014_02074", "family": "right_hook", "familyLabel": "Right hook", "source": "duobox", "ttc": 0.37, "ret": 1.285, "arr": 1.285, "dur": 2.28, "clr": 3.1, "lag": 0.0, "head": 15.1, "inset": {"left": 76.64, "top": 74.03}},
    {"id": "accad_e6_hook_right", "family": "right_hook", "familyLabel": "Right hook", "source": "accad", "ttc": 0.4, "ret": 1.865, "arr": 1.865, "dur": 2.86, "clr": 5.2, "lag": 0.0, "head": 19.9, "inset": {"left": 76.64, "top": 74.03}},
  ]/*END*/;

  // Nine-punch cut: boundaries (video seconds) splitting it into one segment per punch,
  // and the estimated time to contact of each punch.
  const NP_BOUNDS = [0, 3.83, 7.33, 11.87, 16.87, 21.10, 24.60, 27.93, 31.07, 34.30];
  const NP_TTC = [0.63, 0.53, 0.47, 0.50, 0.50, 0.53, 0.43, 0.47, 0.47];

  // Hardware time to contact (24 measured punches) and the training range.
  const HW_TTC = [[0.37, 3], [0.40, 1], [0.43, 4], [0.47, 5], [0.50, 3], [0.53, 3], [0.63, 2], [0.70, 1], [0.80, 1], [0.97, 1]];
  const TRAIN_RANGE = [0.49, 1.00];


  // ------------------------------------------------------------------ nav
  const nav = $('#topnav');
  const hero = $('#top');
  if (nav && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => nav.classList.toggle('is-on', !e.isIntersecting), { rootMargin: '-60px 0px 0px 0px' }).observe(hero);
    const links = $$('.topnav-links a');
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.remove('is-active'));
          const a = byId.get(e.target.id);
          if (a) a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
  $$('a[aria-disabled="true"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  // ------------------------------------------------------------------ hero video
  const heroVideo = $('#heroVideo');
  if (heroVideo) {
    const portrait = window.matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)').matches;
    const big = Math.max(window.innerWidth, window.innerHeight) * (window.devicePixelRatio || 1) > 1700;
    const src = portrait ? heroVideo.dataset.srcPortrait : (big ? heroVideo.dataset.srcLg : heroVideo.dataset.srcMd);
    if (portrait) heroVideo.poster = heroVideo.dataset.posterPortrait;
    if (src && !heroVideo.currentSrc.endsWith(src)) {
      heroVideo.innerHTML = '';
      heroVideo.src = src;
    }
    if (reduceMotion) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }
    else heroVideo.play().catch(() => {});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (reduceMotion) return;
        if (e.isIntersecting) heroVideo.play().catch(() => {}); else heroVideo.pause();
      }).observe(heroVideo);
    }
  }

  // ------------------------------------------------------------------ lazy autoplay clips
  const lazy = $$('video.lazy-autoplay');
  if (lazy.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ target: v, isIntersecting }) => {
        if (isIntersecting) {
          if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.preload = 'auto'; }
          if (!reduceMotion) v.play().catch(() => {});
        } else v.pause();
      });
    }, { rootMargin: '200px 0px' });
    lazy.forEach((v) => {
      if (reduceMotion) v.controls = true;
      io.observe(v);
    });
  }

  // ------------------------------------------------------------------ nine punches: scroll scrub
  (function ninePunches() {
    const track = $('#npTrack');
    const video = $('#npVideo');
    if (!track || !video) return;
    const sticky = $('.np-sticky', track);
    const dots = $('#npDots');
    const num = $('#npNum');
    const ttc = $('#npTtc');
    const bar = $('#npBar');
    const N = NP_TTC.length;
    if (reduceMotion) {
      track.hidden = true;
      $('.np-hint').hidden = true;
      return;
    }
    for (let i = 0; i < N; i++) {
      const li = document.createElement('li');
      li.title = `Punch ${i + 1}`;
      dots.appendChild(li);
    }
    const dotEls = [...dots.children];
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      video.src = video.dataset.src;
      video.preload = 'auto';
      video.load();
      const p = video.play();
      if (p) p.then(() => { video.pause(); seekTo(target); }).catch(() => {});
    };
    new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: '900px 0px' }).observe(track);

    let target = 0, shown = 0, raf = 0, last = -1;
    const timeAt = (p) => {
      const x = clamp(p, 0, 0.99999) * N;
      const k = Math.floor(x);
      return NP_BOUNDS[k] + (x - k) * (NP_BOUNDS[k + 1] - NP_BOUNDS[k]);
    };
    const progress = () => {
      const r = track.getBoundingClientRect();
      const total = track.offsetHeight - sticky.offsetHeight;
      return total > 0 ? clamp01(-r.top / total) : 0;
    };
    const seekTo = (t) => {
      if (!loaded || video.readyState < 1 || video.seeking) return;
      const d = video.duration || NP_BOUNDS[N];
      const tt = clamp(t, 0, d - 0.04);
      if (Math.abs(video.currentTime - tt) > 0.015) video.currentTime = tt;
    };
    const hud = (p, t) => {
      let k = 0;
      while (k < N - 1 && t >= NP_BOUNDS[k + 1]) k++;
      if (k !== last) {
        last = k;
        num.textContent = k + 1;
        ttc.textContent = `T ≈ ${NP_TTC[k].toFixed(2)} s`;
        dotEls.forEach((d, i) => { d.classList.toggle('on', i === k); d.classList.toggle('done', i < k); });
      }
      bar.style.width = `${(p * 100).toFixed(2)}%`;
    };
    const tick = () => {
      raf = 0;
      const d = target - shown;
      shown = Math.abs(d) < 0.01 ? target : shown + d * 0.22;
      seekTo(shown);
      if (shown !== target) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      const p = progress();
      target = timeAt(p);
      hud(p, target);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    video.addEventListener('seeked', () => { if (shown !== target && !raf) raf = requestAnimationFrame(tick); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  })();

  // ------------------------------------------------------------------ framework: scroll-driven figure
  (function framework() {
    const fw = $('#fw');
    const stage = $('#fwStage');
    const svg = stage && $('svg', stage);
    if (!fw || !svg) return;
    const W = 514.08, H = 151.4;
    const RECTS = { all: [0, 0, W, H], a: [0, 0, 178, 86], b: [176, 0, 338.08, 86], c: [0, 86, 238, 65.4], d: [238, 74, 276.08, 77.4] };
    const PANELS = ['a', 'b', 'c', 'd'];
    const items = $$('#fwSteps > li');
    const steps = items.map((li) => ({ focus: li.dataset.focus, show: li.dataset.show || 'abcd' }));
    const N = steps.length;
    const opacityFor = (s, p) => {
      if (s.focus === 'all') return s.show.includes(p) ? 1 : 0.06;
      if (s.focus === p) return 1;
      return s.show.includes(p) ? 0.22 : 0.05;
    };
    const frameOpacity = (s) => (s.focus === 'all' ? 1 : 0.15);

    // Static fallback: one cropped copy of the figure per step.
    const narrow = window.matchMedia('(max-width: 760px)').matches;
    if (reduceMotion || narrow) {
      items.forEach((li, i) => {
        const s = steps[i];
        const clone = svg.cloneNode(true);
        const suffix = `-s${i}`;
        $$('[id]', clone).forEach((el) => {
          const old = el.id;
          el.id = old + suffix;
          $$(`[clip-path="url(#${old})"]`, clone).forEach((u) => u.setAttribute('clip-path', `url(#${old + suffix})`));
        });
        clone.removeAttribute('id');
        const r = RECTS[s.focus];
        clone.setAttribute('viewBox', r.join(' '));
        PANELS.forEach((p) => { const g = clone.querySelector(`#fw-${p}${suffix}`); if (g) g.style.opacity = s.focus === 'all' ? 1 : (s.focus === p ? 1 : 0.15); });
        const box = document.createElement('div');
        box.className = 'fw-crop';
        box.appendChild(clone);
        li.insertBefore(box, li.firstChild);
      });
      return;
    }

    fw.classList.add('is-scrolly');
    const track = $('#fwTrack');
    const sticky = $('.fw-sticky', track);
    const capsBox = $('#fwCaptions');
    const rail = $('#fwRail');
    const groups = Object.fromEntries([...PANELS, 'frame'].map((p) => [p, svg.querySelector(`#fw-${p}`)]));
    const caps = items.map((li) => {
      const d = document.createElement('div');
      d.className = 'fw-cap';
      d.innerHTML = li.innerHTML;
      capsBox.appendChild(d);
      return d;
    });
    const dots = items.map((li, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      const t = $('h3', li);
      b.setAttribute('aria-label', `Step ${i + 1}: ${t ? t.textContent : ''}`);
      b.title = t ? t.textContent : '';
      b.addEventListener('click', () => goTo(i));
      const wrapLi = document.createElement('li');
      wrapLi.appendChild(b);
      rail.appendChild(wrapLi);
      return b;
    });

    const LEAD = 0.25, TAIL = 0.5, DWELL = 0.4;
    let stepLen = 500, trackTop = 0, aspect = 2.5;
    const layout = () => {
      stepLen = Math.max(360, Math.round(window.innerHeight * 0.62));
      track.style.height = `${Math.round(sticky.offsetHeight + stepLen * (N - 1 + LEAD + TAIL))}px`;
      trackTop = track.getBoundingClientRect().top + window.scrollY;
      capsBox.style.minHeight = '0px';
      const h = Math.max(...caps.map((c) => c.scrollHeight));
      capsBox.style.minHeight = `${h}px`;
      aspect = stage.clientWidth / Math.max(1, stage.clientHeight);
      render(fFromScroll());
    };
    const fFromScroll = () => clamp((window.scrollY - trackTop) / stepLen - LEAD, 0, N - 1);
    const goTo = (i) => window.scrollTo({ top: trackTop + (i + LEAD + 0.15) * stepLen, behavior: reduceMotion ? 'auto' : 'smooth' });
    const fit = (r) => {
      // pad the focus rectangle and widen it to the stage's aspect ratio
      const pad = 0.05 * Math.max(r[2], r[3] * aspect);
      let [x, y, w, h] = [r[0] - pad / 2, r[1] - pad / 2, r[2] + pad, r[3] + pad];
      if (w / h < aspect) { const nw = h * aspect; x -= (nw - w) / 2; w = nw; } else { const nh = w / aspect; y -= (nh - h) / 2; h = nh; }
      return [x, y, w, h];
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    let lastCap = -1;
    const render = (f) => {
      const k = Math.min(N - 1, Math.floor(f + 1e-6));
      const tau = k >= N - 1 ? 0 : clamp01((f - k - DWELL) / (1 - DWELL));
      const e = ease(tau);
      const a = fit(RECTS[steps[k].focus]);
      const b = fit(RECTS[steps[Math.min(N - 1, k + 1)].focus]);
      // interpolate the size geometrically for a natural zoom
      const w = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), e));
      const h = w / aspect;
      const cx = lerp(a[0] + a[2] / 2, b[0] + b[2] / 2, e);
      const cy = lerp(a[1] + a[3] / 2, b[1] + b[3] / 2, e);
      svg.setAttribute('viewBox', `${(cx - w / 2).toFixed(2)} ${(cy - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
      const s0 = steps[k], s1 = steps[Math.min(N - 1, k + 1)];
      PANELS.forEach((p) => { if (groups[p]) groups[p].style.opacity = lerp(opacityFor(s0, p), opacityFor(s1, p), e).toFixed(3); });
      if (groups.frame) groups.frame.style.opacity = lerp(frameOpacity(s0), frameOpacity(s1), e).toFixed(3);
      const c = tau > 0.35 ? Math.min(N - 1, k + 1) : k;
      if (c !== lastCap) {
        lastCap = c;
        caps.forEach((d, i) => { d.classList.toggle('on', i === c); d.setAttribute('aria-hidden', String(i !== c)); });
        dots.forEach((d, i) => { d.classList.toggle('on', i === c); d.classList.toggle('done', i < c); });
      }
    };
    svg.querySelectorAll('.fw-part').forEach((g) => { g.style.transition = 'none'; });
    let raf = 0, cur = 0, target = 0;
    const tick = () => {
      raf = 0;
      const d = target - cur;
      cur = Math.abs(d) < 0.001 ? target : cur + d * 0.18;
      render(cur);
      if (cur !== target) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('scroll', () => { target = fFromScroll(); if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
    window.addEventListener('load', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();
    cur = target = fFromScroll();
    render(cur);
  })();

  // ------------------------------------------------------------------ simulation viewer
  (function simViewer() {
    const root = $('#viewer');
    const video = $('#simVideo');
    if (!root || !video || !CLIPS.length) return;
    const groupsBox = $('#viewerGroups');
    const facts = $('#clipFacts');
    const insetLabel = $('#insetLabel');
    const badge = $('#speedBadge');
    const playBtn = $('#simPlay');
    const playIcon = $('#simPlayIcon');
    const marks = { launch: $('#tlLaunch'), contact: $('#tlContact'), ret: $('#tlReturn'), arrival: $('#tlArrival') };
    const fill = $('#tlFill');
    let rate = 1, current = null, inView = false, userPaused = reduceMotion;

    const chips = [];
    const famTabs = document.createElement('div');
    famTabs.className = 'fam-tabs';
    famTabs.setAttribute('role', 'group');
    famTabs.setAttribute('aria-label', 'Punch family');
    groupsBox.parentNode.insertBefore(famTabs, groupsBox);
    const famGroups = {};
    const showFamily = (fam) => {
      Object.entries(famGroups).forEach(([f, g]) => { g.hidden = f !== fam; });
      $$('button', famTabs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fam === fam)));
    };
    SIM_FAMILIES.forEach(([fam, title]) => {
      const list = CLIPS.filter((c) => c.family === fam);
      if (!list.length) return;
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.dataset.fam = fam;
      tab.innerHTML = `${title}<span>${list.length}</span>`;
      tab.addEventListener('click', () => {
        showFamily(fam);
        const firstChip = chips.find(([c]) => c.family === fam);
        if (firstChip) select(firstChip[0], firstChip[1], false);
      });
      famTabs.appendChild(tab);
      const g = document.createElement('div');
      g.className = 'vg';
      famGroups[fam] = g;
      g.innerHTML = `<p class="vg-title"><span>${title}</span><span>${list.length} motions</span></p>`;
      const box = document.createElement('div');
      box.className = 'vg-list';
      const counts = {};
      list.forEach((c) => {
        counts[c.source] = (counts[c.source] || 0) + 1;
        const n = list.filter((x) => x.source === c.source).length;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', 'false');
        b.innerHTML = `<span>${SIM_SOURCES[c.source]}${n > 1 ? ` ${counts[c.source]}` : ''}</span><small>T = ${c.ttc.toFixed(2)} s</small>`;
        b.addEventListener('click', () => select(c, b, true));
        box.appendChild(b);
        chips.push([c, b]);
      });
      g.appendChild(box);
      groupsBox.appendChild(g);
    });

    const pct = (t) => `${clamp01(t / current.dur) * 100}%`;
    const fact = (label, value, unit) => `<div><dt>${label}</dt><dd>${value}<span>${unit}</span></dd></div>`;
    const select = (c, btn, user) => {
      current = c;
      chips.forEach(([, b]) => b.setAttribute('aria-selected', String(b === btn)));
      video.poster = `assets/img/sim/${c.id}.jpg`;
      video.src = `assets/video/sim/${c.id}.mp4`;
      video.defaultPlaybackRate = rate / 0.5;
      video.playbackRate = rate / 0.5;
      video.setAttribute('aria-label', `Simulated G1 evading a ${c.familyLabel.toLowerCase()} with time to contact ${c.ttc.toFixed(2)} s`);
      marks.launch.style.left = pct(0);
      marks.contact.style.left = pct(c.ttc);
      marks.ret.style.left = pct(c.ret);
      marks.arrival.style.left = pct(c.arr);
      const together = Math.abs(c.arr - c.ret) < 0.06;
      marks.ret.hidden = together;
      $('i', marks.arrival).textContent = together ? 'Glove withdrawn · back in stance' : 'Safe arrival';
      marks.arrival.classList.toggle('tl-end', c.arr / c.dur > 0.7);
      showFamily(c.family);
      Object.assign(insetLabel.style, { left: `${c.inset.left}%`, top: `${c.inset.top}%` });
      facts.innerHTML =
        fact('Time to contact', c.ttc.toFixed(2), 's') +
        fact('Closest glove to head', c.clr.toFixed(1), 'cm') +
        fact('Head moved up to', Math.round(c.head), 'cm') +
        fact('Back in stance', c.lag < 1 ? '0' : Math.round(c.lag), 'ms after withdrawal');
      if (inView && !userPaused) video.play().catch(() => {});
      if (user && window.innerWidth <= 960) root.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    };
    const setPlayIcon = () => playIcon.setAttribute('d', video.paused ? 'M4 2.5v11L13.5 8z' : 'M4 3h3v10H4zM9 3h3v10H9z');
    video.addEventListener('play', setPlayIcon);
    video.addEventListener('pause', setPlayIcon);
    playBtn.addEventListener('click', () => {
      if (video.paused) { userPaused = false; video.play().catch(() => {}); } else { userPaused = true; video.pause(); }
      playBtn.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
    });
    $$('.seg button', root).forEach((b) => b.addEventListener('click', () => {
      rate = parseFloat(b.dataset.rate);
      $$('.seg button', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      video.defaultPlaybackRate = rate / 0.5;
      video.playbackRate = rate / 0.5;
      badge.textContent = `${b.textContent}`;
    }));
    const loop = () => {
      if (current && video.duration) fill.style.width = pct((video.currentTime / video.duration) * current.dur);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView && !userPaused) video.play().catch(() => {}); else video.pause();
    }, { threshold: 0.25 }).observe(video);
    const first = chips.find(([c]) => c.id === 'accad_e4_cross_right') || chips[0];
    select(first[0], first[1], false);
    setPlayIcon();
  })();

  // ------------------------------------------------------------------ hardware TTC chart
  (function ttcChart() {
    const host = $('#ttcChart');
    if (!host) return;
    const table = $('#ttcTable');
    HW_TTC.forEach(([t, n]) => { const tr = document.createElement('tr'); tr.innerHTML = `<td>${t.toFixed(2)}</td><td>${n}</td>`; table.appendChild(tr); });
    const W = 560, H = 250, m = { l: 30, r: 10, t: 30, b: 34 };
    const x0 = 0.33, x1 = 1.03, yMax = 6;
    const x = (v) => m.l + ((v - x0) / (x1 - x0)) * (W - m.l - m.r);
    const y = (v) => H - m.b - (v / yMax) * (H - m.t - m.b);
    const ns = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, parent, text) => {
      const e = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
      if (text != null) e.textContent = text;
      parent.appendChild(e);
      return e;
    };
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, host);
    const band = el('g', { class: 'band' }, svg);
    el('rect', { x: x(TRAIN_RANGE[0]), y: m.t - 8, width: x(TRAIN_RANGE[1]) - x(TRAIN_RANGE[0]), height: H - m.b - m.t + 8 }, band);
    el('line', { x1: x(TRAIN_RANGE[0]), x2: x(TRAIN_RANGE[0]), y1: m.t - 8, y2: H - m.b }, band);
    el('text', { x: x(TRAIN_RANGE[1]) - 8, y: m.t + 2, 'text-anchor': 'end' }, band, 'Training range (0.49–1.00 s)');
    const grid = el('g', { class: 'grid' }, svg);
    const axis = el('g', { class: 'axis' }, svg);
    for (let v = 0; v <= yMax; v += 2) {
      if (v > 0 && v < yMax) el('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, grid);
      el('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, axis, v);
    }
    el('line', { class: 'base', x1: m.l, x2: W - m.r, y1: y(0), y2: y(0) }, svg);
    [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach((v) => el('text', { x: x(v), y: H - m.b + 18, 'text-anchor': 'middle' }, axis, v.toFixed(1)));
    el('text', { x: W - m.r, y: H - 2, 'text-anchor': 'end' }, axis, 'Time to contact (s)');
    el('text', { x: m.l - 26, y: m.t - 14, 'text-anchor': 'start' }, axis, 'Punches');
    const bw = 16;
    const tip = document.createElement('div');
    tip.className = 'tip';
    host.appendChild(tip);
    HW_TTC.forEach(([t, n]) => {
      const fast = t < TRAIN_RANGE[0];
      const top = y(n), base = y(0), r = 4;
      const left = x(t) - bw / 2;
      el('path', { class: `bar${fast ? ' fast' : ''}`, d: `M${left},${base}V${top + r}q0,-${r} ${r},-${r}h${bw - 2 * r}q${r},0 ${r},${r}V${base}z` }, svg);
      const hit = el('rect', { class: 'hit', x: left - 6, y: m.t, width: bw + 12, height: base - m.t }, svg);
      const show = () => {
        const bb = host.getBoundingClientRect();
        const sx = bb.width / W;
        tip.innerHTML = `<b>${t.toFixed(2)} s</b> · ${n} punch${n > 1 ? 'es' : ''}${fast ? '<br>faster than any training punch' : ''}`;
        tip.style.left = `${x(t) * sx}px`;
        tip.style.top = `${top * sx}px`;
        tip.classList.add('on');
      };
      hit.addEventListener('mouseenter', show);
      hit.addEventListener('mouseleave', () => tip.classList.remove('on'));
      hit.addEventListener('touchstart', show, { passive: true });
    });
    const ann = el('text', { class: 'ann', 'text-anchor': 'end' }, svg);
    el('tspan', { x: x(TRAIN_RANGE[0]) - 7, y: m.t + 2 }, ann, '13 of 24 faster');
    el('tspan', { x: x(TRAIN_RANGE[0]) - 7, y: m.t + 16 }, ann, 'than training');
  })();

  // ------------------------------------------------------------------ BibTeX copy
  const copy = $('#copyBib');
  if (copy) {
    copy.addEventListener('click', () => {
      const text = $('#bibText').innerText;
      const done = () => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done).catch(() => {});
    });
  }
})();
