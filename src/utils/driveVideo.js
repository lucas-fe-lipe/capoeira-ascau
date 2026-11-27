// Converte links de compartilhamento do Google Drive em link incorporável (/preview)
export function converterLinkVideo(url) {
  if (!url || typeof url !== 'string') return null;
  const limpo = url.trim();
  if (!limpo) return null;

  // Padrão 1: https://drive.google.com/file/d/ID_DO_ARQUIVO/view...
  const matchFile = limpo.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (matchFile && matchFile[1]) {
    return {
      tipo: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${matchFile[1]}/preview`,
    };
  }

  // Padrão 2: https://drive.google.com/open?id=ID ou /uc?id=ID
  const matchId = limpo.match(/drive\.google\.com\/(?:open|uc)\?.*id=([a-zA-Z0-9_-]+)/);
  if (matchId && matchId[1]) {
    return {
      tipo: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${matchId[1]}/preview`,
    };
  }

  // Suporte opcional a YouTube caso o professor cole um link do YouTube
  const matchYt = limpo.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{6,})/);
  if (matchYt && matchYt[1]) {
    return {
      tipo: 'iframe',
      embedUrl: `https://www.youtube.com/embed/${matchYt[1]}`,
    };
  }

  // Outro link HTTPS direto
  if (limpo.startsWith('https://')) {
    return {
      tipo: 'iframe',
      embedUrl: limpo,
    };
  }

  return null;
}
