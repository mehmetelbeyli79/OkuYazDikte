import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Yalnızca Latin + Latin-ext (Türkçe ş, ğ, ı, İ için) alt kümeleri — PWA önbelleği küçük kalır
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import '@fontsource/andika/latin-ext-400.css';
import '@fontsource/andika/latin-ext-700.css';
import './index.css';
import { App } from './App';
import { AppProvider } from './context/AppContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
);
