export type Test = {
  id: string;
  label: string;
  desc: string;
};

// Each id has a matching html[data-test] rule in styles.css
export const TESTS: Test[] = [
  { id: 'percent', label: 'height: 100%', desc: 'html, body, #root and the box all 100%' },
  { id: 'vh', label: 'height: 100vh', desc: 'On iOS this is the large viewport, so the bottom is often hidden' },
  { id: 'svh', label: 'height: 100svh', desc: 'Small viewport: toolbars expanded' },
  { id: 'lvh', label: 'height: 100lvh', desc: 'Large viewport: toolbars collapsed' },
  { id: 'dvh', label: 'height: 100dvh', desc: 'Dynamic: tracks toolbar state' },
  { id: 'fixed', label: 'position: fixed; inset: 0', desc: 'Pinned to the layout viewport' },
  { id: 'fill-available', label: '-webkit-fill-available', desc: 'Older WebKit workaround' },
  { id: 'js-height', label: 'JS innerHeight', desc: '--app-h variable set from window.innerHeight on resize' },
];
