// Intercepta o botão "voltar" do celular e o gesto lateral de voltar:
// fecha pop-ups, menus laterais ou páginas internas antes de sair do app.
export function criarVoltar(win, agendar = (f) => setTimeout(f, 0)) {
  const pilha = [];
  let seq = 0;
  let iniciado = false;
  let entradas = 0;
  let ignorar = 0;
  let limpezaAgendada = false;

  const limpar = () => {
    limpezaAgendada = false;
    if (pilha.length > 0 || entradas === 0) return;
    const n = entradas;
    entradas = 0;
    ignorar += 1;
    win.history.go(-n);
  };

  const agendarLimpeza = () => {
    if (limpezaAgendada || pilha.length > 0 || entradas === 0) return;
    limpezaAgendada = true;
    agendar(limpar);
  };

  const aoVoltar = () => {
    if (ignorar > 0) {
      ignorar -= 1;
      return;
    }
    const topo = pilha.pop();
    if (!topo) return;
    entradas = Math.max(0, entradas - 1);
    topo.fechar();
    agendarLimpeza();
  };

  const registrar = (fechar) => {
    if (!iniciado) {
      iniciado = true;
      win.addEventListener('popstate', aoVoltar);
    }
    win.history.pushState({ ascauTrap: true }, '');
    entradas += 1;
    const camada = { id: ++seq, fechar };
    pilha.push(camada);
    return () => {
      const i = pilha.indexOf(camada);
      if (i >= 0) {
        pilha.splice(i, 1);
        agendarLimpeza();
      }
    };
  };

  return { registrar, abertas: () => pilha.length };
}

let global = null;
export function voltarGlobal() {
  if (!global && typeof window !== 'undefined' && window.history) {
    global = criarVoltar(window);
  }
  return global;
}
