import { useRef, useState } from 'react';
import { screenHeight, type Test } from './tests';
import type { ViewportState } from './useViewport';

type Row = { section: string } | { key: string; value: string; status?: 'ok' | 'bad' };

const UNITS = ['100vh', '100svh', '100lvh', '100dvh', '100%'];
const HIDDEN_KEY = 'fs-test-debug-hidden';

const num = (n: number) => String(Math.round(n * 100) / 100);
const wh = (w: number, h: number) => `${num(w)} × ${num(h)}`;

// Prefixed Fullscreen API for older WebKit (iPadOS)
const root = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
const doc = document as Document & { webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element | null };
// DOM types claim these always exist, but iPhone Safari has neither
const requestFs = (root.requestFullscreen as (() => Promise<void>) | undefined) ?? root.webkitRequestFullscreen;
const exitFs = (doc.exitFullscreen as (() => Promise<void>) | undefined) ?? doc.webkitExitFullscreen;
const fsElement = () => doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;

function readHidden() {
  try {
    return localStorage.getItem(HIDDEN_KEY) === '1';
  } catch {
    return false;
  }
}

function collectRows(
  test: Test,
  stage: HTMLElement | null,
  probes: Record<string, HTMLDivElement | null>,
  safe: HTMLDivElement | null,
  { events, maxScroll }: ViewportState,
): Row[] {
  const rows: Row[] = [];
  const sec = (section: string) => rows.push({ section });
  const row = (key: string, value: unknown, status?: 'ok' | 'bad') => rows.push({ key, value: String(value), status });
  const vv = window.visualViewport;
  const overflow = root.scrollHeight - root.clientHeight;
  const s = stage?.getBoundingClientRect();

  sec(`Checks · ${test.label}`);
  if (s) {
    const dh = s.height - innerHeight;
    const fits = Math.abs(s.top) < 1 && Math.abs(dh) < 1 && Math.abs(s.width - innerWidth) < 1;
    row('stage fits', fits ? 'yes' : `no (height off by ${num(dh)}px)`, fits ? 'ok' : 'bad');
  }
  if (s) {
    const gap = screenHeight() - s.bottom;
    row('gap to screen bottom', Math.abs(gap) < 1 ? 'none' : `${num(gap)}px ${gap > 0 ? 'short' : 'past'}`, gap > 1 ? 'bad' : 'ok');
  }
  row('scrolled', maxScroll ? `yes, up to ${num(maxScroll)}px` : 'never', maxScroll ? 'bad' : 'ok');
  row('overflow', overflow > 0 ? `${overflow}px past viewport` : 'none', overflow > 0 ? 'bad' : 'ok');

  if (s) {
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
  for (const unit of UNITS) {
    const label = unit === '100%' ? '100% (fixed)' : unit;
    if (unit !== '100%' && !CSS.supports('height', unit)) row(label, 'unsupported', 'bad');
    else row(label, probes[unit] ? num(probes[unit].getBoundingClientRect().height) : '…');
  }

  if (safe) {
    const cs = getComputedStyle(safe);
    sec('Safe area');
    row('top right bottom left', [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat).join(' '));
  }

  sec('Screen / mode');
  row('screen', wh(screen.width, screen.height));
  row('screen − innerHeight', num(screenHeight() - innerHeight));
  row('avail', wh(screen.availWidth, screen.availHeight));
  row('dpr', devicePixelRatio);
  row('orientation', screen.orientation?.type ?? '?');
  const modes = ['fullscreen', 'standalone', 'minimal-ui', 'browser'];
  row('display-mode', modes.find((m) => matchMedia(`(display-mode: ${m})`).matches) ?? '?');
  row('navigator.standalone', (navigator as Navigator & { standalone?: boolean }).standalone ?? 'n/a');
  row('fullscreen element', fsElement() ? 'yes' : 'no');

  sec('Recent events');
  events.forEach((e, i) => row(String(i), e));

  sec('UA');
  row('ua', navigator.userAgent);
  return rows;
}

export function DebugPanel({ test, stage, viewport }: { test: Test; stage: HTMLElement | null; viewport: ViewportState }) {
  const [hidden, setHidden] = useState(readHidden);
  const [copyLabel, setCopyLabel] = useState('Copy');
  const [fsError, setFsError] = useState('');
  const probes = useRef<Record<string, HTMLDivElement | null>>({});
  const safe = useRef<HTMLDivElement>(null);

  const rows = collectRows(test, stage, probes.current, safe.current, viewport);

  const toggle = () => {
    setHidden(!hidden);
    try {
      localStorage.setItem(HIDDEN_KEY, hidden ? '0' : '1');
    } catch {}
  };

  const toggleFullscreen = () => {
    setFsError('');
    const call = fsElement() ? exitFs?.call(doc) : requestFs?.call(root);
    Promise.resolve(call).catch((e: Error) => setFsError(e.message));
  };

  // JSON snapshot, handy for pasting results from a phone
  const copy = async () => {
    const out: Record<string, string> = { url: location.href, time: new Date().toISOString() };
    let section = '';
    for (const r of rows) {
      if ('section' in r) section = r.section;
      else out[`${section} / ${r.key}`] = r.value;
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(out, null, 2));
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy failed');
    }
    setTimeout(() => setCopyLabel('Copy'), 1500);
  };

  return (
    <>
      {UNITS.map((unit) => (
        <div key={unit} className="probe" style={{ height: unit }} ref={(el) => void (probes.current[unit] = el)} />
      ))}
      <div className="probe probe-safe" ref={safe} />

      <button type="button" className="dbg-toggle" onClick={toggle}>
        debug
      </button>
      <div className="dbg" hidden={hidden}>
        <div className="dbg-head">
          <a href="#/">← tests</a>
          <span>
            <button type="button" onClick={toggleFullscreen} disabled={!requestFs}>
              {requestFs ? 'Fullscreen' : 'No FS API'}
            </button>
            <button type="button" onClick={copy}>
              {copyLabel}
            </button>
          </span>
        </div>
        {fsError && <div className="bad">{fsError}</div>}
        <table>
          <tbody>
            {rows.map((r, i) =>
              'section' in r ? (
                <tr key={i} className="sec">
                  <th colSpan={2}>{r.section}</th>
                </tr>
              ) : (
                <tr key={i}>
                  <th>{r.key}</th>
                  <td className={r.status}>{r.value}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
