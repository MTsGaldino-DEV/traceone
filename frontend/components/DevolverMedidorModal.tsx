"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Loader2, Undo2, X } from "lucide-react";
import { DEVOLUCAO_MAX_FOTOS, DEVOLUCAO_OBS_MIN } from "../lib/api";
import { reduzirImagem } from "../lib/imagem";

type Props = {
  serial: string;
  /** Recebe a observação e as fotos já reduzidas. Deve lançar erro se falhar. */
  onConfirmar: (observacao: string, fotos: Blob[]) => Promise<void>;
  onCancelar: () => void;
};

export function DevolverMedidorModal({ serial, onConfirmar, onCancelar }: Props) {
  const [observacao, setObservacao] = useState("");
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const previas = useMemo(
    () => arquivos.map((f) => ({ nome: f.name, url: URL.createObjectURL(f) })),
    [arquivos]
  );
  useEffect(() => () => previas.forEach((p) => URL.revokeObjectURL(p.url)), [previas]);

  const obsValida = observacao.trim().length >= DEVOLUCAO_OBS_MIN;

  const adicionar = (lista: FileList | null) => {
    if (!lista) return;
    const novas = Array.from(lista).filter((f) => f.type.startsWith("image/"));
    setArquivos((prev) => [...prev, ...novas].slice(0, DEVOLUCAO_MAX_FOTOS));
    if (inputRef.current) inputRef.current.value = "";
  };

  const confirmar = async () => {
    if (!obsValida || enviando) return;
    setEnviando(true);
    setErro(null);
    try {
      const fotos = await Promise.all(arquivos.map((f) => reduzirImagem(f)));
      await onConfirmar(observacao.trim(), fotos);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao devolver o medidor.");
      setEnviando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
            <Undo2 size={16} className="text-aco" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-tinta text-sm">Devolver medidor</h3>
            <p className="text-xs text-aco mt-1">
              Serial: <span className="font-codigo font-semibold text-tinta">{serial}</span>
            </p>
          </div>
          <button onClick={onCancelar} disabled={enviando} aria-label="Fechar">
            <X size={16} className="text-aco-claro" />
          </button>
        </div>

        <div className="mb-4">
          <label className="text-xs text-aco block mb-1">
            Observação <span className="text-red-600">*</span>
          </label>
          <textarea
            autoFocus
            rows={4}
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            disabled={enviando}
            placeholder="Explique o motivo da devolução (ex.: medidor com defeito, devolvido pelo técnico no almoxarifado em 15/12)"
            className="w-full px-3 py-2 text-sm border border-linha rounded-lg focus:outline-none focus:ring-1 focus:ring-sinal-claro resize-none"
          />
          <p className={`text-[10px] mt-1 ${obsValida || observacao.length === 0 ? "text-aco-claro" : "text-red-600"}`}>
            Obrigatória, mínimo de {DEVOLUCAO_OBS_MIN} caracteres.
          </p>
        </div>

        <div className="mb-4">
          <label className="text-xs text-aco block mb-1">
            Fotos <span className="text-aco-claro">(opcional, até {DEVOLUCAO_MAX_FOTOS})</span>
          </label>
          <div className="flex gap-2 flex-wrap">
            {previas.map((p, i) => (
              <div key={p.url} className="relative size-20 rounded-lg overflow-hidden border border-linha">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`Foto ${i + 1}`} className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => setArquivos((prev) => prev.filter((_, j) => j !== i))}
                  disabled={enviando}
                  aria-label={`Remover foto ${i + 1}`}
                  className="absolute top-0.5 right-0.5 size-5 rounded-full bg-black/60 text-white flex items-center justify-center"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {arquivos.length < DEVOLUCAO_MAX_FOTOS && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={enviando}
                className="size-20 rounded-lg border border-dashed border-linha text-aco-claro hover:bg-nevoa transition-colors flex flex-col items-center justify-center gap-1 text-[10px] disabled:opacity-50"
              >
                <ImagePlus size={18} />
                Adicionar
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => adicionar(e.target.files)}
          />
        </div>

        {erro && <p className="text-xs text-red-600 mb-3 bg-red-50 rounded-lg px-3 py-2">{erro}</p>}

        <div className="flex gap-2 justify-end">
          <button
            onClick={onCancelar}
            disabled={enviando}
            className="px-4 py-2 text-xs font-medium text-aco border border-linha rounded-lg hover:bg-nevoa transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={confirmar}
            disabled={!obsValida || enviando}
            className="px-4 py-2 text-xs font-medium text-white bg-sinal rounded-lg hover:bg-sinal-forte transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            {enviando ? <Loader2 size={12} className="animate-spin" /> : <Undo2 size={12} />}
            {enviando ? "Enviando..." : "Confirmar devolução"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DevolverMedidorModal;
