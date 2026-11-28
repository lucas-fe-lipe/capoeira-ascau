import { useState, useEffect, useMemo } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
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
import VerifiedBadge from './VerifiedBadge';

const MENSAGENS_RAPIDAS = [
  {
    label: 'Foto inadequada',
    texto: 'Olá! Por favor, atualize sua foto de perfil para uma imagem nítida para podermos verificar sua conta.',
  },
  {
    label: 'Graduação incorreta',
    texto: 'Olá! Confira e atualize a graduação informada no seu perfil para a sua corda atual.',
  },
  {
    label: 'Nome/Apelido',
    texto: 'Olá! Por favor, complete seu nome ou apelido de capoeira no perfil para concluirmos a verificação.',
  },
  {
    label: 'Grupo ou Mestre',
    texto: 'Olá! Por favor, revise o grupo ou o nome do seu Mestre/Professor(a) no perfil.',
  },
];

export default function AdminUsersModal({ isOpen, onClose, currentUserEmail }) {
  useVoltar(isOpen, onClose);

  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [salvandoUid, setSalvandoUid] = useState(null);

  const [mensagemParaUid, setMensagemParaUid] = useState(null);
  const [tituloMensagem, setTituloMensagem] = useState('Aviso sobre seu perfil');
  const [textoMensagem, setTextoMensagem] = useState('');
  const [removerVerificacaoAoEnviar, setRemoverVerificacaoAoEnviar] = useState(false);
  const [enviandoMensagem, setEnviandoMensagem] = useState(false);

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
      if (u.verificado) verificados += 1;
      else pendentes += 1;
      if (!isGrupoAscau(u)) outros += 1;
    });
    return { total: usuarios.length, pendentes, verificados, outros };
  }, [usuarios]);

  const usuariosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return usuarios.filter((u) => {
      const ascau = isGrupoAscau(u);
      if (filtro === 'pendentes' && u.verificado) return false;
      if (filtro === 'verificados' && !u.verificado) return false;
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

  const abrirFormMensagem = (usuario) => {
    if (mensagemParaUid === usuario.uid) {
      setMensagemParaUid(null);
      return;
    }
    setMensagemParaUid(usuario.uid);
    setTituloMensagem('Aviso sobre seu perfil');
    setTextoMensagem('');
    setRemoverVerificacaoAoEnviar(false);
  };

  const handleEnviarMensagem = async (e, usuario) => {
    e.preventDefault();
    const msgLimpa = textoMensagem.trim();
    if (!msgLimpa) {
      notificar('Digite a mensagem para o usuário.', 'info');
      return;
    }

    setEnviandoMensagem(true);
    try {
      await addDoc(collection(db, 'users', usuario.uid, 'notificacoes'), {
        titulo: tituloMensagem.trim() || 'Aviso sobre seu perfil',
        mensagem: msgLimpa,
        enviadoPor: currentUserEmail || 'Administrador',
        criadoEm: serverTimestamp(),
        criadoEmIso: new Date().toISOString(),
        lida: false,
      });

      if (usuario.verificado && removerVerificacaoAoEnviar) {
        await updateDoc(doc(db, 'users', usuario.uid), {
          verificado: false,
          verificadoPor: '',
          verificadoEm: '',
        });
      }

      notificar('Notificação enviada ao usuário!', 'sucesso');
      setMensagemParaUid(null);
      setTextoMensagem('');
      setRemoverVerificacaoAoEnviar(false);
    } catch (err) {
      notificar(traduzirErroFirebase(err, 'Erro ao enviar notificação.'), 'erro');
    } finally {
      setEnviandoMensagem(false);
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
              Verifique contas ou envie uma notificação caso haja algum problema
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
            placeholder="Buscar por nome, e-mail, grupo, mestre ou corda..."
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-zinc-500"
          />

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'todos', label: `Todos (${contadores.total})` },
              { id: 'pendentes', label: `Não verificados (${contadores.pendentes})` },
              { id: 'verificados', label: `Verificados (${contadores.verificados})` },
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
              const formAberto = mensagemParaUid === u.uid;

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
                        <VerifiedBadge perfil={u} size="w-4 h-4" />
                        {!ascau && u.grupo && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                            {u.grupo}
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

                  <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800/80 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => abrirFormMensagem(u)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        formAberto
                          ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                          : 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-300/80 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {formAberto ? 'Cancelar mensagem' : 'Enviar mensagem'}
                    </button>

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
                          : 'Verificar perfil'}
                    </button>
                  </div>

                  {formAberto && (
                    <form
                      onSubmit={(e) => handleEnviarMensagem(e, u)}
                      className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2.5"
                    >
                      <div className="flex flex-wrap gap-1">
                        {MENSAGENS_RAPIDAS.map((sug) => (
                          <button
                            key={sug.label}
                            type="button"
                            onClick={() => setTextoMensagem(sug.texto)}
                            className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[10px] font-medium text-zinc-600 dark:text-zinc-300 transition-colors"
                          >
                            {sug.label}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={tituloMensagem}
                        onChange={(e) => setTituloMensagem(e.target.value)}
                        placeholder="Assunto (ex.: Aviso sobre seu perfil)"
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-500"
                      />

                      <textarea
                        rows={3}
                        required
                        value={textoMensagem}
                        onChange={(e) => setTextoMensagem(e.target.value)}
                        placeholder="Escreva o que o usuário precisa corrigir ou saber..."
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-zinc-500"
                      />

                      {u.verificado && (
                        <label className="flex items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={removerVerificacaoAoEnviar}
                            onChange={(e) => setRemoverVerificacaoAoEnviar(e.target.checked)}
                            className="accent-red-600"
                          />
                          <span>Remover verificação deste perfil ao enviar</span>
                        </label>
                      )}

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={enviandoMensagem}
                          className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                          {enviandoMensagem ? 'Enviando...' : 'Enviar notificação'}
                        </button>
                      </div>
                    </form>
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
