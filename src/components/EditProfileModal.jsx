import { useState, useEffect, useRef } from 'react';
import { updateProfile, deleteUser } from 'firebase/auth';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { comprimirImagemPerfil } from '../utils/imageCompress';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';
import Avatar from './Avatar';

const MESES = [
  { v: '01', l: 'Janeiro' },
  { v: '02', l: 'Fevereiro' },
  { v: '03', l: 'Março' },
  { v: '04', l: 'Abril' },
  { v: '05', l: 'Maio' },
  { v: '06', l: 'Junho' },
  { v: '07', l: 'Julho' },
  { v: '08', l: 'Agosto' },
  { v: '09', l: 'Setembro' },
  { v: '10', l: 'Outubro' },
  { v: '11', l: 'Novembro' },
  { v: '12', l: 'Dezembro' },
];

export default function EditProfileModal({ isOpen, onClose, user, perfil, onProfileUpdated }) {
  useVoltar(isOpen, onClose);

  const [nome, setNome] = useState('');
  const [avatar, setAvatar] = useState('');
  const [dia, setDia] = useState('');
  const [mes, setMes] = useState('');
  const [ano, setAno] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (isOpen && user) {
      setNome(perfil?.displayName || user.displayName || '');
      setAvatar(perfil?.avatar || '');
      setDia(perfil?.aniversario?.dia || '');
      setMes(perfil?.aniversario?.mes || '');
      setAno(perfil?.aniversario?.ano || '');
      setErro('');
      setConfirmarExclusao(false);
    }
  }, [isOpen, user, perfil]);

  if (!isOpen || !user) return null;

  const handleSelecionarFoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setErro('');
      const comprimida = await comprimirImagemPerfil(file, 256);
      setAvatar(comprimida);
      const kb = Math.round((comprimida.length * 3) / 4 / 1024);
      notificar(`Foto comprimida (${kb} KB). Clique em Salvar.`, 'info');
    } catch (err) {
      setErro(err.message || 'Erro ao processar imagem.');
    }
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      const nomeLimpo = nome.trim();
      await updateProfile(user, { displayName: nomeLimpo });

      const aniversario =
        dia && mes
          ? {
              dia,
              mes,
              ano: ano.trim(),
            }
          : null;

      await setDoc(
        doc(db, 'users', user.uid),
        {
          displayName: nomeLimpo,
          avatar: avatar || '',
          aniversario,
        },
        { merge: true }
      );

      notificar('Perfil atualizado.', 'sucesso');
      if (onProfileUpdated) onProfileUpdated();
      onClose();
    } catch (err) {
      setErro(err.message || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluirConta = async () => {
    if (!confirmarExclusao) {
      setConfirmarExclusao(true);
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await deleteDoc(doc(db, 'users', user.uid));
      await deleteUser(user);
      notificar('Conta excluída.', 'info');
      onClose();
    } catch (err) {
      if (err?.code === 'auth/requires-recent-login') {
        setErro('Por segurança, saia da conta, entre novamente e tente excluir de novo.');
      } else {
        setErro(err.message || 'Erro ao excluir conta.');
      }
      setConfirmarExclusao(false);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-[60] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">Editar perfil</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {erro && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-red-600 dark:text-red-300 text-xs">
            {erro}
          </div>
        )}

        <form onSubmit={handleSalvar} className="space-y-4">
          {/* Foto de perfil com compressão automática */}
          <div className="flex flex-col items-center gap-3">
            <div
              onClick={() => fileRef.current?.click()}
              className="w-24 h-24 rounded-full border-2 border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
              title="Alterar foto"
            >
              <Avatar src={avatar} iconSize="w-10 h-10" />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Mudar foto
              </button>
              {avatar && (
                <button
                  type="button"
                  onClick={() => setAvatar('')}
                  className="text-xs text-zinc-500 hover:text-red-500 transition-colors"
                >
                  Remover
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleSelecionarFoto}
              className="hidden"
            />
          </div>

          {/* Nome */}
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Nome ou Apelido de Capoeira
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Aniversário (ano opcional) */}
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Aniversário (ano opcional)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={dia}
                onChange={(e) => setDia(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-2.5 py-2.5 text-sm focus:outline-none"
              >
                <option value="">Dia</option>
                {Array.from({ length: 31 }, (_, i) => {
                  const v = String(i + 1).padStart(2, '0');
                  return (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  );
                })}
              </select>

              <select
                value={mes}
                onChange={(e) => setMes(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-2.5 py-2.5 text-sm focus:outline-none"
              >
                <option value="">Mês</option>
                {MESES.map((m) => (
                  <option key={m.v} value={m.v}>
                    {m.l}
                  </option>
                ))}
              </select>

              <input
                type="number"
                inputMode="numeric"
                min="1920"
                max={new Date().getFullYear()}
                value={ano}
                onChange={(e) => setAno(e.target.value.slice(0, 4))}
                placeholder="Ano (opc.)"
                className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-2.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>

        {/* Excluir conta */}
        <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            disabled={salvando}
            onClick={handleExcluirConta}
            className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium transition-colors"
          >
            {confirmarExclusao
              ? 'Tem certeza? Clique novamente para excluir definitivamente'
              : 'Excluir conta'}
          </button>
        </div>
      </div>
    </div>
  );
}
