import { useState } from 'react';
import { gerarIdMovimento } from '../data/cordasData';
import { converterLinkVideo } from '../utils/driveVideo';

export default function TreinarCorda({
  corda,
  onVoltar,
  onConcluirTreino,
  movimentosDb,
}) {
  const [indice, setIndice] = useState(0);

  if (!corda) return null;

  const total = corda.movimentos.length;
  const nomeMov = corda.movimentos[indice];
  const movId = gerarIdMovimento(corda.id, indice);
  const salvo = movimentosDb[movId];
  const videoEmbed = converterLinkVideo(salvo?.videoUrl);
  const ehUltimo = indice === total - 1;
  const progresso = Math.round(((indice + 1) / total) * 100);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Barra superior do treino */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onVoltar}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
        >
          ← Sair do treino
        </button>
        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Movimento {indice + 1} de {total}
        </span>
      </div>

      {/* Barra de progresso do treino atual */}
      <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden mb-5">
        <div
          className="h-full bg-red-600 transition-all duration-300"
          style={{ width: `${progresso}%` }}
        />
      </div>

      {/* Card do movimento atual */}
      <div className="flex-1 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm flex flex-col gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">
            {corda.titulo}
          </span>
          <h2 className="text-lg sm:text-xl font-bold mt-1">
            {indice + 1}. {nomeMov}
          </h2>
        </div>

        {videoEmbed ? (
          <div className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-zinc-200 dark:border-zinc-800">
            <iframe
              key={videoEmbed.embedUrl}
              src={videoEmbed.embedUrl}
              title={nomeMov}
              className="w-full h-full"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="w-full aspect-video rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-dashed border-zinc-300 dark:border-zinc-800 flex flex-col items-center justify-center p-4 text-center">
            <span className="text-2xl mb-1 opacity-50">▶</span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Vídeo demonstrativo ainda não adicionado.
            </p>
          </div>
        )}

        <div className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
          {salvo?.texto || 'Execute o movimento com atenção à postura, equilíbrio e ritmo.'}
        </div>
      </div>

      {/* Navegação Anterior / Próximo / Concluir treino */}
      <div className="grid grid-cols-2 gap-3 mt-5">
        <button
          type="button"
          disabled={indice === 0}
          onClick={() => setIndice((i) => Math.max(0, i - 1))}
          className="py-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm font-semibold disabled:opacity-40 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
        >
          Anterior
        </button>

        {ehUltimo ? (
          <button
            type="button"
            onClick={() => onConcluirTreino(corda.id)}
            className="py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md transition-colors"
          >
            Concluir treino
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIndice((i) => Math.min(total - 1, i + 1))}
            className="py-3.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Próximo
          </button>
        )}
      </div>
    </div>
  );
}
