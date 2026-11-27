import { useState, useEffect } from 'react';
import useVoltar from '../hooks/useVoltar';

const STORAGE_KEY = 'ascau_install_prompt_visto';

export default function InstallPromptModal() {
  const [aberto, setAberto] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);

  const fechar = () => {
    setAberto(false);
    localStorage.setItem(STORAGE_KEY, '1');
  };

  useVoltar(aberto, fechar);

  useEffect(() => {
    const ua = window.navigator.userAgent || '';
    const mobile = /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(ua);
    const ios = /iPhone|iPad|iPod/i.test(ua);
    setIsIOS(ios);

    // Verifica se já está instalado como app
    const jaInstalado =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    const jaViu = localStorage.getItem(STORAGE_KEY) === '1';

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (mobile && !jaInstalado && !jaViu) {
        setAberto(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    let timer = null;
    if (mobile && !jaInstalado && !jaViu) {
      timer = setTimeout(() => {
        setAberto(true);
      }, 900);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!aberto) return null;

  const handleInstalar = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    fechar();
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-end sm:items-center justify-center z-[70] p-4"
      onClick={fechar}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <img
            src="./icon-192.png"
            alt="ASCAU"
            className="w-12 h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold leading-tight">Instalar Capoeira ASCAU</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Acesse rápido direto da tela inicial do celular
            </p>
          </div>
          <button
            type="button"
            onClick={fechar}
            aria-label="Fechar"
            className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {deferredPrompt ? (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleInstalar}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors"
            >
              Instalar aplicativo
            </button>
            <button
              type="button"
              onClick={fechar}
              className="w-full py-2 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            >
              Continuar no navegador
            </button>
          </div>
        ) : isIOS ? (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2 text-zinc-700 dark:text-zinc-300">
              <p className="font-semibold">Como instalar no iPhone / iPad:</p>
              <p>
                1. Toque no ícone <strong>Compartilhar</strong> (quadrado com seta para cima) na barra do Safari.
              </p>
              <p>
                2. Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
              </p>
              <p>
                3. Confirme tocando em <strong>Adicionar</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={fechar}
              className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold text-xs"
            >
              Entendi
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2 text-zinc-700 dark:text-zinc-300">
              <p className="font-semibold">Como instalar no Android:</p>
              <p>
                1. Toque nos <strong>três pontinhos (⋮)</strong> no canto superior direito do navegador.
              </p>
              <p>
                2. Toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={fechar}
              className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold text-xs"
            >
              Entendi
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
