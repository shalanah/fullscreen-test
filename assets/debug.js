// Debug overlay: decorates .stage with edge markers and shows live viewport measurements.
(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const params = new URLSearchParams(location.search);
  const home = new URL('../', document.currentScript.src).href;
  if (params.has('scroll')) root.classList.add('allow-scroll');

  const make = (tag, cls, parent = body) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const num = (n) => String(Math.round(n * 100) / 100);
  const wh = (w, h) => `${num(w)} × ${num(h)}`;

  // Visual markers on the element under test
  const stage = document.querySelector('.stage');
  let sizeLabel = null;
  if (stage) {
    make('div', 'safe', stage);
    make('div', 'edge edge-top', stage).textContent = 'TOP';
    make('div', 'edge edge-bottom', stage).textContent = 'BOTTOM';
    for (const c of ['tl', 'tr', 'bl', 'br']) make('i', `corner ${c}`, stage);
    sizeLabel = make('div', 'size', stage);
  }

  // Probes: what each unit resolves to right now. 100% is of a fixed element (the ICB).
  const probes = ['100vh', '100svh', '100lvh', '100dvh', '100%'].map((unit) => {
    const el = make('div', 'probe');
    el.style.height = unit;
    return { unit, el, supported: unit === '100%' || CSS.supports('height', unit) };
  });
  const safeProbe = make('div', 'probe probe-safe');

  // Panel
  const toggle = make('button', 'dbg-toggle');
  toggle.type = 'button';
  toggle.textContent = 'debug';
  const panel = make('div', 'dbg');
  panel.innerHTML = `
    <div class="dbg-head">
      <a href="${home}">← tests</a>
      <span>
        <button type="button" data-act="fs">Fullscreen</button>
        <button type="button" data-act="copy">Copy</button>
      </span>
    </div>
    <table></table>`;
  const table = panel.querySelector('table');

  const KEY = 'fs-test-debug-hidden';
  try {
    panel.hidden = localStorage.getItem(KEY) === '1';
  } catch {}
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    try {
      localStorage.setItem(KEY, panel.hidden ? '1' : '0');
    } catch {}
    render();
  });

  // Fullscreen API (Android Chrome yes, iPadOS yes, iPhone Safari no)
  const fsBtn = panel.querySelector('[data-act=fs]');
  const requestFs = root.requestFullscreen || root.webkitRequestFullscreen;
  const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
  const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement;
  if (!requestFs) {
    fsBtn.disabled = true;
    fsBtn.textContent = 'No FS API';
  }
  fsBtn.addEventListener('click', () => {
    const call = fsElement() ? exitFs.call(document) : requestFs.call(root);
    Promise.resolve(call).catch((e) => schedule(`fullscreen error: ${e.message}`));
  });

  // Copy a JSON snapshot, handy for pasting results from a phone
  const copyBtn = panel.querySelector('[data-act=copy]');
  copyBtn.addEventListener('click', async () => {
    const out = { url: location.href, time: new Date().toISOString() };
    let section = '';
    for (const [k, v] of rows()) {
      if (v === undefined) section = k;
      else out[`${section} / ${k}`] = v;
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(out, null, 2));
      copyBtn.textContent = 'Copied';
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
    setTimeout(() => (copyBtn.textContent = 'Copy'), 1500);
  });

  const events = [];
  let maxScroll = 0;

  function rows() {
    const r = [];
    const sec = (title) => r.push([title]);
    const row = (k, v, cls = '') => r.push([k, String(v), cls]);
    const vv = window.visualViewport;

    maxScroll = Math.max(maxScroll, scrollY, root.scrollTop, body.scrollTop);
    const overflow = root.scrollHeight - root.clientHeight;

    sec(`Checks · ${body.dataset.method || document.title}`);
    if (stage) {
      const s = stage.getBoundingClientRect();
      const dh = s.height - innerHeight;
      const fits = Math.abs(s.top) < 1 && Math.abs(dh) < 1 && Math.abs(s.width - innerWidth) < 1;
      row('stage fits', fits ? 'yes' : `no (height off by ${num(dh)}px)`, fits ? 'ok' : 'bad');
    }
    row('scrolled', maxScroll ? `yes, up to ${num(maxScroll)}px` : 'never', maxScroll ? 'bad' : 'ok');
    row('overflow', overflow > 0 ? `${overflow}px past viewport` : 'none', overflow > 0 ? 'bad' : 'ok');

    if (stage) {
      const s = stage.getBoundingClientRect();
      sec('Stage rect');
      row('size', wh(s.width, s.height));
      row('top / bottom', `${num(s.top)} / ${num(s.bottom)}`);
    }

    sec('Window');
    row('inner', wh(innerWidth, innerHeight));
    row('outer', wh(outerWidth, outerHeight));
    row('html client', wh(root.clientWidth, root.clientHeight));
    row('scrollY', num(scrollY));

    if (vv) {
      sec('visualViewport');
      row('size', wh(vv.width, vv.height));
      row('offset', `${num(vv.offsetLeft)}, ${num(vv.offsetTop)}`);
      row('page', `${num(vv.pageLeft)}, ${num(vv.pageTop)}`);
      row('scale', num(vv.scale));
    }

    sec('CSS units (px)');
    for (const p of probes) {
      row(p.unit === '100%' ? '100% (fixed)' : p.unit, p.supported ? num(p.el.getBoundingClientRect().height) : 'unsupported', p.supported ? '' : 'bad');
    }

    const sa = getComputedStyle(safeProbe);
    sec('Safe area');
    row('top right bottom left', [sa.paddingTop, sa.paddingRight, sa.paddingBottom, sa.paddingLeft].map(parseFloat).join(' '));

    sec('Screen / mode');
    row('screen', wh(screen.width, screen.height));
    row('avail', wh(screen.availWidth, screen.availHeight));
    row('dpr', devicePixelRatio);
    row('orientation', screen.orientation?.type ?? window.orientation ?? '?');
    const modes = ['fullscreen', 'standalone', 'minimal-ui', 'browser'];
    row('display-mode', modes.find((m) => matchMedia(`(display-mode: ${m})`).matches) || '?');
    row('navigator.standalone', navigator.standalone ?? 'n/a');
    row('fullscreen element', fsElement() ? 'yes' : 'no');

    sec('Recent events');
    events.forEach((e, i) => row(String(i), e));

    sec('UA');
    row('ua', navigator.userAgent);
    return r;
  }

  function render() {
    if (sizeLabel) {
      const s = stage.getBoundingClientRect();
      sizeLabel.textContent = `${Math.round(s.width)}×${Math.round(s.height)}`;
    }
    if (panel.hidden) {
      maxScroll = Math.max(maxScroll, scrollY, root.scrollTop, body.scrollTop);
      return;
    }
    table.innerHTML = rows()
      .map(([k, v, cls]) =>
        v === undefined
          ? `<tr class="sec"><th colspan="2">${esc(k)}</th></tr>`
          : `<tr><th>${esc(k)}</th><td class="${cls}">${esc(v)}</td></tr>`
      )
      .join('');
  }

  let pending = false;
  function schedule(evt) {
    if (evt) {
      events.unshift(`${new Date().toTimeString().slice(0, 8)} ${evt} → ${innerWidth}×${innerHeight}`);
      events.length = Math.min(events.length, 6);
    }
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      render();
    });
  }

  for (const e of ['resize', 'scroll', 'orientationchange', 'pageshow']) {
    addEventListener(e, () => schedule(e), { passive: true });
  }
  window.visualViewport?.addEventListener('resize', () => schedule('vv.resize'));
  window.visualViewport?.addEventListener('scroll', () => schedule('vv.scroll'));
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) {
    document.addEventListener(e, () => schedule(e));
  }
  // iOS doesn't always fire resize while the toolbar animates, so poll too
  setInterval(() => schedule(), 500);
  schedule('load');
})();
