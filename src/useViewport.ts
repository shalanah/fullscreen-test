import { useEffect, useState } from 'react';

export type ViewportState = {
  tick: number;
  events: string[];
  maxScroll: number;
};

const scrollPos = () =>
  Math.max(window.scrollY, document.documentElement.scrollTop, document.body.scrollTop);

// Re-renders on every viewport-related event, plus a poll because iOS doesn't
// always fire resize while the toolbar animates
export function useViewport(): ViewportState {
  const [state, setState] = useState<ViewportState>({ tick: 0, events: [], maxScroll: 0 });

  useEffect(() => {
    const bump = (label?: string) =>
      setState((s) => ({
        tick: s.tick + 1,
        maxScroll: Math.max(s.maxScroll, scrollPos()),
        events: label
          ? [`${new Date().toTimeString().slice(0, 8)} ${label} → ${innerWidth}×${innerHeight}`, ...s.events].slice(0, 6)
          : s.events,
      }));

    const sources: [EventTarget | null | undefined, string, string][] = [
      [window, 'resize', 'resize'],
      [window, 'scroll', 'scroll'],
      [window, 'orientationchange', 'orientationchange'],
      [window, 'pageshow', 'pageshow'],
      [window.visualViewport, 'resize', 'vv.resize'],
      [window.visualViewport, 'scroll', 'vv.scroll'],
      [document, 'fullscreenchange', 'fullscreenchange'],
      [document, 'webkitfullscreenchange', 'webkitfullscreenchange'],
    ];
    const cleanups = sources.map(([target, type, label]) => {
      const handler = () => bump(label);
      target?.addEventListener(type, handler, { passive: true });
      return () => target?.removeEventListener(type, handler);
    });
    const poll = setInterval(() => bump(), 500);
    bump('mount');

    return () => {
      cleanups.forEach((c) => c());
      clearInterval(poll);
    };
  }, []);

  return state;
}
