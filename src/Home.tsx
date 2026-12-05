import { useEffect } from 'react';
import { TESTS } from './tests';

export function Home() {
  useEffect(() => {
    document.title = 'Fullscreen test';
  }, []);

  return (
    <main className="home">
      <h1>Fullscreen test</h1>
      <p>
        Each page sizes a red-bordered box to fill the screen a different way. Green corners and the TOP/BOTTOM tabs
        should all be visible, and the page should never scroll.
      </p>
      <ol>
        {TESTS.map((t) => (
          <li key={t.id}>
            <a href={`#/${t.id}`}>
              <b>{t.label}</b>
              <span>{t.desc}</span>
            </a>
          </li>
        ))}
      </ol>
      <p>
        Tap <code>debug</code> to show or hide the panel, <code>Copy</code> for a JSON snapshot. Add{' '}
        <code>?scroll</code> to a test URL (e.g. <code>#/vh?scroll</code>) to unlock scrolling and see what overflows.
        Add to Home Screen to test standalone/fullscreen mode.
      </p>
    </main>
  );
}
