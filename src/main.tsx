import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Ponto de entrada: pega a <div id="root"> do index.html e desenha o App nela.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
