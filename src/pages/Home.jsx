import { useState, useMemo } from 'react';
import { formatarDataCurtaBr, isCorClara } from '../utils/icsExport';
import EventoDetalhesModal from '../components/EventoDetalhesModal';
import EventoFormModal from '../components/EventoFormModal';
import CalendarioEventosModal from '../components/CalendarioEventosModal';

export default function Home({
  onAbrirMovimentos,
  concluidasCount,
  totalCordas,
  eventos = [],
  modoAdmin = false,
}) {
  const [eventoSelecionadoId, setEventoSelecionadoId] = useState(null);
  const [calendarioOpen, setCalendarioOpen] = useState(false);
  const [formEventoOpen, setFormEventoOpen] = useState(false);
  const [eventoParaEditar, setEventoParaEditar] = useState(null);

  const percentual =
    totalCordas > 0 ? Math.min(100, Math.round((concluidasCount / totalCordas) * 100)) : 0;

  // Ordena priorizando os próximos eventos em ordem cronológica, exibindo até 3 lado a lado
  const eventosDestaque = useMemo(() => {
    const hojeStr = new Date().toISOString().slice(0, 10);
    const futuros = eventos
      .filter((e) => (e.data || '') >= hojeStr)
      .sort((a, b) => `${a.data || ''} ${a.horario || ''}`.localeCompare(`${b.data || ''} ${b.horario || ''}`));
    const passados = eventos
      .filter((e) => (e.data || '') < hojeStr)
      .sort((a, b) => `${b.data || ''} ${b.horario || ''}`.localeCompare(`${a.data || ''} ${a.horario || ''}`));

    return [...futuros, ...passados].slice(0, 3);
  }, [eventos]);

  const eventoAtivo = useMemo(
    () => eventos.find((e) => e.id === eventoSelecionadoId) || null,
    [eventos, eventoSelecionadoId]
  );

  return (
    <div className="flex flex-col items-center pt-5 px-4 gap-4 pb-8">
      {/* Bloco Eventos (acima de Movimentos de Corda (ASCAU)) */}
      <section className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">Eventos</h2>
            {modoAdmin && (
              <button
                type="button"
                onClick={() => {
                  setEventoParaEditar(null);
                  setFormEventoOpen(true);
                }}
                aria-label="Adicionar evento"
                title="Adicionar evento"
                className="w-7 h-7 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-bold text-base leading-none flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                +
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCalendarioOpen(true)}
            aria-label="Abrir calendário de eventos"
            title="Calendário de eventos"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </button>
        </div>

        {eventosDestaque.length === 0 ? (
          <div className="py-6 text-center rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-dashed border-zinc-200 dark:border-zinc-800">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Nenhum evento cadastrado no momento.
            </p>
            {modoAdmin && (
              <button
                type="button"
                onClick={() => {
                  setEventoParaEditar(null);
                  setFormEventoOpen(true);
                }}
                className="mt-2.5 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold"
              >
                + Adicionar evento
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {eventosDestaque.map((ev) => {
              const temImagem = Boolean(ev.imagem);
              const corCard = ev.cor || '#b50000';
              const textoEscuro = isCorClara(corCard);

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setEventoSelecionadoId(ev.id)}
                  className="w-full aspect-[3/4] rounded-xl overflow-hidden relative text-left border border-zinc-200/80 dark:border-zinc-800 shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-transform focus:outline-none"
                >
                  {temImagem ? (
                    <>
                      <img
                        src={ev.imagem}
                        alt={ev.nome}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-2 pt-6">
                        <p className="text-[11px] font-bold text-white leading-tight line-clamp-2">
                          {ev.nome}
                        </p>
                        {ev.data && (
                          <p className="text-[9px] text-zinc-200 mt-0.5">
                            {formatarDataCurtaBr(ev.data)}
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div
                      className={`w-full h-full p-2.5 flex flex-col justify-between ${
                        textoEscuro ? 'text-zinc-950' : 'text-white'
                      }`}
                      style={{ backgroundColor: corCard }}
                    >
                      <p className="text-[11px] sm:text-xs font-bold leading-tight line-clamp-4">
                        {ev.nome}
                      </p>
                      <div className="text-[10px] font-medium opacity-90 leading-tight">
                        {ev.data && <p>{formatarDataCurtaBr(ev.data)}</p>}
                        {ev.horario && <p>{ev.horario}</p>}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Bloco Movimentos de Corda (ASCAU) */}
      <button
        type="button"
        onClick={onAbrirMovimentos}
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 text-left shadow-sm hover:border-zinc-400 dark:hover:border-zinc-600 active:scale-[0.99] transition-all group"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-transparent">
          <div
            className="h-full bg-red-600 dark:bg-red-500 transition-all duration-500 ease-out"
            style={{ width: `${percentual}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Movimentos de Corda (ASCAU)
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

      <div className="mt-2 text-center space-y-0.5">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Site em desenvolvimento
        </p>
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
          Por Não Pega
        </p>
      </div>

      {/* Pop-up de detalhes do evento */}
      <EventoDetalhesModal
        evento={eventoAtivo}
        onClose={() => setEventoSelecionadoId(null)}
        modoAdmin={modoAdmin}
        onEditar={(ev) => {
          setEventoSelecionadoId(null);
          setEventoParaEditar(ev);
          setFormEventoOpen(true);
        }}
      />

      {/* Pop-up do calendário mensal */}
      <CalendarioEventosModal
        isOpen={calendarioOpen}
        onClose={() => setCalendarioOpen(false)}
        eventos={eventos}
        onSelecionarEvento={(ev) => {
          setCalendarioOpen(false);
          setEventoSelecionadoId(ev.id);
        }}
      />

      {/* Pop-up de adicionar/editar evento (Admin) */}
      <EventoFormModal
        isOpen={formEventoOpen}
        onClose={() => {
          setFormEventoOpen(false);
          setEventoParaEditar(null);
        }}
        eventoParaEditar={eventoParaEditar}
      />
    </div>
  );
}
