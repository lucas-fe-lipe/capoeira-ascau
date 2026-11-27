export default function Home({ onAbrirMovimentos, concluidasCount, totalCordas }) {
  const percentual = totalCordas > 0 ? Math.min(100, Math.round((concluidasCount / totalCordas) * 100)) : 0;

  return (
    <div className="flex flex-col items-center pt-5 px-4">
      <button
        type="button"
        onClick={onAbrirMovimentos}
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 text-left shadow-sm hover:border-zinc-400 dark:hover:border-zinc-600 active:scale-[0.99] transition-all group"
      >
        {/* Barra de progresso bem fina e transparente no topo do bloco */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-transparent">
          <div
            className="h-full bg-red-600 dark:bg-red-500 transition-all duration-500 ease-out"
            style={{ width: `${percentual}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Movimentos de Corda
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {concluidasCount} de {totalCordas} cordas concluídas ({percentual}%)
            </p>
          </div>
          <span className="text-zinc-400 group-hover:translate-x-1 transition-transform text-xl">
            ›
          </span>
        </div>
      </button>

      <div className="mt-5 text-center space-y-0.5">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Site em desenvolvimento
        </p>
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
          Por Não Pega
        </p>
      </div>
    </div>
  );
}
