import { useState, useEffect } from 'react';
import { ouvirToasts } from '../utils/toast';

export default function Toaster() {
  const [lista, setLista] = useState([]);

  useEffect(() => {
    return ouvirToasts((novo) => {
      setLista((prev) => [...prev, novo]);
      setTimeout(() => {
        setLista((prev) => prev.filter((item) => item.id !== novo.id));
      }, 3200);
    });
  }, []);

  if (lista.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] flex flex-col gap-2 w-[90%] max-w-sm pointer-events-none">
      {lista.map((t) => {
        const cor =
          t.tipo === 'erro'
            ? 'bg-red-600 text-white'
            : t.tipo === 'sucesso'
            ? 'bg-emerald-600 text-white'
            : 'bg-zinc-800 text-zinc-100 border border-zinc-700';
        return (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-center transition-all ${cor}`}
          >
            {t.texto}
          </div>
        );
      })}
    </div>
  );
}
