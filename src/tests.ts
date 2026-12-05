export type Test = {
  id: string;
  label: string;
  desc: string;
  // 'bg' tests make the stage a transparent outline and fill the page some other way
  group?: 'bg';
  // Render an <img class="bg-img"> for the test to position
  img?: boolean;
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

  { group: 'bg', id: 'bg-html-color', label: 'html background-color', desc: 'Solid color on the root element' },
  { group: 'bg', id: 'bg-body-color', label: 'body background-color', desc: 'Solid color on body (propagates to the canvas)' },
  { group: 'bg', id: 'bg-html-stripes', label: 'html repeating gradient', desc: '20px stripes on the root, tiled across the canvas' },
  { group: 'bg', id: 'bg-html-image', label: 'html background-image, cover', desc: 'Labeled image on the root, html height 100%' },
  { group: 'bg', id: 'bg-html-image-tall', label: 'html background-image, tall html', desc: 'Same image, html height 100lvh + safe-area-bottom' },
  { group: 'bg', id: 'bg-html-image-fixed', label: 'html background-attachment: fixed', desc: 'Same image, attached to the viewport' },
  { group: 'bg', id: 'img-fixed', label: '<img> position: fixed', desc: 'Image element, fixed, 100lvh + 100px tall', img: true },
  { group: 'bg', id: 'img-absolute', label: '<img> position: absolute', desc: 'Image element, absolute, 100lvh + 100px tall', img: true },
];
