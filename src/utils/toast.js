const ouvintes = new Set();

export function notificar(texto, tipo = 'info') {
  const item = { id: Date.now() + Math.random(), texto, tipo };
  ouvintes.forEach((fn) => fn(item));
}

export function ouvirToasts(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}
