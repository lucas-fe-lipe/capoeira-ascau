import { useState, useEffect, useRef } from 'react';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import {
  comprimirImagemEvento,
  normalizarUrlImagemEvento,
} from '../utils/imageCompress';
import {
  formatarPeriodoEventoCurto,
  isCorClara,
} from '../utils/icsExport';
import { traduzirErroFirebase } from '../utils/firebaseErrors';
import { notificar } from '../utils/toast';
import useVoltar from '../hooks/useVoltar';

const CORES_EVENTO = [
  { nome: 'Vermelho ASCAU', hex: '#b50000' },
  { nome: 'Azul', hex: '#004aad' },
  { nome: 'Verde', hex: '#008b44' },
  { nome: 'Amarelo', hex: '#ffde59' },
  { nome: 'Azul Claro', hex: '#38b6ff' },
  { nome: 'Roxo', hex: '#8900ab' },
  { nome: 'Marrom', hex: '#6e340f' },
  { nome: 'Preto', hex: '#232323' },
  { nome: 'Cinza', hex: '#737373' },
  { nome: 'Laranja', hex: '#ea580c' },
];

export default function EventoFormModal({ isOpen, onClose, eventoParaEditar = null }) {
  useVoltar(isOpen, onClose);

  const [nome, setNome] = useState('');
  const [data, setData] = useState('');
  const [duracaoMultiplosDias, setDuracaoMultiplosDias] = useState(false);
  const [dataFim, setDataFim] = useState('');
  const [horario, setHorario] = useState('');
  const [local, setLocal] = useState('');
  const [detalhes, setDetalhes] = useState('');
  const [usarImagem, setUsarImagem] = useState(true);
  const [imagem, setImagem] = useState('');
  const [linkImagem, setLinkImagem] = useState('');
  const [cor, setCor] = useState('#b50000');

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (eventoParaEditar) {
        const inicio = eventoParaEditar.data || '';
        const fim = eventoParaEditar.dataFim || '';
        const temFimDiferente = Boolean(fim && fim > inicio);

        setNome(eventoParaEditar.nome || '');
        setData(inicio);
        setDuracaoMultiplosDias(temFimDiferente);
        setDataFim(temFimDiferente ? fim : '');
        setHorario(eventoParaEditar.horario || '');
        setLocal(eventoParaEditar.local || '');
        setDetalhes(eventoParaEditar.detalhes || '');
        const temImg = Boolean(eventoParaEditar.imagem);
        setUsarImagem(temImg);
        setImagem(eventoParaEditar.imagem || '');
        setLinkImagem(
          eventoParaEditar.imagem && !eventoParaEditar.imagem.startsWith('data:image/')
            ? eventoParaEditar.imagem
            : ''
        );
        setCor(eventoParaEditar.cor || '#b50000');
      } else {
        setNome('');
        setData('');
        setDuracaoMultiplosDias(false);
        setDataFim('');
        setHorario('');
        setLocal('');
        setDetalhes('');
        setUsarImagem(true);
        setImagem('');
        setLinkImagem('');
        setCor('#b50000');
      }
      setErro('');
    }
  }, [isOpen, eventoParaEditar]);

  if (!isOpen) return null;

  const handleSelecionarArquivo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setErro('');
      const comprimida = await comprimirImagemEvento(file, 900);
      setImagem(comprimida);
      setLinkImagem('');
      notificar('Arte carregada com sucesso.', 'info');
    } catch (err) {
      setErro(err.message || 'Não foi possível processar a imagem.');
    }
  };

  const handleAplicarLink = (val) => {
    setLinkImagem(val);
    const normalizada = normalizarUrlImagemEvento(val);
    setImagem(normalizada);
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    setErro('');

    if (!nome.trim()) {
      setErro('Informe o nome do evento.');
      return;
    }
    if (!data) {
      setErro('Informe a data de início do evento.');
      return;
    }
    if (duracaoMultiplosDias) {
      if (!dataFim) {
        setErro('Informe a data de fim do evento.');
        return;
      }
      if (dataFim < data) {
        setErro('A data de fim deve ser igual ou posterior à data de início.');
        return;
      }
    }
    if (!horario) {
      setErro('Informe o horário do evento.');
      return;
    }

    const imagemFinal = usarImagem ? normalizarUrlImagemEvento(imagem) : '';
    if (usarImagem && !imagemFinal) {
      setErro('Envie uma arte/imagem ou mude para a opção "Sem imagem (cor)".');
      return;
    }

    const dataFimFinal = duracaoMultiplosDias && dataFim && dataFim > data ? dataFim : '';

    setSalvando(true);
    try {
      const payload = {
        nome: nome.trim(),
        data,
        dataFim: dataFimFinal,
        horario,
        local: local.trim(),
        detalhes: detalhes.trim(),
        imagem: imagemFinal,
        cor: cor || '#b50000',
        atualizadoEm: serverTimestamp(),
      };

      if (eventoParaEditar?.id) {
        await updateDoc(doc(db, 'eventos', eventoParaEditar.id), payload);
        notificar('Evento atualizado!', 'sucesso');
      } else {
        await addDoc(collection(db, 'eventos'), {
          ...payload,
          criadoEm: serverTimestamp(),
        });
        notificar('Evento publicado para todos!', 'sucesso');
      }
      onClose();
    } catch (err) {
      setErro(traduzirErroFirebase(err, 'Erro ao salvar evento.'));
    } finally {
      setSalvando(false);
    }
  };

  const textoClaroNaCor = isCorClara(cor);
  const previewPeriodo = data
    ? formatarPeriodoEventoCurto({
        data,
        dataFim: duracaoMultiplosDias ? dataFim : '',
      })
    : 'DD/MM';
  const previewDataHora = `${previewPeriodo} - ${horario || '00:00'}`;

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-[70] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">
            {eventoParaEditar ? 'Editar evento' : 'Novo evento'}
          </h2>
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
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Nome do evento *
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Batizado e Troca de Cordas ASCAU"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                {duracaoMultiplosDias ? 'Data de início *' : 'Data *'}
              </label>
              <input
                type="date"
                required
                value={data}
                onChange={(e) => {
                  const novaData = e.target.value;
                  setData(novaData);
                  if (dataFim && novaData && dataFim < novaData) {
                    setDataFim(novaData);
                  }
                }}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Horário *
              </label>
              <input
                type="time"
                required
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={duracaoMultiplosDias}
                onChange={(e) => {
                  const ativo = e.target.checked;
                  setDuracaoMultiplosDias(ativo);
                  if (!ativo) {
                    setDataFim('');
                  } else if (data && !dataFim) {
                    setDataFim(data);
                  }
                }}
                className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 accent-zinc-900 dark:accent-zinc-100"
              />
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Dura mais de um dia
              </span>
            </label>

            {duracaoMultiplosDias && (
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  Data de fim *
                </label>
                <input
                  type="date"
                  required
                  min={data || undefined}
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Local
            </label>
            <input
              type="text"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              placeholder="Ex.: Sede ASCAU - Uberlândia/MG"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Detalhes
            </label>
            <textarea
              rows={3}
              value={detalhes}
              onChange={(e) => setDetalhes(e.target.value)}
              placeholder="Informações adicionais, convidados, cronograma..."
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              Capa do evento
            </label>
            <div className="grid grid-cols-2 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setUsarImagem(true)}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  usarImagem
                    ? 'bg-white dark:bg-zinc-800 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                }`}
              >
                Com imagem
              </button>
              <button
                type="button"
                onClick={() => setUsarImagem(false)}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  !usarImagem
                    ? 'bg-white dark:bg-zinc-800 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                }`}
              >
                Sem imagem (cor)
              </button>
            </div>

            {usarImagem ? (
              <div className="mt-3 space-y-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold transition-colors"
                  >
                    Escolher arte do dispositivo
                  </button>
                  {imagem && (
                    <button
                      type="button"
                      onClick={() => {
                        setImagem('');
                        setLinkImagem('');
                      }}
                      className="text-xs text-red-500 hover:text-red-400"
                    >
                      Remover
                    </button>
                  )}
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleSelecionarArquivo}
                  className="hidden"
                />

                <input
                  type="url"
                  value={linkImagem}
                  onChange={(e) => handleAplicarLink(e.target.value)}
                  placeholder="Ou cole o link da imagem / Google Drive"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-zinc-500"
                />

                {imagem && (
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-20 aspect-[3/4] rounded-xl overflow-hidden border border-zinc-300 dark:border-zinc-700 shrink-0 bg-zinc-100 dark:bg-zinc-800">
                      <img
                        src={imagem}
                        alt="Prévia 3:4"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Prévia do recorte 3:4 exibido no bloco da tela inicial. Ao clicar, a arte completa (inclusive 9:16) será aberta.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {CORES_EVENTO.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setCor(c.hex)}
                      title={c.nome}
                      className={`w-7 h-7 rounded-full border transition-transform ${
                        cor.toLowerCase() === c.hex.toLowerCase()
                          ? 'scale-110 ring-2 ring-offset-2 ring-zinc-900 dark:ring-white dark:ring-offset-zinc-900 border-black/20'
                          : 'border-black/20 dark:border-white/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                  <label
                    className="w-7 h-7 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center cursor-pointer text-xs font-bold overflow-hidden"
                    title="Escolher outra cor"
                  >
                    <input
                      type="color"
                      value={cor}
                      onChange={(e) => setCor(e.target.value)}
                      className="w-10 h-10 cursor-pointer border-0 p-0 bg-transparent"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`w-28 aspect-[3/4] rounded-xl p-2.5 flex flex-col items-center justify-center text-center gap-1.5 shadow-sm border border-black/10 shrink-0 ${
                      textoClaroNaCor ? 'text-zinc-950' : 'text-white'
                    }`}
                    style={{ backgroundColor: cor }}
                  >
                    <p className="text-sm font-bold leading-tight line-clamp-4 break-words w-full">
                      {nome.trim() || 'Evento ASCAU'}
                    </p>
                    <p className="text-[11px] font-medium opacity-95 leading-snug">
                      {previewDataHora}
                    </p>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Prévia do cartão 3:4 exibido na tela inicial quando o evento não possui arte.
                  </p>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {salvando
              ? 'Salvando...'
              : eventoParaEditar
                ? 'Salvar alterações'
                : 'Publicar evento'}
          </button>
        </form>
      </div>
    </div>
  );
}
