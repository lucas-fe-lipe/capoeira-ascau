import { useState, useEffect } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { converterLinkVideo } from '../utils/driveVideo';
import { traduzirErroFirebase } from '../utils/firebaseErrors';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';

export default function MovementModal({
  movimento,
  onClose,
  dadosSalvos,
  modoAdmin,
}) {
  useVoltar(Boolean(movimento), onClose);

  const [videoUrl, setVideoUrl] = useState('');
  const [texto, setTexto] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (movimento) {
      setVideoUrl(dadosSalvos?.videoUrl || '');
      setTexto(dadosSalvos?.texto || '');
    }
  }, [movimento, dadosSalvos]);

  if (!movimento) return null;

  const videoEmbed = converterLinkVideo(modoAdmin ? videoUrl : dadosSalvos?.videoUrl);
  const textoExibido = dadosSalvos?.texto || '';

  const handleSalvarAdmin = async (e) => {
    e.preventDefault();
    setSalvando(true);
    try {
      await setDoc(
        doc(db, 'movimentos', movimento.id),
        {
          videoUrl: videoUrl.trim(),
          texto: texto.trim(),
          atualizadoEm: new Date().toISOString(),
        },
        { merge: true }
      );
      notificar('Movimento salvo para todos os alunos!', 'sucesso');
    } catch (err) {
      notificar(traduzirErroFirebase(err, 'Erro ao salvar movimento.'), 'erro');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-[55] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              {movimento.cordaTitulo}
            </span>
            {movimento.cordaSubtitulo && (
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                {movimento.cordaSubtitulo}
              </p>
            )}
            <h3 className="text-base sm:text-lg font-bold mt-0.5">
              {movimento.numero}. {movimento.nome}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {videoEmbed ? (
            <div className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-zinc-200 dark:border-zinc-800">
              <iframe
                src={videoEmbed.embedUrl}
                title={movimento.nome}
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

          {!modoAdmin && (
            <div className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {textoExibido || 'Nenhuma observação cadastrada para este movimento ainda.'}
            </div>
          )}

          {modoAdmin && (
            <form
              onSubmit={handleSalvarAdmin}
              className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3"
            >
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                Edição de Administrador (visível para todos)
              </p>

              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                  Link do vídeo no Google Drive
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                  Texto / Explicação do movimento
                </label>
                <textarea
                  rows={4}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="Descreva os detalhes, postura, dicas de execução..."
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-zinc-500"
                />
              </div>

              <button
                type="submit"
                disabled={salvando}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {salvando ? 'Salvando...' : 'Salvar vídeo e texto'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
