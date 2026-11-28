export const CORES_CORDA_TOM = {
  branca: '#ffffff',
  amarela: '#ffde59',
  azulClaro: '#38b6ff',
  azul: '#004aad',
  verde: '#008b44',
  roxa: '#8900ab',
  marrom: '#6e340f',
  preta: '#232323',
  vermelha: '#b50000',
  cinza: '#737373',
};

const ORDEM_CORES_CORDA = [
  { hex: CORES_CORDA_TOM.branca, nome: 'Branco', rank: 1 },
  { hex: CORES_CORDA_TOM.amarela, nome: 'Amarelo', rank: 2 },
  { hex: CORES_CORDA_TOM.azulClaro, nome: 'Azul Claro', rank: 3 },
  { hex: CORES_CORDA_TOM.azul, nome: 'Azul', rank: 4 },
  { hex: CORES_CORDA_TOM.verde, nome: 'Verde', rank: 5 },
  { hex: CORES_CORDA_TOM.roxa, nome: 'Roxo', rank: 6 },
  { hex: CORES_CORDA_TOM.marrom, nome: 'Marrom', rank: 7 },
  { hex: CORES_CORDA_TOM.preta, nome: 'Preto', rank: 8 },
  { hex: CORES_CORDA_TOM.vermelha, nome: 'Vermelho', rank: 9 },
];

export const OPCOES_GENERO = [
  { id: 'masculino', label: 'Masculino' },
  { id: 'feminino', label: 'Feminino' },
  { id: 'outro', label: 'Outro' },
];

export const OPCOES_PRONOMES = [
  'Ele/Dele',
  'Ela/Dela',
  'Elu/Delu',
];

const TITULO_ALUNO = {
  masculino: 'Aluno',
  feminino: 'Aluna',
  outro: 'Aluno(a)',
};

export const GRADUACOES_ASCAU_INFANTIL = [
  {
    id: 'inf-1',
    categoria: 'infantil',
    baseNome: 'Corda Branca',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca],
    aliases: ['1. corda branca', 'corda branca'],
  },
  {
    id: 'inf-2',
    categoria: 'infantil',
    baseNome: 'Ponta Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
    aliases: ['2. ponta amarela', 'ponta amarela'],
  },
  {
    id: 'inf-3',
    categoria: 'infantil',
    baseNome: 'Ponta Amarela e Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azulClaro],
    aliases: ['3. ponta amarela e azul claro', 'ponta amarela e azul claro'],
  },
  {
    id: 'inf-4',
    categoria: 'infantil',
    baseNome: 'Ponta Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.azulClaro],
    aliases: ['4. ponta azul claro', 'ponta azul claro'],
  },
  {
    id: 'inf-5',
    categoria: 'infantil',
    baseNome: 'Corda Branca e Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
    aliases: ['5. c. branca e amarela', 'c. branca e amarela', 'corda branca e amarela'],
  },
  {
    id: 'inf-6',
    categoria: 'infantil',
    baseNome: 'Corda Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.amarela],
    aliases: ['6. c. amarela', 'c. amarela', 'corda amarela'],
  },
  {
    id: 'inf-7',
    categoria: 'infantil',
    baseNome: 'Corda Branca e Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.azulClaro],
    aliases: ['7. c. branca e azul claro', 'c. branca e azul claro', 'corda branca e azul claro'],
  },
  {
    id: 'inf-8',
    categoria: 'infantil',
    baseNome: 'Corda Amarela e Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azulClaro],
    aliases: ['8. c. amarela e azul claro', 'c. amarela e azul claro', 'corda amarela e azul claro'],
  },
  {
    id: 'inf-9',
    categoria: 'infantil',
    baseNome: 'Corda Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.azulClaro],
    aliases: ['9. c. azul claro', 'c. azul claro', 'corda azul claro'],
  },
];

