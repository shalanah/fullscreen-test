import { StrictMode, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { Home } from './Home';
import { TestPage } from './TestPage';
import { TESTS } from './tests';
import './styles.css';

// Hash routes (#/dvh, #/dvh?scroll) so static hosting needs no rewrites
const subscribe = (cb: () => void) => {
  addEventListener('hashchange', cb);
  return () => removeEventListener('hashchange', cb);
};
const getHash = () => location.hash.replace(/^#\/?/, '');

function App() {
  const [id, query = ''] = useSyncExternalStore(subscribe, getHash).split('?');
  const test = TESTS.find((t) => t.id === id);
  if (!test) return <Home />;
  return <TestPage key={test.id} test={test} allowScroll={new URLSearchParams(query).has('scroll')} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
