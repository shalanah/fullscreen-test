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
        {TESTS.filter((t) => !t.group).map((t) => (
          <li key={t.id}>
            <a href={`#/${t.id}`}>
              <b>{t.label}</b>
              <span>{t.desc}</span>
            </a>
          </li>
        ))}
      </ol>
      <h2>Background fill</h2>
      <p>
        Does a background reach under the iOS 26 glass bar? The box is just a white outline here; watch the stripes and
        image labels at the bottom of the screen.
      </p>
      <ol>
        {TESTS.filter((t) => t.group === 'bg').map((t) => (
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
