import { useState } from 'react';
import { gerarIdMovimento } from '../data/cordasData';
import MovementModal from '../components/MovementModal';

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
    <div className="max-w-xl mx-auto px-4 py-6 pb-24">
      {/* Cabeçalho */}
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          onClick={onVoltar}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors shrink-0"
        >
          ← Voltar
        </button>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400 block">
            {corda.categoria}
          </span>
          <h1 className="text-base sm:text-lg font-bold truncate">{corda.titulo}</h1>
        </div>
        {concluida && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-semibold shrink-0">
            ✓ Treinada
          </span>
        )}
      </div>

      {/* Lista de Movimentos */}
      <div className="space-y-2">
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
                })
              }
              className="w-full flex items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-left transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="text-xs font-bold text-zinc-400 mt-0.5 w-5 shrink-0">
                  {idx + 1}.
                </span>
                <span className="text-sm font-medium leading-snug">{nomeMov}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {temVideo && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                    Vídeo
                  </span>
                )}
                <span className="text-zinc-400 text-base">›</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Observação oficial do PDF quando houver */}
      {corda.observacao && (
        <div className="mt-4 p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {corda.observacao}
        </div>
      )}

      {/* Botão Treinar abaixo da lista de movimentos */}
      <div className="mt-6">
        <button
          type="button"
          onClick={onIniciarTreino}
          className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm tracking-wide shadow-md active:scale-[0.99] transition-all"
        >
          Treinar
        </button>
      </div>

      {/* Pop-up ao clicar no movimento */}
      <MovementModal
        movimento={movimentoSelecionado}
        onClose={() => setMovimentoSelecionado(null)}
        dadosSalvos={movimentoSelecionado ? movimentosDb[movimentoSelecionado.id] : null}
        modoAdmin={modoAdmin}
      />
    </div>
  );
}