export const GRADUACOES_ASCAU_ADULTO = [
  {
    id: 'adu-1',
    categoria: 'adulto',
    baseNome: 'Corda Branca',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca],
    aliases: ['1. corda branca'],
  },
  {
    id: 'adu-2',
    categoria: 'adulto',
    baseNome: 'Corda Branca e Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
    aliases: ['2. c. branca e amarela', 'c. branca e amarela'],
  },
  {
    id: 'adu-3',
    categoria: 'adulto',
    baseNome: 'Corda Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.amarela],
    aliases: ['3. c. amarela', 'c. amarela'],
  },
  {
    id: 'adu-4',
    categoria: 'adulto',
    baseNome: 'Corda Amarela e Azul',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Graduado',
      feminino: 'Est. a Graduada',
      outro: 'Est. a Graduado(a)',
    },
    cores: [CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azul],
    aliases: [
      '4. c. amarela e azul (est. a graduado)',
      '4. c. amarela e azul (est. a graduada)',
      '4. c. amarela e azul (est. a graduado(a))',
      '4. c. amarela e azul',
    ],
  },
  {
    id: 'adu-5',
    categoria: 'adulto',
    baseNome: 'Corda Azul',
    temTituloProprio: true,
    titulos: {
      masculino: 'Graduado',
      feminino: 'Graduada',
      outro: 'Graduado(a)',
    },
    cores: [CORES_CORDA_TOM.azul],
    aliases: [
      '5. c. azul (graduado)',
      '5. c. azul (graduada)',
      '5. c. azul (graduado(a))',
      '5. c. azul',
    ],
  },
  {
    id: 'adu-6',
    categoria: 'adulto',
    baseNome: 'Corda Azul e Verde',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Instrutor',
      feminino: 'Est. a Instrutora',
      outro: 'Est. a Instrutor(a)',
    },
    cores: [CORES_CORDA_TOM.azul, CORES_CORDA_TOM.verde],
    aliases: [
      '6. c. azul e verde (est. a instrutor)',
      '6. c. azul e verde (est. a instrutora)',
      '6. c. azul e verde (est. a instrutor(a))',
      '6. c. azul e verde',
    ],
  },
  {
    id: 'adu-7',
    categoria: 'adulto',
    baseNome: 'Corda Verde',
    temTituloProprio: true,
    titulos: {
      masculino: 'Instrutor',
      feminino: 'Instrutora',
      outro: 'Instrutor(a)',
    },
    cores: [CORES_CORDA_TOM.verde],
    aliases: [
      '7. c. verde (instrutor)',
      '7. c. verde (instrutora)',
      '7. c. verde (instrutor(a))',
      '7. c. verde',
    ],
  },
  {
    id: 'adu-8',
    categoria: 'adulto',
    baseNome: 'Corda Verde e Roxa',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Professor',
      feminino: 'Est. a Professora',
      outro: 'Est. a Professor(a)',
    },
    cores: [CORES_CORDA_TOM.verde, CORES_CORDA_TOM.roxa],
    aliases: [
      '8. c. verde e roxa (est. a professor)',
      '8. c. verde e roxa (est. a professora)',
      '8. c. verde e roxa (est. a professor(a))',
      '8. c. verde e roxa',
    ],
  },
  {
    id: 'adu-9',
    categoria: 'adulto',
    baseNome: 'Corda Roxa',
    temTituloProprio: true,
    titulos: {
      masculino: 'Professor',
      feminino: 'Professora',
      outro: 'Professor(a)',
    },
    cores: [CORES_CORDA_TOM.roxa],
    aliases: [
      '9. c. roxa (professor)',
      '9. c. roxa (professora)',
      '9. c. roxa (professor(a))',
      '9. c. roxa',
    ],
  },
  {
    id: 'adu-10',
    categoria: 'adulto',
    baseNome: 'Corda Roxa e Marrom',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Contramestre',
      feminino: 'Est. a Contramestra',
      outro: 'Est. a Contramestre(a)',
    },
    cores: [CORES_CORDA_TOM.roxa, CORES_CORDA_TOM.marrom],
    aliases: [
      '10. c. roxa e marrom (est. a contramestre)',
      '10. c. roxa e marrom (est. a contramestra)',
      '10. c. roxa e marrom (est. a contramestre(a))',
      '10. c. roxa e marrom',
    ],
  },
  {
    id: 'adu-11',
    categoria: 'adulto',
    baseNome: 'Corda Marrom',
    temTituloProprio: true,
    titulos: {
      masculino: 'Contramestre',
      feminino: 'Contramestra',
      outro: 'Contramestre(a)',
    },
    cores: [CORES_CORDA_TOM.marrom],
    aliases: [
      '11. c. marrom (contramestre)',
      '11. c. marrom (contramestra)',
      '11. c. marrom (contramestre(a))',
      '11. c. marrom',
    ],
  },
  {
    id: 'adu-12',
    categoria: 'adulto',
    baseNome: 'Corda Marrom e Preta',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Mestrando',
      feminino: 'Est. a Mestranda',
      outro: 'Est. a Mestrando(a)',
    },
    cores: [CORES_CORDA_TOM.marrom, CORES_CORDA_TOM.preta],
    aliases: [
      '12. c. marrom e preta (est. a mestrando)',
      '12. c. marrom e preta (est. a mestranda)',
      '12. c. marrom e preta (est. a mestrando(a))',
      '12. c. marrom e preta',
    ],
  },
  {
    id: 'adu-13',
    categoria: 'adulto',
    baseNome: 'Corda Preta',
    temTituloProprio: true,
    titulos: {
      masculino: 'Mestrando',
      feminino: 'Mestranda',
      outro: 'Mestrando(a)',
    },
    cores: [CORES_CORDA_TOM.preta],
    aliases: [
      '13. c. preta (mestrando)',
      '13. c. preta (mestranda)',
      '13. c. preta (mestrando(a))',
      '13. c. preta',
    ],
  },
  {
    id: 'adu-14',
    categoria: 'adulto',
    baseNome: 'Corda Vermelha',
    temTituloProprio: true,
    titulos: {
      masculino: 'Mestre',
      feminino: 'Mestra',
      outro: 'Mestre(a)',
    },
    cores: [CORES_CORDA_TOM.vermelha],
    aliases: [
      '14. c. vermelha (mestre)',
      '14. c. vermelha (mestra)',
      '14. c. vermelha (mestre(a))',
      '14. c. vermelha',
    ],
  },
  {
    id: 'adu-cinza',
    categoria: 'adulto',
    baseNome: 'Corda Cinza',
    temTituloProprio: true,
    titulos: {
      masculino: 'Estagiário',
      feminino: 'Estagiária',
      outro: 'Estagiário(a)',
    },
    cores: [CORES_CORDA_TOM.cinza],
    aliases: [
      'corda cinza (estagiário)',
      'corda cinza (estagiária)',
      'corda cinza (estagiário(a))',
      'corda cinza',
    ],
  },
];

