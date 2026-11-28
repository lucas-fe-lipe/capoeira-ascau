import { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { traduzirErroFirebase } from '../utils/firebaseErrors';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';

export default function ConfigModal({
  isOpen,
  onClose,
  tema,
  onToggleTema,
  podeSerAdmin,
  isSuperAdmin,
  modoAdmin,
  onToggleModoAdmin,
  adminEmails,
  onAbrirPerfisAdmin,
}) {
  useVoltar(isOpen, onClose);

  const [novoEmail, setNovoEmail] = useState('');
  const [salvandoEmail, setSalvandoEmail] = useState(false);

  if (!isOpen) return null;

  const handleAdicionarAdmin = async (e) => {
    e.preventDefault();
    const emailLimpo = novoEmail.trim().toLowerCase();
    if (!emailLimpo || !emailLimpo.includes('@')) return;
    if (adminEmails.includes(emailLimpo) || emailLimpo === 'lucasfelipe.np@gmail.com') {
      notificar('Esse e-mail já é administrador.', 'info');
      return;
    }

    setSalvandoEmail(true);
    try {
      const atualizados = [...adminEmails, emailLimpo];
      await setDoc(doc(db, 'config', 'admins'), { emails: atualizados }, { merge: true });
      setNovoEmail('');
      notificar('Administrador adicionado!', 'sucesso');
    } catch (err) {
      notificar(traduzirErroFirebase(err, 'Erro ao salvar administrador.'), 'erro');
    } finally {
      setSalvandoEmail(false);
    }
  };

  const handleRemoverAdmin = async (emailRemover) => {
    setSalvandoEmail(true);
    try {
      const atualizados = adminEmails.filter((e) => e !== emailRemover);
      await setDoc(doc(db, 'config', 'admins'), { emails: atualizados }, { merge: true });
      notificar('Administrador removido.', 'info');
    } catch (err) {
      notificar(traduzirErroFirebase(err, 'Erro ao remover administrador.'), 'erro');
    } finally {
      setSalvandoEmail(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-lg font-bold">Configurações</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 mt-2">
          <label className="flex items-center justify-between py-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium">Tema escuro</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Alternar entre aparência clara e escura
              </p>
            </div>
            <input
              type="checkbox"
              checked={tema === 'escuro'}
              onChange={onToggleTema}
              className="w-5 h-5 accent-red-600 cursor-pointer"
            />
          </label>

          {podeSerAdmin && (
            <div className="py-4 space-y-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-sm font-medium">Modo Administrador</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Permite gerenciar eventos, verificar perfis e editar movimentos
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={modoAdmin}
                  onChange={onToggleModoAdmin}
                  className="w-5 h-5 accent-red-600 cursor-pointer"
                />
              </label>

              {modoAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAbrirPerfisAdmin();
                  }}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold flex items-center justify-between transition-colors"
                >
                  <span>Perfis cadastrados e verificação ASCAU</span>
                  <span className="text-zinc-400 text-base">›</span>
                </button>
              )}

              {modoAdmin && isSuperAdmin && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                    E-mails de administradores adicionais
                  </p>

                  <form onSubmit={handleAdicionarAdmin} className="flex gap-2">
                    <input
                      type="email"
                      value={novoEmail}
                      onChange={(e) => setNovoEmail(e.target.value)}
                      placeholder="professor@email.com"
                      className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={salvandoEmail}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                    >
                      Adicionar
                    </button>
                  </form>

                  {adminEmails.length > 0 ? (
                    <ul className="space-y-1.5">
                      {adminEmails.map((em) => (
                        <li
                          key={em}
                          className="flex items-center justify-between text-xs bg-white dark:bg-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800"
                        >
                          <span className="truncate">{em}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoverAdmin(em)}
                            className="text-red-500 hover:text-red-400 ml-2 font-medium"
                          >
                            Remover
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[11px] text-zinc-400">
                      Nenhum outro administrador cadastrado além de lucasfelipe.np@gmail.com.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
