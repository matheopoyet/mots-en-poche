import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { preparerAudio } from './app/audio';
import { appliquerTheme, suivreSysteme } from './app/theme';
import './app/styles.css';

appliquerTheme();
suivreSysteme();
preparerAudio();

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