export const TODAS_GRADUACOES_ASCAU = [
  ...GRADUACOES_ASCAU_INFANTIL,
  ...GRADUACOES_ASCAU_ADULTO,
];

export function normalizarGenero(genero) {
  const g = String(genero || '').trim().toLowerCase();
  if (g === 'feminino') return 'feminino';
  if (g === 'outro') return 'outro';
  return 'masculino';
}

export function formatarGraduacaoAscau(item, genero = 'masculino') {
  if (!item) return null;
  const g = normalizarGenero(genero);
  const titulo = item.titulos[g] || item.titulos.masculino;
  const label = item.temTituloProprio ? `${item.baseNome} (${titulo})` : item.baseNome;

  return {
    ...item,
    titulo,
    label,
  };
}

export function getGraduacaoAscauById(id, genero = 'masculino') {
  if (!id) return null;
  const item = TODAS_GRADUACOES_ASCAU.find((g) => g.id === id);
  return formatarGraduacaoAscau(item, genero);
}

export function getGraduacaoAscauInfo(graduacaoOuId, genero = 'masculino') {
  if (!graduacaoOuId || typeof graduacaoOuId !== 'string') return null;
  const alvo = graduacaoOuId.trim().toLowerCase();

  const porId = TODAS_GRADUACOES_ASCAU.find((g) => g.id.toLowerCase() === alvo);
  if (porId) return formatarGraduacaoAscau(porId, genero);

  const encontrada = TODAS_GRADUACOES_ASCAU.find((g) => {
    const labelsPossiveis = ['masculino', 'feminino', 'outro'].map((gen) =>
      formatarGraduacaoAscau(g, gen).label.toLowerCase()
    );
    if (labelsPossiveis.includes(alvo)) return true;
    if (g.baseNome.toLowerCase() === alvo) return true;
    if (Array.isArray(g.aliases) && g.aliases.some((al) => al.toLowerCase() === alvo)) return true;
    return false;
  });

  return formatarGraduacaoAscau(encontrada, genero);
}

