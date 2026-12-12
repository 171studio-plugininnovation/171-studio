import { createRoot } from 'react-dom/client';
import { onCLS, onINP, onLCP, Metric } from 'web-vitals';
import App from './App.tsx';
import './index.css';

// Core Web Vitals telemetry (GoogleChrome/web-vitals)
const recordVital = (metric: Metric) => {
  const win = window as Window & { __171WebVitals?: Record<string, number> };
  win.__171WebVitals = win.__171WebVitals || {};
  win.__171WebVitals[metric.name] = Number(metric.value.toFixed(2));
};
onCLS(recordVital);
onINP(recordVital);
onLCP(recordVital);

createRoot(document.getElementById('root')!).render(<App />);
