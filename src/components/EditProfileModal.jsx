import { useState, useEffect, useRef } from 'react';
import { updateProfile, deleteUser, signOut } from 'firebase/auth';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { comprimirImagemPerfil } from '../utils/imageCompress';
import {
  OPCOES_GENERO,
  OPCOES_PRONOMES,
  GRADUACOES_ASCAU_INFANTIL,
  GRADUACOES_ASCAU_ADULTO,
  formatarGraduacaoAscau,
  getGraduacaoAscauById,
  getGraduacaoAscauInfo,
} from '../data/graduacoesData';
import { traduzirErroFirebase } from '../utils/firebaseErrors';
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

export default function EditProfileModal({
  isOpen,
  onClose,
  user,
  perfil,
  onProfileUpdated,
  obrigatorio = false,
}) {
  useVoltar(isOpen && !obrigatorio, onClose);

  const [nome, setNome] = useState('');
  const [avatar, setAvatar] = useState('');
  const [genero, setGenero] = useState('masculino');
  const [generoCustom, setGeneroCustom] = useState('');
  const [pronomes, setPronomes] = useState('');
  const [dia, setDia] = useState('');
  const [mes, setMes] = useState('');
  const [ano, setAno] = useState('');
  const [grupoTipo, setGrupoTipo] = useState('ASCAU');
  const [grupoOutro, setGrupoOutro] = useState('');
  const [mestreProfessor, setMestreProfessor] = useState('');
  const [graduacaoAscauId, setGraduacaoAscauId] = useState(GRADUACOES_ASCAU_INFANTIL[0].id);
  const [graduacaoOutro, setGraduacaoOutro] = useState('');

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (isOpen && user) {
      setNome(perfil?.displayName || user.displayName || '');
      setAvatar(perfil?.avatar || user.photoURL || '');

      const generoSalvo = ['masculino', 'feminino', 'outro'].includes(perfil?.genero)
        ? perfil.genero
        : 'masculino';
      setGenero(generoSalvo);
      setGeneroCustom(perfil?.generoCustom || '');
      setPronomes(perfil?.pronomes || '');

      setDia(perfil?.aniversario?.dia || '');
      setMes(perfil?.aniversario?.mes || '');
      setAno(perfil?.aniversario?.ano || '');

      const grupoSalvo = (perfil?.grupo || '').trim();
      if (!grupoSalvo || grupoSalvo.toUpperCase() === 'ASCAU') {
        setGrupoTipo('ASCAU');
        setGrupoOutro('');
        const info = getGraduacaoAscauInfo(
          perfil?.graduacaoId || perfil?.graduacao,
          generoSalvo
        );
        setGraduacaoAscauId(info ? info.id : GRADUACOES_ASCAU_INFANTIL[0].id);
        setGraduacaoOutro('');
      } else {
        setGrupoTipo('OUTRO');
        setGrupoOutro(grupoSalvo);
        setGraduacaoOutro(perfil?.graduacao || '');
        setGraduacaoAscauId(GRADUACOES_ASCAU_INFANTIL[0].id);
      }

      setMestreProfessor(perfil?.mestreProfessor || '');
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
      const comprimida = await comprimirImagemPerfil(file, 720);
      setAvatar(comprimida);
      notificar('Foto atualizada! Clique em Salvar para confirmar.', 'info');
    } catch (err) {
      setErro(err.message || 'Erro ao processar imagem.');
    }
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    setErro('');

    const nomeLimpo = nome.trim();
    const generoCustomLimpo = genero === 'outro' ? generoCustom.trim() : '';
    const pronomesLimpo = genero === 'outro' ? pronomes.trim() : '';
    const grupoFinal = grupoTipo === 'ASCAU' ? 'ASCAU' : grupoOutro.trim();
    const mestreLimpo = mestreProfessor.trim();

    const infoAscau =
      grupoTipo === 'ASCAU' ? getGraduacaoAscauById(graduacaoAscauId, genero) : null;
    const graduacaoFinal =
      grupoTipo === 'ASCAU' ? infoAscau?.label || '' : graduacaoOutro.trim();

    if (!nomeLimpo) {
      setErro('Informe seu Nome ou Apelido de Capoeira.');
      return;
    }
    if (genero === 'outro' && !generoCustomLimpo) {
      setErro('Informe qual é o seu gênero.');
      return;
    }
    if (genero === 'outro' && !pronomesLimpo) {
      setErro('Escolha ou digite seus pronomes.');
      return;
    }
    if (!dia || !mes) {
      setErro('Selecione o dia e o mês do seu aniversário.');
      return;
    }
    if (!grupoFinal) {
      setErro('Informe o nome do seu grupo de capoeira.');
      return;
    }
    if (!mestreLimpo) {
      setErro('Informe seu Mestre ou Professor(a).');
      return;
    }
    if (!graduacaoFinal) {
      setErro('Informe sua graduação.');
      return;
    }

    setSalvando(true);
    try {
      await updateProfile(user, { displayName: nomeLimpo });

      const aniversario = {
        dia,
        mes,
        ano: ano.trim(),
      };

      const infoAnterior = getGraduacaoAscauInfo(
        perfil?.graduacaoId || perfil?.graduacao,
        perfil?.genero
      );

      const manteveGrupoEGraduacao =
        perfil?.verificado === true &&
        (perfil?.grupo || '').trim().toUpperCase() === grupoFinal.toUpperCase() &&
        (
          (infoAnterior && infoAscau && infoAnterior.id === infoAscau.id) ||
          (perfil?.graduacao || '').trim() === graduacaoFinal
        );

      await setDoc(
        doc(db, 'users', user.uid),
        {
          email: (user.email || '').toLowerCase(),
          displayName: nomeLimpo,
          avatar: avatar || '',
          genero,
          generoCustom: generoCustomLimpo,
          pronomes: pronomesLimpo,
          aniversario,
          grupo: grupoFinal,
          mestreProfessor: mestreLimpo,
          graduacaoId: grupoTipo === 'ASCAU' ? graduacaoAscauId : '',
          graduacao: graduacaoFinal,
          perfilCompleto: true,
          verificado: manteveGrupoEGraduacao ? true : false,
        },
        { merge: true }
      );

      notificar(
        obrigatorio ? 'Perfil cadastrado com sucesso!' : 'Perfil atualizado.',
        'sucesso'
      );
      if (onProfileUpdated) onProfileUpdated();
      if (!obrigatorio) onClose();
    } catch (err) {
      setErro(traduzirErroFirebase(err, 'Não foi possível salvar o perfil.'));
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
      setErro(traduzirErroFirebase(err, 'Erro ao excluir conta.'));
      setConfirmarExclusao(false);
    } finally {
      setSalvando(false);
    }
  };

  const infoAscauSelecionada =
    grupoTipo === 'ASCAU' ? getGraduacaoAscauById(graduacaoAscauId, genero) : null;

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-[65] p-4"
      onClick={obrigatorio ? undefined : onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold">
              {obrigatorio ? 'Complete seu perfil' : 'Editar perfil'}
            </h2>
            {obrigatorio && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Preencha os dados abaixo para finalizar a criação da sua conta.
              </p>
            )}
          </div>
          {!obrigatorio && (
            <button
              type="button"
              onClick={onClose}
              className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white text-2xl leading-none"
            >
              &times;
            </button>
          )}
        </div>

        {erro && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-red-600 dark:text-red-300 text-xs">
            {erro}
          </div>
        )}

        <form onSubmit={handleSalvar} className="space-y-4">
          <div className="flex flex-col items-center gap-2.5">
            <div
              onClick={() => fileRef.current?.click()}
              className="w-24 h-24 rounded-full bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-300 dark:border-zinc-700 flex items-center justify-center overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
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
                {avatar ? 'Mudar foto' : 'Adicionar foto'}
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

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Nome ou Apelido *
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Tornado"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Gênero e Pronomes */}
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Gênero *
            </label>
            <div className="grid grid-cols-3 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl">
              {OPCOES_GENERO.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setGenero(op.id)}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    genero === op.id
                      ? 'bg-white dark:bg-zinc-800 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>

            {genero === 'outro' && (
              <div className="mt-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Qual gênero? *
                  </label>
                  <input
                    type="text"
                    required
                    value={generoCustom}
                    onChange={(e) => setGeneroCustom(e.target.value)}
                    placeholder="Ex.: Não-binário, Agênero, Fluido..."
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-zinc-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Pronomes *
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {OPCOES_PRONOMES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPronomes(p)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          pronomes.toLowerCase() === p.toLowerCase()
                            ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                            : 'bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={pronomes}
                    onChange={(e) => setPronomes(e.target.value)}
                    placeholder="Ou digite seus pronomes (ex.: Elu/Delu)"
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Aniversário (ano opcional) *
            </label>
            <div className="grid grid-cols-3 gap-2">
              <select
                required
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
                required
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

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Grupo *
            </label>
            <div className="grid grid-cols-2 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setGrupoTipo('ASCAU')}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  grupoTipo === 'ASCAU'
                    ? 'bg-white dark:bg-zinc-800 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                }`}
              >
                ASCAU
              </button>
              <button
                type="button"
                onClick={() => setGrupoTipo('OUTRO')}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  grupoTipo === 'OUTRO'
                    ? 'bg-white dark:bg-zinc-800 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                }`}
              >
                Outro
              </button>
            </div>

            {grupoTipo === 'OUTRO' && (
              <input
                type="text"
                required
                value={grupoOutro}
                onChange={(e) => setGrupoOutro(e.target.value)}
                placeholder="Digite o nome do grupo"
                className="mt-2 w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Mestre / Professor(a) *
            </label>
            <input
              type="text"
              required
              value={mestreProfessor}
              onChange={(e) => setMestreProfessor(e.target.value)}
              placeholder="Nome do seu Mestre ou Professor(a)"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Graduação *
            </label>

            {grupoTipo === 'ASCAU' ? (
              <>
                <select
                  required
                  value={graduacaoAscauId}
                  onChange={(e) => setGraduacaoAscauId(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
                >
                  <optgroup label="Infantil">
                    {GRADUACOES_ASCAU_INFANTIL.map((g) => {
                      const fmt = formatarGraduacaoAscau(g, genero);
                      return (
                        <option key={g.id} value={g.id}>
                          {fmt.label}
                        </option>
                      );
                    })}
                  </optgroup>
                  <optgroup label="Adulto">
                    {GRADUACOES_ASCAU_ADULTO.map((g) => {
                      const fmt = formatarGraduacaoAscau(g, genero);
                      return (
                        <option key={g.id} value={g.id}>
                          {fmt.label}
                        </option>
                      );
                    })}
                  </optgroup>
                </select>

                {infoAscauSelecionada && (
                  <div className="mt-2 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2.5">
                    <div className="flex items-center gap-1 shrink-0">
                      {infoAscauSelecionada.cores.map((cor, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-full border border-black/20 dark:border-white/25"
                          style={{ backgroundColor: cor }}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                      Título correspondente:{' '}
                      <strong className="text-zinc-800 dark:text-zinc-200">
                        {infoAscauSelecionada.titulo}
                      </strong>
                      {perfil?.verificado &&
                      (perfil?.grupo || '').toUpperCase() === 'ASCAU' &&
                      (perfil?.graduacaoId === graduacaoAscauId ||
                        perfil?.graduacao === infoAscauSelecionada.label)
                        ? ' (perfil verificado).'
                        : ' (válido após verificação do administrador).'}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <input
                type="text"
                required
                value={graduacaoOutro}
                onChange={(e) => setGraduacaoOutro(e.target.value)}
                placeholder="Ex.: Professor ou Corda amarela"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {salvando
              ? 'Salvando...'
              : obrigatorio
                ? 'Concluir cadastro'
                : 'Salvar alterações'}
          </button>
        </form>

        {obrigatorio ? (
          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 text-center">
            <button
              type="button"
              onClick={async () => {
                await signOut(auth);
                notificar('Você saiu da conta.', 'info');
              }}
              className="text-xs text-zinc-500 hover:text-red-500 transition-colors"
            >
              Sair desta conta
            </button>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
