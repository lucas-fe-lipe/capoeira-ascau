import { useState, useMemo } from 'react';
import {
  exportarEventosParaIcs,
  formatarDataBr,
  formatarPeriodoEventoBr,
  getDataFimEfetiva,
  getDataLocalStr,
} from '../utils/icsExport';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';

const NOMES_MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function listarDatasNoIntervalo(inicioStr, fimStr) {
  if (!inicioStr) return [];
  const final = fimStr && fimStr >= inicioStr ? fimStr : inicioStr;
  const [yi, mi, di] = inicioStr.split('-').map(Number);
  const [yf, mf, df] = final.split('-').map(Number);
  if (!yi || !mi || !di || !yf || !mf || !df) return [inicioStr];

  const cursor = new Date(yi, mi - 1, di);
  const limite = new Date(yf, mf - 1, df);
  const datas = [];
  let guarda = 0;

  while (cursor <= limite && guarda < 366) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    datas.push(`${y}-${m}-${d}`);
    cursor.setDate(cursor.getDate() + 1);
    guarda += 1;
  }
  return datas;
}

export default function CalendarioEventosModal({
  isOpen,
  onClose,
  eventos = [],
  onSelecionarEvento,
}) {
  useVoltar(isOpen, onClose);

  const hoje = new Date();
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());
  const [mesAtual, setMesAtual] = useState(hoje.getMonth()); // 0..11
  const [diaSelecionado, setDiaSelecionado] = useState(null); // 'YYYY-MM-DD' | null

  const eventosPorData = useMemo(() => {
    const mapa = {};
    eventos.forEach((ev) => {
      if (!ev.data) return;
      const dias = listarDatasNoIntervalo(ev.data, getDataFimEfetiva(ev));
      dias.forEach((diaStr) => {
        if (!mapa[diaStr]) mapa[diaStr] = [];
        mapa[diaStr].push(ev);
      });
    });
    return mapa;
  }, [eventos]);

  const celulasMes = useMemo(() => {
    const primeiroDiaSemana = new Date(anoAtual, mesAtual, 1).getDay();
    const totalDias = new Date(anoAtual, mesAtual + 1, 0).getDate();
    const celulas = [];

    for (let i = 0; i < primeiroDiaSemana; i += 1) {
      celulas.push(null);
    }
    for (let d = 1; d <= totalDias; d += 1) {
      const dataStr = `${anoAtual}-${String(mesAtual + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      celulas.push({
        dia: d,
        dataStr,
        eventos: eventosPorData[dataStr] || [],
      });
    }
    return celulas;
  }, [anoAtual, mesAtual, eventosPorData]);

  const primeiroDiaMesStr = `${anoAtual}-${String(mesAtual + 1).padStart(2, '0')}-01`;
  const ultimoDiaMesStr = `${anoAtual}-${String(mesAtual + 1).padStart(2, '0')}-${String(
    new Date(anoAtual, mesAtual + 1, 0).getDate()
  ).padStart(2, '0')}`;

  const eventosLista = useMemo(() => {
    if (diaSelecionado) {
      return eventosPorData[diaSelecionado] || [];
    }
    return eventos.filter((ev) => {
      if (!ev.data) return false;
      const fim = getDataFimEfetiva(ev);
      return ev.data <= ultimoDiaMesStr && fim >= primeiroDiaMesStr;
    });
  }, [diaSelecionado, eventos, eventosPorData, primeiroDiaMesStr, ultimoDiaMesStr]);

  if (!isOpen) return null;

  const hojeStr = getDataLocalStr(0);

  const irMesAnterior = () => {
    setDiaSelecionado(null);
    if (mesAtual === 0) {
      setMesAtual(11);
      setAnoAtual((a) => a - 1);
    } else {
      setMesAtual((m) => m - 1);
    }
  };

  const irProximoMes = () => {
    setDiaSelecionado(null);
    if (mesAtual === 11) {
      setMesAtual(0);
      setAnoAtual((a) => a + 1);
    } else {
      setMesAtual((m) => m + 1);
    }
  };

  const handleExportarAgenda = () => {
    if (eventos.length === 0) {
      notificar('Não há eventos cadastrados para exportar.', 'info');
      return;
    }
    exportarEventosParaIcs(eventos, 'agenda-capoeira-ascau.ics');
    notificar('Agenda exportada (.ics)! Abra o arquivo para importar no seu calendário.', 'sucesso');
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-[60] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-5 shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <h2 className="text-lg font-bold">Calendário de Eventos</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Navegação do mês */}
        <div className="flex items-center justify-between mt-3 shrink-0">
          <button
            type="button"
            onClick={irMesAnterior}
            aria-label="Mês anterior"
            className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center font-bold text-sm"
          >
            ‹
          </button>

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">
              {NOMES_MESES[mesAtual]} {anoAtual}
            </span>
            {(anoAtual !== hoje.getFullYear() || mesAtual !== hoje.getMonth()) && (
              <button
                type="button"
                onClick={() => {
                  setAnoAtual(hoje.getFullYear());
                  setMesAtual(hoje.getMonth());
                  setDiaSelecionado(null);
                }}
                className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
              >
                Hoje
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={irProximoMes}
            aria-label="Próximo mês"
            className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center font-bold text-sm"
          >
            ›
          </button>
        </div>

        {/* Grade do mês */}
        <div className="mt-3 shrink-0">
          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-zinc-400 mb-1">
            {DIAS_SEMANA.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {celulasMes.map((cel, idx) => {
              if (!cel) {
                return <div key={`empty-${idx}`} className="h-9" />;
              }
              const temEvento = cel.eventos.length > 0;
              const selecionado = diaSelecionado === cel.dataStr;
              const ehHoje = cel.dataStr === hojeStr;

              return (
                <button
                  key={cel.dataStr}
                  type="button"
                  onClick={() =>
                    setDiaSelecionado((prev) => (prev === cel.dataStr ? null : cel.dataStr))
                  }
                  className={`h-9 rounded-lg flex flex-col items-center justify-center text-xs relative transition-colors ${
                    selecionado
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-bold'
                      : temEvento
                        ? 'bg-red-500/10 dark:bg-red-500/20 text-zinc-900 dark:text-zinc-100 font-bold hover:bg-red-500/20'
                        : ehHoje
                          ? 'border border-zinc-400 dark:border-zinc-600 font-semibold'
                          : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/70 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <span>{cel.dia}</span>
                  {temEvento && (
                    <span className="flex items-center gap-0.5 mt-0.5">
                      {cel.eventos.slice(0, 3).map((ev, i) => (
                        <span
                          key={i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor: selecionado
                              ? '#ef4444'
                              : ev.cor || '#dc2626',
                          }}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lista de eventos do mês / dia selecionado */}
        <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex-1 overflow-y-auto space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {diaSelecionado
                ? `Eventos em ${formatarDataBr(diaSelecionado)}`
                : `Eventos de ${NOMES_MESES[mesAtual]}`}
            </p>
            {diaSelecionado && (
              <button
                type="button"
                onClick={() => setDiaSelecionado(null)}
                className="text-[11px] text-red-600 dark:text-red-400 font-medium"
              >
                Ver mês todo
              </button>
            )}
          </div>

          {eventosLista.length === 0 ? (
            <p className="text-xs text-zinc-400 py-3 text-center">
              {eventos.length === 0 ? 'Sem eventos por enquanto.' : 'Nenhum evento neste período.'}
            </p>
          ) : (
            eventosLista.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelecionarEvento(ev)}
                className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 flex items-center gap-3 text-left transition-colors"
              >
                <span
                  className="w-3 h-10 rounded-full shrink-0"
                  style={{ backgroundColor: ev.cor || '#b50000' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate">{ev.nome}</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {formatarPeriodoEventoBr(ev)} às {ev.horario}
                    {ev.local ? ` • ${ev.local}` : ''}
                  </p>
                </div>
                <span className="text-zinc-400 text-sm">›</span>
              </button>
            ))
          )}
        </div>

        {/* Botão Exportar Agenda */}
        <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 shrink-0">
          <button
            type="button"
            onClick={handleExportarAgenda}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
              />
            </svg>
            <span>Exportar agenda (.ics)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
