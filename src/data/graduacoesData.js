// Tons exatos extraídos da tabela oficial de cores das cordas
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

export const GRADUACOES_ASCAU_TIPO_1 = [
  {
    id: 't1-branca',
    label: 'Corda Branca',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.branca],
  },
  {
    id: 't1-ponta-amarela',
    label: 'Ponta Amarela',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
  },
  {
    id: 't1-ponta-amarela-azul-claro',
    label: 'Ponta Amarela e Azul Claro',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azulClaro],
  },
  {
    id: 't1-ponta-azul-claro',
    label: 'Ponta Azul Claro',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.azulClaro],
  },
  {
    id: 't1-branca-amarela',
    label: 'Corda Branca e Amarela',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.amarela],
  },
  {
    id: 't1-amarela',
    label: 'Corda Amarela',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.amarela],
  },
  {
    id: 't1-branca-azul-claro',
    label: 'Corda Branca e Azul Claro',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.branca, CORES_CORDA_TOM.azulClaro],
  },
  {
    id: 't1-amarela-azul-claro',
    label: 'Corda Amarela e Azul Claro',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azulClaro],
  },
  {
    id: 't1-azul-claro',
    label: 'Corda Azul Claro',
    titulo: 'Aluno',
    cores: [CORES_CORDA_TOM.azulClaro],
  },
];

export const GRADUACOES_ASCAU_TIPO_2 = [
  {
    id: 't2-amarela-azul',
    label: 'Corda Amarela e Azul (Est. a Graduado)',
    titulo: 'Est. a Graduado',
    cores: [CORES_CORDA_TOM.amarela, CORES_CORDA_TOM.azul],
  },
  {
    id: 't2-azul',
    label: 'Corda Azul (Graduado)',
    titulo: 'Graduado',
    cores: [CORES_CORDA_TOM.azul],
  },
  {
    id: 't2-azul-verde',
    label: 'Corda Azul e Verde (Est. a Instrutor)',
    titulo: 'Est. a Instrutor',
    cores: [CORES_CORDA_TOM.azul, CORES_CORDA_TOM.verde],
  },
  {
    id: 't2-verde',
    label: 'Corda Verde (Instrutor)',
    titulo: 'Instrutor',
    cores: [CORES_CORDA_TOM.verde],
  },
  {
    id: 't2-verde-roxa',
    label: 'Corda Verde e Roxa (Est. a Professor)',
    titulo: 'Est. a Professor',
    cores: [CORES_CORDA_TOM.verde, CORES_CORDA_TOM.roxa],
  },
  {
    id: 't2-cinza',
    label: 'Corda Cinza (Estagiário)',
    titulo: 'Estagiário',
    cores: [CORES_CORDA_TOM.cinza],
  },
  {
    id: 't2-roxa',
    label: 'Corda Roxa (Professor)',
    titulo: 'Professor',
    cores: [CORES_CORDA_TOM.roxa],
  },
  {
    id: 't2-roxa-marrom',
    label: 'Corda Roxa e Marrom (Est. a Contramestre)',
    titulo: 'Est. a Contramestre',
    cores: [CORES_CORDA_TOM.roxa, CORES_CORDA_TOM.marrom],
  },
  {
    id: 't2-marrom',
    label: 'Corda Marrom (Contramestre)',
    titulo: 'Contramestre',
    cores: [CORES_CORDA_TOM.marrom],
  },
  {
    id: 't2-marrom-preta',
    label: 'Corda Marrom e Preta (Est. a Mestrando)',
    titulo: 'Est. a Mestrando',
    cores: [CORES_CORDA_TOM.marrom, CORES_CORDA_TOM.preta],
  },
  {
    id: 't2-preta',
    label: 'Corda Preta (Mestrando)',
    titulo: 'Mestrando',
    cores: [CORES_CORDA_TOM.preta],
  },
  {
    id: 't2-vermelha',
    label: 'Corda Vermelha (Mestre)',
    titulo: 'Mestre',
    cores: [CORES_CORDA_TOM.vermelha],
  },
];

export const TODAS_GRADUACOES_ASCAU = [
  ...GRADUACOES_ASCAU_TIPO_1,
  ...GRADUACOES_ASCAU_TIPO_2,
];

export function isGrupoAscau(perfil) {
  return (perfil?.grupo || '').trim().toUpperCase() === 'ASCAU';
}

export function getGraduacaoAscauInfo(graduacaoLabel) {
  if (!graduacaoLabel || typeof graduacaoLabel !== 'string') return null;
  const alvo = graduacaoLabel.trim().toLowerCase();
  return TODAS_GRADUACOES_ASCAU.find((g) => g.label.toLowerCase() === alvo) || null;
}

export function getTituloValidoPerfil(perfil) {
  if (!perfil?.verificado || !isGrupoAscau(perfil)) return '';
  const info = getGraduacaoAscauInfo(perfil.graduacao);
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

export function getCoresBordaPerfil(perfil) {
  if (!perfil?.verificado || !isGrupoAscau(perfil)) return null;
  const info = getGraduacaoAscauInfo(perfil.graduacao);
  return info?.cores || null;
}

export function isPerfilCompleto(perfil) {
  if (!perfil) return false;
  return Boolean(
    perfil.displayName?.trim() &&
      perfil.aniversario?.dia &&
      perfil.aniversario?.mes &&
      perfil.grupo?.trim() &&
      perfil.mestreProfessor?.trim() &&
      perfil.graduacao?.trim()
  );
}
