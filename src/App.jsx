import { useState, useEffect, useMemo, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
} from 'firebase/firestore';
import { auth, db, firebaseConfigurado } from './services/firebase';
import { TODAS_CORDAS } from './data/cordasData';
import { isPerfilCompleto } from './data/graduacoesData';
import { isEventoImagemExpirada } from './utils/icsExport';
import { notificar } from './utils/toast';
import useVoltar from './hooks/useVoltar';
import Avatar from './components/Avatar';
import Sidebar from './components/Sidebar';
import RightMenu from './components/RightMenu';
import ConfigModal from './components/ConfigModal';
import EditProfileModal from './components/EditProfileModal';
import AdminUsersModal from './components/AdminUsersModal';
import InstallPromptModal from './components/InstallPromptModal';
import Toaster from './components/Toaster';
import Home from './pages/Home';
import MovimentosCorda from './pages/MovimentosCorda';
import CordaDetalhes from './pages/CordaDetalhes';
import TreinarCorda from './pages/TreinarCorda';
import Notificacoes from './pages/Notificacoes';

const SUPER_ADMIN_EMAIL = 'lucasfelipe.np@gmail.com';

export default function App() {
  const [tema, setTema] = useState(() => localStorage.getItem('ascau_tema') || 'claro');
  const [user, setUser] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [perfilCarregado, setPerfilCarregado] = useState(false);

  const [leftMenuOpen, setLeftMenuOpen] = useState(false);
  const [rightMenuOpen, setRightMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [adminUsersOpen, setAdminUsersOpen] = useState(false);
  const [editProfileDiretoOpen, setEditProfileDiretoOpen] = useState(false);

  const [tela, setTela] = useState('home');
  const [cordaAtiva, setCordaAtiva] = useState(null);
  const [infantilAberto, setInfantilAberto] = useState(false);
  const [adultoAberto, setAdultoAberto] = useState(false);

  const [cordasConcluidas, setCordasConcluidas] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ascau_cordas_concluidas') || '[]');
    } catch {
      return [];
    }
  });

  const [movimentosDb, setMovimentosDb] = useState({});
  const [eventosDb, setEventosDb] = useState([]);
  const [notificacoesDb, setNotificacoesDb] = useState([]);
  const [adminEmails, setAdminEmails] = useState([]);
  const [modoAdmin, setModoAdmin] = useState(false);
  const imagensLimpasRef = useRef(new Set());

  const voltarParaHome = () => {
    setInfantilAberto(false);
    setAdultoAberto(false);
    setTela('home');
  };

  useVoltar(tela === 'cordas', voltarParaHome);
  useVoltar(tela === 'detalhes', () => setTela('cordas'));
  useVoltar(tela === 'treinar', () => setTela('detalhes'));
  useVoltar(tela === 'notificacoes', voltarParaHome);

  useEffect(() => {
    const root = document.documentElement;
    if (tema === 'escuro') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('ascau_tema', tema);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', tema === 'escuro' ? '#09090b' : '#fafafa');
    }
  }, [tema]);

  useEffect(() => {
    if (!firebaseConfigurado) return undefined;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setPerfilCarregado(false);
      if (!u) {
        setPerfil(null);
        setNotificacoesDb([]);
        setModoAdmin(false);
        setAdminUsersOpen(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!firebaseConfigurado || !user) return undefined;
    const userRef = doc(db, 'users', user.uid);
    const unsub = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setPerfil(data);
          if (Array.isArray(data.cordasConcluidas)) {
            setCordasConcluidas(data.cordasConcluidas);
            localStorage.setItem('ascau_cordas_concluidas', JSON.stringify(data.cordasConcluidas));
          }
          if (data.tema) {
            setTema(data.tema);
          }
          if (!data.email && user.email) {
            setDoc(userRef, { email: user.email.toLowerCase() }, { merge: true }).catch(() => {});
          }
        } else {
          setPerfil(null);
          if (user.email) {
            setDoc(
              userRef,
              { email: user.email.toLowerCase(), verificado: false },
              { merge: true }
            ).catch(() => {});
          }
        }
        setPerfilCarregado(true);
      },
      () => {
        setPerfilCarregado(true);
      }
    );
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!firebaseConfigurado || !user) return undefined;
    const unsub = onSnapshot(
      collection(db, 'users', user.uid, 'notificacoes'),
      (snap) => {
        const lista = [];
        snap.forEach((d) => {
          lista.push({ id: d.id, ...d.data() });
        });
        lista.sort((a, b) => {
          const ta = a.criadoEmIso || '';
          const tb = b.criadoEmIso || '';
          return tb.localeCompare(ta);
        });
        setNotificacoesDb(lista);
      },
      () => setNotificacoesDb([])
    );
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!firebaseConfigurado) return undefined;
    const unsub = onSnapshot(collection(db, 'movimentos'), (snap) => {
      const mapa = {};
      snap.forEach((d) => {
        mapa[d.id] = d.data();
      });
      setMovimentosDb(mapa);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!firebaseConfigurado) return undefined;
    const unsub = onSnapshot(collection(db, 'eventos'), (snap) => {
      const lista = [];
      snap.forEach((d) => {
        lista.push({ id: d.id, ...d.data() });
      });
      lista.sort((a, b) =>
        `${a.data || ''} ${a.horario || ''}`.localeCompare(`${b.data || ''} ${b.horario || ''}`)
      );
      setEventosDb(lista);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!firebaseConfigurado || !user) return undefined;
    const unsub = onSnapshot(
      doc(db, 'config', 'admins'),
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().emails)) {
          setAdminEmails(snap.data().emails.map((e) => e.toLowerCase()));
        } else {
          setAdminEmails([]);
        }
      },
      () => setAdminEmails([])
    );
    return () => unsub();
  }, [user]);

  const naoLidasCount = useMemo(
    () => notificacoesDb.filter((n) => !n.lida).length,
    [notificacoesDb]
  );

  const emailUsuario = (user?.email || '').toLowerCase();
  const isSuperAdmin = emailUsuario === SUPER_ADMIN_EMAIL;
  const podeSerAdmin = Boolean(emailUsuario) && (isSuperAdmin || adminEmails.includes(emailUsuario));
  const adminAtivo = podeSerAdmin && modoAdmin;

  // Remove automaticamente a imagem de eventos que já passaram há mais de 30 dias para economizar espaço no Firebase
  useEffect(() => {
    if (!firebaseConfigurado || !podeSerAdmin || eventosDb.length === 0) return;

    eventosDb.forEach((ev) => {
      if (ev.imagem && isEventoImagemExpirada(ev, 30) && !imagensLimpasRef.current.has(ev.id)) {
        imagensLimpasRef.current.add(ev.id);
        updateDoc(doc(db, 'eventos', ev.id), {
          imagem: '',
          atualizadoEm: serverTimestamp(),
        }).catch(() => {
          imagensLimpasRef.current.delete(ev.id);
        });
      }
    });
  }, [podeSerAdmin, eventosDb]);

  const precisaCompletarPerfil = Boolean(
    firebaseConfigurado && user && perfilCarregado && !isPerfilCompleto(perfil)
  );

  const handleToggleTema = async () => {
    const novoTema = tema === 'escuro' ? 'claro' : 'escuro';
    setTema(novoTema);
    if (firebaseConfigurado && user) {
      await setDoc(doc(db, 'users', user.uid), { tema: novoTema }, { merge: true });
    }
  };

  const salvarProgresso = async (novaLista) => {
    setCordasConcluidas(novaLista);
    localStorage.setItem('ascau_cordas_concluidas', JSON.stringify(novaLista));
    if (firebaseConfigurado && user) {
      await setDoc(doc(db, 'users', user.uid), { cordasConcluidas: novaLista }, { merge: true });
    }
  };

  const handleAlternarCordaConcluida = (cordaId) => {
    const existe = cordasConcluidas.includes(cordaId);
    const novaLista = existe
      ? cordasConcluidas.filter((id) => id !== cordaId)
      : [...cordasConcluidas, cordaId];
    salvarProgresso(novaLista);
  };

  const handleConcluirTreino = async (cordaId) => {
    if (!cordasConcluidas.includes(cordaId)) {
      await salvarProgresso([...cordasConcluidas, cordaId]);
    }
    notificar('Treino concluído! Corda marcada como treinada.', 'sucesso');
    setTela('detalhes');
  };

  const avatarTopo = user ? perfil?.avatar || user.photoURL || '' : '';

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors">
      <header className="sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur border-b border-zinc-200/70 dark:border-zinc-900">
        <button
          type="button"
          onClick={() => setLeftMenuOpen(true)}
          aria-label="Abrir perfil e conta"
          className="w-9 h-9 rounded-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-500 flex items-center justify-center overflow-hidden transition-colors"
        >
          <Avatar src={avatarTopo} iconSize="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={voltarParaHome}
          className="text-sm font-bold tracking-widest uppercase text-zinc-700 dark:text-zinc-300"
        >
          ASCAU
        </button>

        <button
          type="button"
          onClick={() => setRightMenuOpen(true)}
          aria-label="Abrir menu"
          className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          {naoLidasCount > 0 && (
            <span
              aria-label={`${naoLidasCount} notificação(ões) não lida(s)`}
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600"
            />
          )}
        </button>
      </header>

      <main>
        {tela === 'home' && (
          <Home
            onAbrirMovimentos={() => setTela('cordas')}
            concluidasCount={cordasConcluidas.length}
            totalCordas={TODAS_CORDAS.length}
            eventos={eventosDb}
            modoAdmin={adminAtivo}
          />
        )}

        {tela === 'cordas' && (
          <MovimentosCorda
            onVoltar={voltarParaHome}
            onSelecionarCorda={(corda) => {
              setCordaAtiva(corda);
              setTela('detalhes');
            }}
            cordasConcluidas={cordasConcluidas}
            onAlternarCordaConcluida={handleAlternarCordaConcluida}
            infantilAberto={infantilAberto}
            onToggleInfantil={() => setInfantilAberto((v) => !v)}
            adultoAberto={adultoAberto}
            onToggleAdulto={() => setAdultoAberto((v) => !v)}
          />
        )}

        {tela === 'detalhes' && (
          <CordaDetalhes
            corda={cordaAtiva}
            onVoltar={() => setTela('cordas')}
            onIniciarTreino={() => setTela('treinar')}
            movimentosDb={movimentosDb}
            modoAdmin={adminAtivo}
            concluida={cordaAtiva ? cordasConcluidas.includes(cordaAtiva.id) : false}
          />
        )}

        {tela === 'treinar' && (
          <TreinarCorda
            corda={cordaAtiva}
            onVoltar={() => setTela('detalhes')}
            onConcluirTreino={handleConcluirTreino}
            movimentosDb={movimentosDb}
          />
        )}

        {tela === 'notificacoes' && (
          <Notificacoes
            onVoltar={voltarParaHome}
            user={user}
            notificacoes={notificacoesDb}
            onAbrirEditarPerfil={() => setEditProfileDiretoOpen(true)}
            onAbrirLogin={() => setLeftMenuOpen(true)}
          />
        )}
      </main>

      <Sidebar
        isOpen={leftMenuOpen}
        onClose={() => setLeftMenuOpen(false)}
        user={user}
        perfil={perfil}
      />

      <RightMenu
        isOpen={rightMenuOpen}
        onClose={() => setRightMenuOpen(false)}
        onOpenConfig={() => setConfigOpen(true)}
        onAbrirNotificacoes={() => setTela('notificacoes')}
        naoLidasCount={naoLidasCount}
        modoAdmin={adminAtivo}
        onAbrirPerfisAdmin={() => setAdminUsersOpen(true)}
      />

      <ConfigModal
        isOpen={configOpen}
        onClose={() => setConfigOpen(false)}
        tema={tema}
        onToggleTema={handleToggleTema}
        podeSerAdmin={podeSerAdmin}
        isSuperAdmin={isSuperAdmin}
        modoAdmin={modoAdmin}
        onToggleModoAdmin={() => setModoAdmin((v) => !v)}
        adminEmails={adminEmails}
        onAbrirPerfisAdmin={() => setAdminUsersOpen(true)}
      />

      <AdminUsersModal
        isOpen={adminUsersOpen}
        onClose={() => setAdminUsersOpen(false)}
        currentUserEmail={emailUsuario}
      />

      <EditProfileModal
        isOpen={precisaCompletarPerfil || editProfileDiretoOpen}
        onClose={() => setEditProfileDiretoOpen(false)}
        user={user}
        perfil={perfil}
        obrigatorio={precisaCompletarPerfil}
      />

      <InstallPromptModal />

      <Toaster />
    </div>
  );
}
