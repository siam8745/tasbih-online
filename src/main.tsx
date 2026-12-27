import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';

// Safe service worker registration on HTTP(S) app roots only (skip standalone .html artifact / file://)
try {
  const isStandalone =
    window.location.protocol === 'file:' ||
    window.location.protocol === 'blob:' ||
    window.location.pathname.endsWith('.html');
  if (!isStandalone && 'serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
    });
  }
} catch {}

const rootEl = document.getElementById('root')!;
rootEl.dataset.mounted = 'true';

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
