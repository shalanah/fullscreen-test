import { useEffect, useLayoutEffect, useRef } from 'react';
import { DebugPanel } from './DebugPanel';
import { useViewport } from './useViewport';
import type { Test } from './tests';

export function TestPage({ test, allowScroll }: { test: Test; allowScroll: boolean }) {
  const stageRef = useRef<HTMLElement>(null);
  const viewport = useViewport();

  // Per-test CSS hangs off html[data-test], since some methods style html/body
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.test = test.id;
    root.classList.toggle('allow-scroll', allowScroll);

    let stopJsHeight = () => {};
    const { jsHeight } = test;
    if (jsHeight) {
      const setAppHeight = () => root.style.setProperty('--app-h', `${jsHeight()}px`);
      setAppHeight();
      addEventListener('resize', setAppHeight);
      stopJsHeight = () => {
        removeEventListener('resize', setAppHeight);
        root.style.removeProperty('--app-h');
      };
    }

    return () => {
      delete root.dataset.test;
      root.classList.remove('allow-scroll');
      stopJsHeight();
    };
  }, [test, allowScroll]);

  useEffect(() => {
    document.title = `${test.label} · Fullscreen test`;
  }, [test.label]);

  const rect = stageRef.current?.getBoundingClientRect();

  return (
    <>
      <main className="stage" ref={stageRef}>
        <div className="safe" />
        <div className="edge edge-top">TOP</div>
        <div className="edge edge-bottom">BOTTOM</div>
        {['tl', 'tr', 'bl', 'br'].map((c) => (
          <i key={c} className={`corner ${c}`} />
        ))}
        <div className="size">{rect && `${Math.round(rect.width)}×${Math.round(rect.height)}`}</div>
      </main>
      <DebugPanel test={test} stage={stageRef.current} viewport={viewport} />
    </>
  );
}
