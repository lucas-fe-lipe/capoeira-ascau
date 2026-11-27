import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  doc,
  onSnapshot,
  setDoc,
  collection,
} from 'firebase/firestore';
import { auth, db, firebaseConfigurado } from './services/firebase';
import { TODAS_CORDAS } from './data/cordasData';
import { notificar } from './utils/toast';
import useVoltar from './hooks/useVoltar';
import Avatar from './components/Avatar';
import Sidebar from './components/Sidebar';
import RightMenu from './components/RightMenu';
import ConfigModal from './components/ConfigModal';
import Toaster from './components/Toaster';
import Home from './pages/Home';
import MovimentosCorda from './pages/MovimentosCorda';
import CordaDetalhes from './pages/CordaDetalhes';
import TreinarCorda from './pages/TreinarCorda';

const SUPER_ADMIN_EMAIL = 'lucasfelipe.np@gmail.com';

export default function App() {
  // Tema: inicia escuro por padrão
  const [tema, setTema] = useState(() => localStorage.getItem('ascau_tema') || 'escuro');
  const [user, setUser] = useState(null);
  const [perfil, setPerfil] = useState(null);

  // Menus laterais e pop-up de configurações
  const [leftMenuOpen, setLeftMenuOpen] = useState(false);
  const [rightMenuOpen, setRightMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);

  // Navegação: 'home' | 'cordas' | 'detalhes' | 'treinar'
  const [tela, setTela] = useState('home');
  const [cordaAtiva, setCordaAtiva] = useState(null);

  // Progresso de cordas concluídas
  const [cordasConcluidas, setCordasConcluidas] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ascau_cordas_concluidas') || '[]');
    } catch {
      return [];
    }
  });

  // Dados globais de movimentos (vídeo do Google Drive e texto) e lista de admins
  const [movimentosDb, setMovimentosDb] = useState({});
  const [adminEmails, setAdminEmails] = useState([]);
  const [modoAdmin, setModoAdmin] = useState(false);

  // Botão/gesto voltar do celular para cada nível de navegação
  useVoltar(tela === 'cordas', () => setTela('home'));
  useVoltar(tela === 'detalhes', () => setTela('cordas'));
  useVoltar(tela === 'treinar', () => setTela('detalhes'));

  // Aplica classe dark no HTML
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

  // Monitora autenticação Firebase
  useEffect(() => {
    if (!firebaseConfigurado) return undefined;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setPerfil(null);
        setModoAdmin(false);
      }
    });
  }, []);

  // Carrega perfil e progresso do usuário logado
  useEffect(() => {
    if (!firebaseConfigurado || !user) return undefined;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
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
      }
    });
    return () => unsub();
  }, [user]);

  // Ouve movimentos editados (vídeos/textos) em tempo real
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

  // Ouve lista de administradores extras quando usuário está logado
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

  const emailUsuario = (user?.email || '').toLowerCase();
  const isSuperAdmin = emailUsuario === SUPER_ADMIN_EMAIL;
  const podeSerAdmin = Boolean(emailUsuario) && (isSuperAdmin || adminEmails.includes(emailUsuario));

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
      {/* Barra Superior Minimalista */}
      <header className="sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur border-b border-zinc-200/70 dark:border-zinc-900">
        {/* Esquerda: círculo com avatar genérico (ou foto do aluno) */}
        <button
          type="button"
          onClick={() => setLeftMenuOpen(true)}
          aria-label="Abrir perfil e conta"
          className="w-9 h-9 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-center overflow-hidden hover:border-zinc-500 transition-colors"
        >
          <Avatar src={avatarTopo} iconSize="w-5 h-5" />
        </button>

        {/* Centro: Identificação discreta */}
        <button
          type="button"
          onClick={() => setTela('home')}
          className="text-sm font-bold tracking-widest uppercase text-zinc-700 dark:text-zinc-300"
        >
          ASCAU
        </button>

        {/* Direita: Ícone de menu */}
        <button
          type="button"
          onClick={() => setRightMenuOpen(true)}
          aria-label="Abrir menu"
          className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 transition-colors"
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
        </button>
      </header>

      {/* Conteúdo Principal */}
      <main>
        {tela === 'home' && (
          <Home
            onAbrirMovimentos={() => setTela('cordas')}
            concluidasCount={cordasConcluidas.length}
            totalCordas={TODAS_CORDAS.length}
          />
        )}

        {tela === 'cordas' && (
          <MovimentosCorda
            onVoltar={() => setTela('home')}
            onSelecionarCorda={(corda) => {
              setCordaAtiva(corda);
              setTela('detalhes');
            }}
            cordasConcluidas={cordasConcluidas}
            onAlternarCordaConcluida={handleAlternarCordaConcluida}
          />
        )}

        {tela === 'detalhes' && (
          <CordaDetalhes
            corda={cordaAtiva}
            onVoltar={() => setTela('cordas')}
            onIniciarTreino={() => setTela('treinar')}
            movimentosDb={movimentosDb}
            modoAdmin={podeSerAdmin && modoAdmin}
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
      </main>

      {/* Menu Lateral Esquerdo (Login / Perfil) */}
      <Sidebar
        isOpen={leftMenuOpen}
        onClose={() => setLeftMenuOpen(false)}
        user={user}
        perfil={perfil}
      />

      {/* Menu Lateral Direito (Configurações na base) */}
      <RightMenu
        isOpen={rightMenuOpen}
        onClose={() => setRightMenuOpen(false)}
        onOpenConfig={() => setConfigOpen(true)}
      />

      {/* Pop-up de Configurações */}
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
      />

      <Toaster />
    </div>
  );
}
