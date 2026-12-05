export type Test = {
  id: string;
  label: string;
  desc: string;
  // When set, TestPage writes this to --app-h on every resize
  jsHeight?: () => number;
};

// Physical screen height in CSS px for the current orientation. iOS doesn't swap
// screen.width/height on rotation, so pick by orientation instead.
export const screenHeight = () => {
  const landscape = matchMedia('(orientation: landscape)').matches;
  const [a, b] = [screen.width, screen.height];
  return landscape ? Math.min(a, b) : Math.max(a, b);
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
  { id: 'js-height', label: 'JS innerHeight', desc: '--app-h variable set from window.innerHeight on resize', jsHeight: () => innerHeight },
  { id: 'lvh-safe', label: '100lvh + safe-area-bottom', desc: 'Pushes past the bottom safe-area inset (iOS 26 glass bar)' },
  { id: 'fixed-bleed', label: 'fixed, bottom: -safe-area', desc: 'Fixed box extended down by the bottom safe-area inset' },
  { id: 'screen-height', label: 'fixed, JS screen height', desc: 'Fixed box as tall as the physical screen; fixed boxes never cause scrolling', jsHeight: screenHeight },
];
