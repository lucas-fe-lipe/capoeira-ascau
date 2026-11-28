import { useState } from 'react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../services/firebase';
import {
  formatarPeriodoEventoBr,
  isCorClara,
  isEventoImagemExpirada,
  exportarEventosParaIcs,
} from '../utils/icsExport';
import { traduzirErroFirebase } from '../utils/firebaseErrors';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';

export default function EventoDetalhesModal({
  evento,
  onClose,
  modoAdmin = false,
  onEditar,
}) {
  useVoltar(Boolean(evento), onClose);

  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [baixandoArte, setBaixandoArte] = useState(false);

  if (!evento) return null;

  const temImagem = Boolean(evento.imagem) && !isEventoImagemExpirada(evento, 30);
  const corFundo = evento.cor || '#b50000';
  const textoEscuro = isCorClara(corFundo);
  const periodoEvento = formatarPeriodoEventoBr(evento);

  const handleBaixarArte = async () => {
    if (!temImagem || baixandoArte) return;
    setBaixandoArte(true);
    const nomeArquivo = `${(evento.nome || 'arte-evento')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'arte-evento'}.jpg`;

    try {
      if (evento.imagem.startsWith('data:image/')) {
        const a = document.createElement('a');
        a.href = evento.imagem;
        a.download = nomeArquivo;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        notificar('Arte do evento baixada!', 'sucesso');
        return;
      }

      const resp = await fetch(evento.imagem);
      if (!resp.ok) throw new Error('Falha ao baixar');
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = nomeArquivo;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      notificar('Arte do evento baixada!', 'sucesso');
    } catch {
      window.open(evento.imagem, '_blank', 'noopener,noreferrer');
      notificar('Abrindo arte em nova aba para salvar.', 'info');
    } finally {
      setBaixandoArte(false);
    }
  };

  const handleExcluir = async () => {
    if (!confirmarExclusao) {
      setConfirmarExclusao(true);
      return;
    }
    setExcluindo(true);
    try {
      await deleteDoc(doc(db, 'eventos', evento.id));
      notificar('Evento excluído.', 'info');
      setConfirmarExclusao(false);
      onClose();
    } catch (err) {
      notificar(traduzirErroFirebase(err, 'Erro ao excluir evento.'), 'erro');
      setConfirmarExclusao(false);
    } finally {
      setExcluindo(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-[65] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative overflow-y-auto flex-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar evento"
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center text-xl leading-none hover:bg-black/80 transition-colors"
          >
            &times;
          </button>

          {temImagem ? (
            <div className="relative w-full bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center">
              <img
                src={evento.imagem}
                alt={evento.nome}
                className="w-full max-h-[60vh] object-contain"
              />
              <button
                type="button"
                onClick={handleBaixarArte}
                disabled={baixandoArte}
                aria-label="Baixar arte do evento"
                title="Baixar arte"
                className="absolute bottom-3 right-3 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-black/85 active:scale-95 text-white flex items-center justify-center shadow-lg backdrop-blur-xs transition-all disabled:opacity-50"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
                  />
                </svg>
              </button>
            </div>
          ) : (
            <div
              className={`w-full px-6 py-10 flex flex-col justify-end ${
                textoEscuro ? 'text-zinc-950' : 'text-white'
              }`}
              style={{ backgroundColor: corFundo }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                Evento
              </p>
              <h2 className="text-xl font-bold mt-1 leading-snug">{evento.nome}</h2>
            </div>
          )}

          <div className="p-5 space-y-3.5">
            <div>
              <h3 className="text-lg font-bold leading-snug">{evento.nome}</h3>
            </div>

            <div className="space-y-2 text-sm">
              {periodoEvento && (
                <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 w-16 shrink-0">
                    Data
                  </span>
                  <span className="font-medium">{periodoEvento}</span>
                </div>
              )}

              {evento.horario && (
                <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 w-16 shrink-0">
                    Horário
                  </span>
                  <span className="font-medium">{evento.horario}</span>
                </div>
              )}

              {evento.local && (
                <div className="flex items-start gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 w-16 shrink-0 pt-0.5">
                    Local
                  </span>
                  <span className="font-medium">{evento.local}</span>
                </div>
              )}

              {evento.detalhes && (
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                    Detalhes
                  </p>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-line leading-relaxed">
                    {evento.detalhes}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  exportarEventosParaIcs(
                    [evento],
                    `${(evento.nome || 'evento').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`
                  );
                  notificar('Arquivo de agenda (.ics) baixado!', 'sucesso');
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold transition-colors"
              >
                Salvar na agenda
              </button>

              {modoAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => onEditar(evento)}
                    className="py-2.5 px-3.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={excluindo}
                    onClick={handleExcluir}
                    className="py-2.5 px-3.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-600 dark:text-red-400 text-xs font-semibold transition-colors"
                  >
                    {confirmarExclusao ? 'Confirmar' : 'Excluir'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
