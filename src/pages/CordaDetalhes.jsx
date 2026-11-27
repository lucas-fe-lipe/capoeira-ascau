import { useState } from 'react';
import { gerarIdMovimento } from '../data/cordasData';
import MovementModal from '../components/MovementModal';
import CordaIcon from '../components/CordaIcon';

export default function CordaDetalhes({
  corda,
  onVoltar,
  onIniciarTreino,
  movimentosDb,
  modoAdmin,
  concluida,
}) {
  const [movimentoSelecionado, setMovimentoSelecionado] = useState(null);

  if (!corda) return null;

  return (
    <div className="max-w-xl mx-auto px-3 py-2.5">
      {/* Cabeçalho compacto */}
      <div className="flex items-center gap-2.5 mb-2">
        <button
          type="button"
          onClick={onVoltar}
          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors shrink-0"
        >
          ← Voltar
        </button>
        <CordaIcon corda={corda} />
        <div className="min-w-0 flex-1">
          <h1 className="text-sm sm:text-base font-bold truncate leading-tight">
            {corda.titulo}
          </h1>
        </div>
        {concluida && (
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold shrink-0">
            ✓
          </span>
        )}
      </div>

      {corda.subtitulo && (
        <div className="mb-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 leading-tight">
          {corda.subtitulo}
        </div>
      )}

      {/* Lista de Movimentos sem espaço acima e abaixo do texto */}
      <div className="space-y-1">
        {corda.movimentos.map((nomeMov, idx) => {
          const movId = gerarIdMovimento(corda.id, idx);
          const salvo = movimentosDb[movId];
          const temVideo = Boolean(salvo?.videoUrl);

          return (
            <button
              key={movId}
              type="button"
              onClick={() =>
                setMovimentoSelecionado({
                  id: movId,
                  numero: idx + 1,
                  nome: nomeMov,
                  cordaTitulo: corda.titulo,
                  cordaSubtitulo: corda.subtitulo,
                })
              }
              className="w-full min-h-[39px] flex items-center justify-between gap-2 px-3 py-0.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-left transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[11px] font-bold text-zinc-400 w-4 shrink-0 leading-tight">
                  {idx + 1}.
                </span>
                <span className="text-[13px] font-medium leading-tight">{nomeMov}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {temVideo && (
                  <span className="text-[10px] px-1.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 leading-tight">
                    Vídeo
                  </span>
                )}
                <span className="text-zinc-400 text-sm leading-none">›</span>
              </div>
            </button>
          );
        })}
      </div>

      {corda.observacao && (
        <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-400 leading-tight">
          {corda.observacao}
        </div>
      )}

      {/* Botão Treinar compacto abaixo da lista */}
      <div className="mt-2.5">
        <button
          type="button"
          onClick={onIniciarTreino}
          className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm tracking-wide shadow-sm active:scale-[0.99] transition-all"
        >
          Treinar
        </button>
      </div>

      <MovementModal
        movimento={movimentoSelecionado}
        onClose={() => setMovimentoSelecionado(null)}
        dadosSalvos={movimentoSelecionado ? movimentosDb[movimentoSelecionado.id] : null}
        modoAdmin={modoAdmin}
      />
    </div>
  );
}
