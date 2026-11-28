export function comprimirImagemPerfil(file, maxTamanho = 720) {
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
        const lado = Math.min(img.width, img.height);
        const sx = (img.width - lado) / 2;
        const sy = (img.height - lado) / 2;
        const tamanhoFinal = Math.min(lado, maxTamanho);

        const canvas = document.createElement('canvas');
        canvas.width = tamanhoFinal;
        canvas.height = tamanhoFinal;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        ctx.drawImage(img, sx, sy, lado, lado, 0, 0, tamanhoFinal, tamanhoFinal);

        let quality = 0.88;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 450000 && quality > 0.72) {
          quality -= 0.04;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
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
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 260000 && quality > 0.4) {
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
