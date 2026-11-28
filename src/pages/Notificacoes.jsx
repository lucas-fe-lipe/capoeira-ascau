import { useEffect, useState } from 'react';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { traduzirErroFirebase } from '../utils/firebaseErrors';
import { notificar } from '../utils/toast';

function formatarDataHoraNotif(isoStr, ts) {
  let d = null;
  if (isoStr) {
    const parsed = new Date(isoStr);
    if (!Number.isNaN(parsed.getTime())) d = parsed;
  }
  if (!d && ts && typeof ts.toDate === 'function') {
    d = ts.toDate();
  }
  if (!d) return '';
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const ano = d.getFullYear();
  const hora = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dia}/${mes}/${ano} às ${hora}:${min}`;
}

export default function Notificacoes({
  onVoltar,
  user,
  notificacoes = [],
  onAbrirEditarPerfil,
  onAbrirLogin,
}) {
  const [novasIds, setNovasIds] = useState([]);
  const [excluindoId, setExcluindoId] = useState(null);

  useEffect(() => {
    if (!user || notificacoes.length === 0) return;

    const naoLidas = notificacoes.filter((n) => !n.lida);
    if (naoLidas.length === 0) return;

    setNovasIds((prev) => {
      const set = new Set(prev);
      naoLidas.forEach((n) => set.add(n.id));
      return Array.from(set);
    });

    const agoraIso = new Date().toISOString();
    naoLidas.forEach((n) => {
      updateDoc(doc(db, 'users', user.uid, 'notificacoes', n.id), {
        lida: true,
        lidaEm: agoraIso,
      }).catch(() => {});
    });
  }, [user, notificacoes]);

  const handleExcluir = async (notifId) => {
    if (!user) return;
    setExcluindoId(notifId);
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'notificacoes', notifId));
      notificar('Notificação removida.', 'info');
    } catch (err) {
      notificar(traduzirErroFirebase(err, 'Erro ao excluir notificação.'), 'erro');
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-3">
      <div className="flex items-center justify-between gap-3 mb-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onVoltar}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
          >
            ← Voltar
          </button>
          <h1 className="text-lg font-bold">Notificações</h1>
        </div>
      </div>

      {!user ? (
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 text-center space-y-3 shadow-sm">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            Entre na sua conta para visualizar suas notificações.
          </p>
          {onAbrirLogin && (
            <button
              type="button"
              onClick={onAbrirLogin}
              className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90"
            >
              Entrar na conta
            </button>
          )}
        </div>
      ) : notificacoes.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 text-center shadow-sm">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Nenhuma notificação por enquanto.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notificacoes.map((n) => {
            const ehNova = novasIds.includes(n.id);
            const dataFmt = formatarDataHoraNotif(n.criadoEmIso, n.criadoEm);

            return (
              <div
                key={n.id}
                className={`rounded-2xl bg-white dark:bg-zinc-900 border p-4 shadow-sm space-y-2.5 ${
                  ehNova
                    ? 'border-red-500/50 dark:border-red-500/40'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-bold leading-snug">
                      {n.titulo || 'Aviso sobre seu perfil'}
                    </h2>
                    {ehNova && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                        Nova
                      </span>
                    )}
                  </div>
                  {dataFmt && (
                    <span className="text-[11px] text-zinc-400 shrink-0">{dataFmt}</span>
                  )}
                </div>

                <p className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-line leading-relaxed">
                  {n.mensagem}
                </p>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                  {onAbrirEditarPerfil ? (
                    <button
                      type="button"
                      onClick={onAbrirEditarPerfil}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold transition-colors"
                    >
                      Editar meu perfil ›
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    disabled={excluindoId === n.id}
                    onClick={() => handleExcluir(n.id)}
                    className="text-xs text-zinc-400 hover:text-red-500 transition-colors disabled:opacity-50"
                  >
                    {excluindoId === n.id ? 'Excluindo...' : 'Excluir'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
