import { useState } from 'react';
import { CORDAS_DATA } from '../data/cordasData';

function IndicadorCores({ cores = [] }) {
  return (
    <span className="inline-flex items-center gap-0.5 shrink-0">
      {cores.map((cor, i) => (
        <span
          key={i}
          className="w-2.5 h-5 rounded-full border border-zinc-300 dark:border-zinc-600"
          style={{ backgroundColor: cor }}
        />
      ))}
    </span>
  );
}

export default function MovimentosCorda({
  onVoltar,
  onSelecionarCorda,
  cordasConcluidas,
  onAlternarCordaConcluida,
}) {
  // Ambos os blocos começam minimizados conforme solicitado
  const [infantilAberto, setInfantilAberto] = useState(false);
  const [adultoAberto, setAdultoAberto] = useState(false);

  const renderListaCordas = (lista, categoria) => (
    <div className="mt-3 flex flex-col gap-2">
      {lista.map((corda) => {
        const concluida = cordasConcluidas.includes(corda.id);
        return (
          <div
            key={corda.id}
            onClick={() => onSelecionarCorda({ ...corda, categoria })}
            className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <IndicadorCores cores={corda.cores} />
              <span className="text-sm font-medium truncate">{corda.titulo}</span>
            </div>

            {/* Símbolo de check do lado direito caso já tenha treinado */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAlternarCordaConcluida(corda.id);
              }}
              title={concluida ? 'Corda concluída (clique para desmarcar)' : 'Marcar como treinada'}
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                concluida
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                  : 'border border-zinc-300 dark:border-zinc-700 text-transparent hover:border-zinc-400'
              }`}
            >
              ✓
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <button
          type="button"
          onClick={onVoltar}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
        >
          ← Voltar
        </button>
        <h1 className="text-lg font-bold">Movimentos de Corda</h1>
      </div>

      {/* Bloco Infantil (inicialmente minimizado) */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm">
        <button
          type="button"
          onClick={() => setInfantilAberto((v) => !v)}
          className="w-full flex items-center justify-between text-left"
        >
          <div>
            <h2 className="text-base font-bold">Infantil</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {CORDAS_DATA.infantil.length} graduações
            </p>
          </div>
          <span
            className={`text-zinc-400 text-lg transition-transform duration-200 ${
              infantilAberto ? 'rotate-90' : ''
            }`}
          >
            ›
          </span>
        </button>

        {infantilAberto && renderListaCordas(CORDAS_DATA.infantil, 'Infantil')}
      </div>

      {/* Bloco Adulto (inicialmente minimizado) */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm">
        <button
          type="button"
          onClick={() => setAdultoAberto((v) => !v)}
          className="w-full flex items-center justify-between text-left"
        >
          <div>
            <h2 className="text-base font-bold">Adulto</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {CORDAS_DATA.adulto.length} graduações
            </p>
          </div>
          <span
            className={`text-zinc-400 text-lg transition-transform duration-200 ${
              adultoAberto ? 'rotate-90' : ''
            }`}
          >
            ›
          </span>
        </button>

        {adultoAberto && renderListaCordas(CORDAS_DATA.adulto, 'Adulto')}
      </div>
    </div>
  );
}
