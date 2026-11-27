export function comprimirImagemPerfil(file, tamanho = 256) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Erro ao ler a imagem.'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Não foi possível carregar a imagem.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = tamanho;
        canvas.height = tamanho;
        const ctx = canvas.getContext('2d');

        const lado = Math.min(img.width, img.height);
        const sx = (img.width - lado) / 2;
        const sy = (img.height - lado) / 2;

        ctx.drawImage(img, sx, sy, lado, lado, 0, 0, tamanho, tamanho);

        let dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        if (dataUrl.length > 65000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.52);
        }
        resolve(dataUrl);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function comprimirImagemEvento(file, maxLado = 900) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Erro ao ler a imagem.'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Não foi possível carregar a imagem.'));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxLado || h > maxLado) {
          if (w >= h) {
            h = Math.round((h * maxLado) / w);
            w = maxLado;
          } else {
            w = Math.round((w * maxLado) / h);
            h = maxLado;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 260000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function normalizarUrlImagemEvento(url) {
  if (!url || typeof url !== 'string') return '';
  const limpo = url.trim();
  if (!limpo) return '';
  if (limpo.startsWith('data:image/')) return limpo;

  const matchDriveFile = limpo.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (matchDriveFile && matchDriveFile[1]) {
    return `https://lh3.googleusercontent.com/d/${matchDriveFile[1]}`;
  }

  const matchDriveId = limpo.match(/drive\.google\.com\/(?:open|uc)\?.*id=([a-zA-Z0-9_-]+)/);
  if (matchDriveId && matchDriveId[1]) {
    return `https://lh3.googleusercontent.com/d/${matchDriveId[1]}`;
  }

  return limpo;
}