export function isGrupoAscau(perfil) {
  return (perfil?.grupo || '').trim().toUpperCase() === 'ASCAU';
}

/**
 * Retorna { hex, nome } do selo de verificação quando o perfil está verificado.
 * - Não verificado: null (nada aparece)
 * - Grupo diferente de ASCAU ou Estagiário (Corda Cinza): Cinza
 * - ASCAU: cor mais alta da corda (branco < amarelo < azul claro < azul < verde < roxo < marrom < preto < vermelho)
 */
export function getCorSeloVerificado(perfil) {
  if (!perfil?.verificado) return null;

  if (!isGrupoAscau(perfil)) {
    return { hex: CORES_CORDA_TOM.cinza, nome: 'Cinza' };
  }

  const info = getGraduacaoAscauInfo(perfil.graduacaoId || perfil.graduacao, perfil.genero);
  if (!info || !Array.isArray(info.cores) || info.cores.length === 0) {
    return { hex: CORES_CORDA_TOM.cinza, nome: 'Cinza' };
  }

  if (info.id === 'adu-cinza' || info.cores.includes(CORES_CORDA_TOM.cinza)) {
    return { hex: CORES_CORDA_TOM.cinza, nome: 'Cinza' };
  }

  let maior = null;
  info.cores.forEach((corHex) => {
    const encontrada = ORDEM_CORES_CORDA.find(
      (item) => item.hex.toLowerCase() === String(corHex).toLowerCase()
    );
    if (encontrada && (!maior || encontrada.rank > maior.rank)) {
      maior = encontrada;
    }
  });

  if (maior) {
    return { hex: maior.hex, nome: maior.nome };
  }

  return { hex: CORES_CORDA_TOM.cinza, nome: 'Cinza' };
}

export function getTituloValidoPerfil(perfil) {
  if (!perfil?.verificado || !isGrupoAscau(perfil)) return '';
  const info = getGraduacaoAscauInfo(perfil.graduacaoId || perfil.graduacao, perfil.genero);
  return info?.titulo || '';
}

export function getNomeExibicaoPerfil(perfil, fallbackName = '') {
  const nomeBase = (perfil?.displayName || fallbackName || '').trim();
  const titulo = getTituloValidoPerfil(perfil);
  if (titulo && nomeBase) {
    return `${titulo} ${nomeBase}`;
  }
  return nomeBase;
}

export function getTextoGeneroPerfil(perfil) {
  if (!perfil?.genero) return '';
  if (perfil.genero === 'masculino') return 'Masculino';
  if (perfil.genero === 'feminino') return 'Feminino';
  const custom = (perfil.generoCustom || '').trim();
  const pronomes = (perfil.pronomes || '').trim();
  const base = custom ? `Outro (${custom})` : 'Outro';
  return pronomes ? `${base} • ${pronomes}` : base;
}

export function isPerfilCompleto(perfil) {
  if (!perfil) return false;
  const generoValido = ['masculino', 'feminino', 'outro'].includes(perfil.genero);
  const outroValido =
    perfil.genero !== 'outro' ||
    Boolean(perfil.generoCustom?.trim() && perfil.pronomes?.trim());

  return Boolean(
    perfil.displayName?.trim() &&
      generoValido &&
      outroValido &&
      perfil.aniversario?.dia &&
      perfil.aniversario?.mes &&
      perfil.grupo?.trim() &&
      perfil.mestreProfessor?.trim() &&
      perfil.graduacao?.trim()
  );
}
