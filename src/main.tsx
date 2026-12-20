import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { loadManifest } from './engine/assets';
import './styles.css';

loadManifest().finally(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});

// Test handle for automated playtests (harmless in production).
import { G } from './game/store';
import { W, enterZone } from './world/runtime';
import * as story from './game/story';
(window as any).__ic = { G, W, story, enterZone };
