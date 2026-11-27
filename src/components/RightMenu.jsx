import useVoltar from '../hooks/useVoltar';

export default function RightMenu({
  isOpen,
  onClose,
  onOpenConfig,
  modoAdmin = false,
  onAbrirPerfisAdmin,
}) {
  useVoltar(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onClick={onClose}
    >
      <aside
        className="w-72 max-w-[80vw] bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 h-full p-5 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <h2 className="text-base font-bold">Menu</h2>
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="flex-1 pt-3 space-y-1.5">
          {modoAdmin && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onAbrirPerfisAdmin();
              }}
              className="w-full py-2.5 px-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-medium text-left flex items-center justify-between transition-colors"
            >
              <span>Perfis e Verificação</span>
              <span className="text-zinc-400">›</span>
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenConfig();
            }}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-medium text-left flex items-center justify-between transition-colors"
          >
            <span>Configurações</span>
            <span className="text-zinc-400">⚙</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
