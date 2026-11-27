import { useState, useRef } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, firebaseConfigurado } from '../services/firebase';
import {
  getNomeExibicaoPerfil,
  getCoresBordaPerfil,
  isGrupoAscau,
} from '../data/graduacoesData';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';
import Avatar from './Avatar';
import EditProfileModal from './EditProfileModal';

export default function Sidebar({ isOpen, onClose, user, perfil, onProfileUpdated }) {
  useVoltar(isOpen, onClose);

  const [modoCadastro, setModoCadastro] = useState(false);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [fotoAmpliadaOpen, setFotoAmpliadaOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const googleLock = useRef(false);

  useVoltar(fotoAmpliadaOpen, () => setFotoAmpliadaOpen(false));

  const handleAuthEmail = async (e) => {
    e.preventDefault();
    if (!firebaseConfigurado) {
      setErro('Configure as chaves do Firebase antes de entrar.');
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      if (modoCadastro) {
        await createUserWithEmailAndPassword(auth, email.trim(), senha);
        notificar('Conta criada! Complete seu perfil para continuar.', 'sucesso');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), senha);
        notificar('Bem-vindo!', 'sucesso');
      }
      setEmail('');
      setSenha('');
      onClose();
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setErro('E-mail ou senha incorretos.');
      } else if (code === 'auth/email-already-in-use') {
        setErro('Este e-mail já está cadastrado.');
      } else if (code === 'auth/weak-password') {
        setErro('A senha deve ter pelo menos 6 caracteres.');
      } else {
        setErro(err.message || 'Erro ao autenticar.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleGoogle = async () => {
    if (!firebaseConfigurado) {
      setErro('Configure as chaves do Firebase antes de entrar.');
      return;
    }
    if (googleLock.current) return;
    googleLock.current = true;
    setErro('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      notificar('Conectado com o Google!', 'sucesso');
      onClose();
    } catch (err) {
      const code = err?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setErro('Não foi possível entrar com o Google. Verifique se os pop-ups estão liberados.');
      }
    } finally {
      googleLock.current = false;
    }
  };

  const fallbackNome = user ? user.displayName || user.email.split('@')[0] : '';
  const nomeExibicao = user ? getNomeExibicaoPerfil(perfil, fallbackNome) : '';
  const fotoExibicao = perfil?.avatar || user?.photoURL || '';
  const coresBorda = getCoresBordaPerfil(perfil);
  const aniv = perfil?.aniversario;
  const textoAniv = aniv?.dia && aniv?.mes ? `${aniv.dia}/${aniv.mes}${aniv.ano ? `/${aniv.ano}` : ''}` : '';
  const pertenceAscau = isGrupoAscau(perfil);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-base font-bold">
            {user ? 'Perfil' : modoCadastro ? 'Cadastrar' : 'Entrar'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Fechar menu"
            className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col overflow-y-auto">
          {user ? (
            <div className="flex flex-col items-center text-center gap-3.5 mt-1">
              <button
                type="button"
                onClick={() => setFotoAmpliadaOpen(true)}
                className={`w-24 h-24 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden shadow-md hover:scale-105 transition-transform ${
                  coresBorda ? '' : 'border-2 border-zinc-300 dark:border-zinc-700'
                }`}
                title="Clique para ampliar"
              >
                <Avatar
                  src={fotoExibicao}
                  iconSize="w-11 h-11"
                  borderColors={coresBorda}
                  borderWidth={3}
                />
              </button>

              <div className="w-full">
                <p className="font-bold text-base break-words">{nomeExibicao}</p>

                {pertenceAscau && (
                  <div className="mt-1.5 flex justify-center">
                    {perfil?.verificado ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        ✓ Perfil verificado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-700 dark:text-amber-300">
                        Aguardando verificação
                      </span>
                    )}
                  </div>
                )}

                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-1.5">{user.email}</p>

                <div className="mt-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 text-left space-y-1.5 text-xs">
                  {perfil?.grupo && (
                    <p className="text-zinc-600 dark:text-zinc-300">
                      <span className="text-zinc-400">Grupo:</span> {perfil.grupo}
                    </p>
                  )}
                  {perfil?.graduacao && (
                    <p className="text-zinc-600 dark:text-zinc-300">
                      <span className="text-zinc-400">Graduação:</span> {perfil.graduacao}
                    </p>
                  )}
                  {perfil?.mestreProfessor && (
                    <p className="text-zinc-600 dark:text-zinc-300">
                      <span className="text-zinc-400">Mestre/Prof.:</span> {perfil.mestreProfessor}
                    </p>
                  )}
                  {textoAniv && (
                    <p className="text-zinc-600 dark:text-zinc-300">
                      <span className="text-zinc-400">Aniversário:</span> {textoAniv}
                    </p>
                  )}
                </div>
              </div>

              <div className="w-full flex flex-col gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-sm font-medium flex items-center justify-between transition-colors"
                >
                  <span>Editar perfil</span>
                  <span className="text-zinc-400">›</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await signOut(auth);
                    notificar('Você saiu da conta.', 'info');
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-sm font-medium text-left transition-colors mt-1"
                >
                  Sair da conta
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setModoCadastro(false);
                    setErro('');
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    !modoCadastro
                      ? 'bg-white dark:bg-zinc-800 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModoCadastro(true);
                    setErro('');
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    modoCadastro
                      ? 'bg-white dark:bg-zinc-800 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                  }`}
                >
                  Cadastrar
                </button>
              </div>

              {erro && (
                <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/40 text-red-600 dark:text-red-300 text-xs">
                  {erro}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogle}
                className="w-full py-2.5 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm font-medium flex items-center justify-center gap-2.5 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continuar com Google</span>
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
                <span className="text-[11px] text-zinc-400">ou e-mail</span>
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
              </div>

              <form onSubmit={handleAuthEmail} className="flex flex-col gap-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
                />
                <input
                  type="password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Senha (mín. 6 caracteres)"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
                />
                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {carregando ? 'Aguarde...' : modoCadastro ? 'Criar conta' : 'Entrar'}
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>

      {fotoAmpliadaOpen && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-[60] p-4"
          onClick={() => setFotoAmpliadaOpen(false)}
        >
          <div
            className="flex flex-col items-center max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-zinc-800 overflow-hidden flex items-center justify-center shadow-2xl ${
                coresBorda ? '' : 'border-4 border-zinc-700'
              }`}
            >
              <Avatar
                src={fotoExibicao}
                iconSize="w-28 h-28"
                borderColors={coresBorda}
                borderWidth={4}
              />
            </div>
            <p className="text-white font-bold text-lg mt-5 text-center">{nomeExibicao}</p>
            {perfil?.graduacao && (
              <p className="text-zinc-300 text-xs mt-1">{perfil.graduacao}</p>
            )}
            <button
              type="button"
              onClick={() => setFotoAmpliadaOpen(false)}
              className="mt-4 px-5 py-2 rounded-full bg-zinc-800 text-zinc-200 text-xs font-medium hover:bg-zinc-700"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      <EditProfileModal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        user={user}
        perfil={perfil}
        onProfileUpdated={onProfileUpdated}
      />
    </>
  );
}
