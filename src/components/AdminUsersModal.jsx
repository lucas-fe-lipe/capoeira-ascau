import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import {
  isGrupoAscau,
  getNomeExibicaoPerfil,
  getTextoGeneroPerfil,
  getGraduacaoAscauInfo,
} from '../data/graduacoesData';
import { traduzirErroFirebase } from '../utils/firebaseErrors';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';
import Avatar from './Avatar';

export default function AdminUsersModal({ isOpen, onClose, currentUserEmail }) {
  useVoltar(isOpen, onClose);

  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [salvandoUid, setSalvandoUid] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setCarregando(true);
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const lista = [];
        snap.forEach((d) => {
          lista.push({ uid: d.id, ...d.data() });
        });
        lista.sort((a, b) =>
          (a.displayName || a.email || '').localeCompare(b.displayName || b.email || '', 'pt-BR')
        );
        setUsuarios(lista);
        setCarregando(false);
      },
      (err) => {
        notificar(traduzirErroFirebase(err, 'Erro ao carregar perfis.'), 'erro');
        setCarregando(false);
      }
    );
    return () => unsub();
  }, [isOpen]);

  const contadores = useMemo(() => {
    let pendentes = 0;
    let verificados = 0;
    let outros = 0;
    usuarios.forEach((u) => {
      if (isGrupoAscau(u)) {
        if (u.verificado) verificados += 1;
        else pendentes += 1;
      } else {
        outros += 1;
      }
    });
    return { total: usuarios.length, pendentes, verificados, outros };
  }, [usuarios]);

  const usuariosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return usuarios.filter((u) => {
      const ascau = isGrupoAscau(u);
      if (filtro === 'pendentes' && (!ascau || u.verificado)) return false;
      if (filtro === 'verificados' && (!ascau || !u.verificado)) return false;
      if (filtro === 'outros' && ascau) return false;

      if (!q) return true;
      const texto = [
        u.displayName,
        u.email,
        u.grupo,
        u.graduacao,
        u.mestreProfessor,
        u.genero,
        u.generoCustom,
        u.pronomes,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return texto.includes(q);
    });
  }, [usuarios, busca, filtro]);

  if (!isOpen) return null;

  const handleToggleVerificacao = async (usuario) => {
    if (!isGrupoAscau(usuario)) return;
    const novoStatus = !usuario.verificado;
    setSalvandoUid(usuario.uid);
    try {
      await updateDoc(doc(db, 'users', usuario.uid), {
        verificado: novoStatus,
        verificadoPor: novoStatus ? currentUserEmail || '' : '',
        verificadoEm: novoStatus ? new Date().toISOString() : '',
      });
      notificar(
        novoStatus ? 'Perfil verificado com sucesso!' : 'Verificação removida.',
        novoStatus ? 'sucesso' : 'info'
      );
    } catch (err) {
      notificar(traduzirErroFirebase(err, 'Erro ao atualizar verificação.'), 'erro');
    } finally {
      setSalvandoUid(null);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-[65] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg p-5 sm:p-6 shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <div>
            <h2 className="text-lg font-bold">Perfis Cadastrados</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Verifique os integrantes do grupo ASCAU para ativar o título da graduação
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="mt-3 space-y-2.5 shrink-0">
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, e-mail, mestre ou corda..."
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-zinc-500"
          />

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'todos', label: `Todos (${contadores.total})` },
              { id: 'pendentes', label: `ASCAU Pendentes (${contadores.pendentes})` },
              { id: 'verificados', label: `ASCAU Verificados (${contadores.verificados})` },
              { id: 'outros', label: `Outros Grupos (${contadores.outros})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFiltro(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                  filtro === tab.id
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1">
          {carregando ? (
            <p className="text-xs text-zinc-500 text-center py-8">Carregando perfis...</p>
          ) : usuariosFiltrados.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-8">Nenhum perfil encontrado.</p>
          ) : (
            usuariosFiltrados.map((u) => {
              const ascau = isGrupoAscau(u);
              const infoAscau = ascau
                ? getGraduacaoAscauInfo(u.graduacaoId || u.graduacao, u.genero)
                : null;
              const nomeComTitulo = getNomeExibicaoPerfil(
                u,
                u.email ? u.email.split('@')[0] : 'Sem nome'
              );
              const textoGenero = getTextoGeneroPerfil(u);
              const aniv = u.aniversario;
              const textoAniv =
                aniv?.dia && aniv?.mes
                  ? `${aniv.dia}/${aniv.mes}${aniv.ano ? `/${aniv.ano}` : ''}`
                  : '';

              return (
                <div
                  key={u.uid}
                  className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col gap-2.5"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full shrink-0 bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center overflow-hidden">
                      <Avatar src={u.avatar || ''} iconSize="w-6 h-6" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <p className="text-sm font-bold truncate">{nomeComTitulo}</p>
                        {ascau ? (
                          u.verificado ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              ✓ Verificado
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                              Pendente
                            </span>
                          )
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                            {u.grupo || 'Sem grupo'}
                          </span>
                        )}
                      </div>

                      {u.email && (
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {u.email}
                        </p>
                      )}

                      <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] text-zinc-600 dark:text-zinc-300">
                        <p>
                          <span className="text-zinc-400">Grupo:</span> {u.grupo || '—'}
                        </p>
                        <p>
                          <span className="text-zinc-400">Mestre/Prof.:</span>{' '}
                          {u.mestreProfessor || '—'}
                        </p>
                        {textoGenero && (
                          <p className="sm:col-span-2">
                            <span className="text-zinc-400">Gênero:</span> {textoGenero}
                          </p>
                        )}
                        <p className="sm:col-span-2 flex items-center gap-1.5">
                          <span className="text-zinc-400">Graduação:</span>
                          {infoAscau && (
                            <span className="inline-flex items-center gap-0.5">
                              {infoAscau.cores.map((c, idx) => (
                                <span
                                  key={idx}
                                  className="w-2.5 h-2.5 rounded-full border border-black/20 dark:border-white/25 inline-block"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </span>
                          )}
                          <span>{infoAscau ? infoAscau.label : u.graduacao || '—'}</span>
                        </p>
                        {textoAniv && (
                          <p>
                            <span className="text-zinc-400">Aniversário:</span> {textoAniv}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {ascau && (
                    <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800/80 flex justify-end">
                      <button
                        type="button"
                        disabled={salvandoUid === u.uid}
                        onClick={() => handleToggleVerificacao(u)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                          u.verificado
                            ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-red-500/15 hover:text-red-600 dark:hover:text-red-400'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        {salvandoUid === u.uid
                          ? 'Salvando...'
                          : u.verificado
                            ? 'Remover verificação'
                            : 'Verificar perfil ASCAU'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
