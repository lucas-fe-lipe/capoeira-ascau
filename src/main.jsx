import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Registra o Service Worker e força atualização imediata ao abrir conectado
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', {
        updateViaCache: 'none',
      });

      // Verifica atualização imediatamente ao abrir
      reg.update();

      // Verifica novamente sempre que o app voltar para primeiro plano
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          reg.update();
        }
      });

      let recarregando = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!recarregando) {
          recarregando = true;
          window.location.reload();
        }
      });
    } catch (err) {
      console.error('Erro ao registrar Service Worker:', err);
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
