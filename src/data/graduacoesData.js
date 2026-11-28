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
    baseNome: '1. Corda Branca',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca],
    aliases: ['corda branca'],
  },
  {
    id: 'inf-2',
    categoria: 'infantil',
    baseNome: '2. Ponta Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
    aliases: ['ponta amarela'],
  },
  {
    id: 'inf-3',
    categoria: 'infantil',
    baseNome: '3. Ponta Amarela e Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azulClaro],
    aliases: ['ponta amarela e azul claro'],
  },
  {
    id: 'inf-4',
    categoria: 'infantil',
    baseNome: '4. Ponta Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.azulClaro],
    aliases: ['ponta azul claro'],
  },
  {
    id: 'inf-5',
    categoria: 'infantil',
    baseNome: '5. C. Branca e Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
    aliases: ['corda branca e amarela', 'c. branca e amarela'],
  },
  {
    id: 'inf-6',
    categoria: 'infantil',
    baseNome: '6. C. Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.amarela],
    aliases: ['corda amarela', 'c. amarela'],
  },
  {
    id: 'inf-7',
    categoria: 'infantil',
    baseNome: '7. C. Branca e Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.azulClaro],
    aliases: ['corda branca e azul claro', 'c. branca e azul claro'],
  },
  {
    id: 'inf-8',
    categoria: 'infantil',
    baseNome: '8. C. Amarela e Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azulClaro],
    aliases: ['corda amarela e azul claro', 'c. amarela e azul claro'],
  },
  {
    id: 'inf-9',
    categoria: 'infantil',
    baseNome: '9. C. Azul Claro',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.azulClaro],
    aliases: ['corda azul claro', 'c. azul claro'],
  },
];

export const GRADUACOES_ASCAU_ADULTO = [
  {
    id: 'adu-1',
    categoria: 'adulto',
    baseNome: '1. Corda Branca',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca],
    aliases: ['1. corda branca'],
  },
  {
    id: 'adu-2',
    categoria: 'adulto',
    baseNome: '2. C. Branca e Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
    aliases: ['2. c. branca e amarela'],
  },
  {
    id: 'adu-3',
    categoria: 'adulto',
    baseNome: '3. C. Amarela',
    temTituloProprio: false,
    titulos: TITULO_ALUNO,
    cores: [CORES_CORDA_TOM.amarela],
    aliases: ['3. c. amarela'],
  },
  {
    id: 'adu-4',
    categoria: 'adulto',
    baseNome: '4. C. Amarela e Azul',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Graduado',
      feminino: 'Est. a Graduada',
      outro: 'Est. a Graduado(a)',
    },
    cores: [CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azul],
    aliases: ['corda amarela e azul (est. a graduado)', '4. c. amarela e azul'],
  },
  {
    id: 'adu-5',
    categoria: 'adulto',
    baseNome: '5. C. Azul',
    temTituloProprio: true,
    titulos: {
      masculino: 'Graduado',
      feminino: 'Graduada',
      outro: 'Graduado(a)',
    },
    cores: [CORES_CORDA_TOM.azul],
    aliases: ['corda azul (graduado)', '5. c. azul'],
  },
  {
    id: 'adu-6',
    categoria: 'adulto',
    baseNome: '6. C. Azul e Verde',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Instrutor',
      feminino: 'Est. a Instrutora',
      outro: 'Est. a Instrutor(a)',
    },
    cores: [CORES_CORDA_TOM.azul, CORES_CORDA_TOM.verde],
    aliases: ['corda azul e verde (est. a instrutor)', '6. c. azul e verde'],
  },
  {
    id: 'adu-7',
    categoria: 'adulto',
    baseNome: '7. C. Verde',
    temTituloProprio: true,
    titulos: {
      masculino: 'Instrutor',
      feminino: 'Instrutora',
      outro: 'Instrutor(a)',
    },
    cores: [CORES_CORDA_TOM.verde],
    aliases: ['corda verde (instrutor)', '7. c. verde'],
  },
  {
    id: 'adu-8',
    categoria: 'adulto',
    baseNome: '8. C. Verde e Roxa',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Professor',
      feminino: 'Est. a Professora',
      outro: 'Est. a Professor(a)',
    },
    cores: [CORES_CORDA_TOM.verde, CORES_CORDA_TOM.roxa],
    aliases: ['corda verde e roxa (est. a professor)', '8. c. verde e roxa'],
  },
  {
    id: 'adu-9',
    categoria: 'adulto',
    baseNome: '9. C. Roxa',
    temTituloProprio: true,
    titulos: {
      masculino: 'Professor',
      feminino: 'Professora',
      outro: 'Professor(a)',
    },
    cores: [CORES_CORDA_TOM.roxa],
    aliases: ['corda roxa (professor)', '9. c. roxa'],
  },
  {
    id: 'adu-10',
    categoria: 'adulto',
    baseNome: '10. C. Roxa e Marrom',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Contramestre',
      feminino: 'Est. a Contramestra',
      outro: 'Est. a Contramestre(a)',
    },
    cores: [CORES_CORDA_TOM.roxa, CORES_CORDA_TOM.marrom],
    aliases: ['corda roxa e marrom (est. a contramestre)', '10. c. roxa e marrom'],
  },
  {
    id: 'adu-11',
    categoria: 'adulto',
    baseNome: '11. C. Marrom',
    temTituloProprio: true,
    titulos: {
      masculino: 'Contramestre',
      feminino: 'Contramestra',
      outro: 'Contramestre(a)',
    },
    cores: [CORES_CORDA_TOM.marrom],
    aliases: ['corda marrom (contramestre)', '11. c. marrom'],
  },
  {
    id: 'adu-12',
    categoria: 'adulto',
    baseNome: '12. C. Marrom e Preta',
    temTituloProprio: true,
    titulos: {
      masculino: 'Est. a Mestrando',
      feminino: 'Est. a Mestranda',
      outro: 'Est. a Mestrando(a)',
    },
    cores: [CORES_CORDA_TOM.marrom, CORES_CORDA_TOM.preta],
    aliases: ['corda marrom e preta (est. a mestrando)', '12. c. marrom e preta'],
  },
  {
    id: 'adu-13',
    categoria: 'adulto',
    baseNome: '13. C. Preta',
    temTituloProprio: true,
    titulos: {
      masculino: 'Mestrando',
      feminino: 'Mestranda',
      outro: 'Mestrando(a)',
    },
    cores: [CORES_CORDA_TOM.preta],
    aliases: ['corda preta (mestrando)', '13. c. preta'],
  },
  {
    id: 'adu-14',
    categoria: 'adulto',
    baseNome: '14. C. Vermelha',
    temTituloProprio: true,
    titulos: {
      masculino: 'Mestre',
      feminino: 'Mestra',
      outro: 'Mestre(a)',
    },
    cores: [CORES_CORDA_TOM.vermelha],
    aliases: ['corda vermelha (mestre)', '14. c. vermelha'],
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
    aliases: ['corda cinza (estagiário)', 'corda cinza'],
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
