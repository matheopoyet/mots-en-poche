import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { appliquerTheme, suivreSysteme } from './app/theme';
import './app/styles.css';

appliquerTheme();
suivreSysteme();

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
