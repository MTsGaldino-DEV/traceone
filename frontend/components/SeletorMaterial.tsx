"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import type { TipoMedidor } from "../lib/supabase";

type SeletorMaterialProps = {
  tipos: TipoMedidor[];
  value: string;
  onChange: (codSap: string) => void;
  className?: string;
};

const BRL = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Ligacao({ ligacao }: { ligacao: TipoMedidor["ligacao"] }) {
  const direto = ligacao === "direto";
  return (
    <span
      className={`shrink-0 px-1.5 py-px rounded text-[10px] font-semibold capitalize ${
        direto ? "bg-sky-100 text-sky-700" : "bg-violet-100 text-violet-700"
      }`}
    >
      {ligacao}
    </span>
  );
}

/** Lista suspensa do Material SAP: busca por código, tipo ou ligação, com teclado. */
export function SeletorMaterial({ tipos, value, onChange, className }: SeletorMaterialProps) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [ativo, setAtivo] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const idLista = useId();

  const selecionado = tipos.find((t) => t.cod_sap === value);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return tipos;
    return tipos.filter((t) =>
      `${t.cod_sap} ${t.tipo} ${t.ligacao}`.toLowerCase().includes(q)
    );
  }, [tipos, busca]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [aberto]);

  // Mantém o item ativo visível ao navegar pelo teclado
  useEffect(() => {
    if (!aberto) return;
    lista.current?.querySelector<HTMLElement>(`[data-i="${ativo}"]`)?.scrollIntoView({ block: "nearest" });
  }, [ativo, aberto]);

  const abrir = () => {
    setBusca("");
    const i = tipos.findIndex((t) => t.cod_sap === value);
    setAtivo(i >= 0 ? i : 0);
    setAberto(true);
  };

  const escolher = (cod: string) => {
    onChange(cod);
    setAberto(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((i) => Math.min(i + 1, filtrados.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const t = filtrados[ativo];
      if (t) escolher(t.cod_sap);
    } else if (e.key === "Escape") {
      // Fecha só a lista, não o modal que está por trás
      e.stopPropagation();
      setAberto(false);
    }
  };

  return (
    <div className="relative" ref={raiz}>
      <button
        type="button"
        onClick={() => (aberto ? setAberto(false) : abrir())}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={idLista}
        className={`${className ?? ""} flex items-center gap-2 text-left cursor-pointer`}
      >
        {selecionado ? (
          <span className="flex items-center gap-2 min-w-0 flex-1">
            <span className="font-codigo text-xs font-semibold text-tinta shrink-0">{selecionado.cod_sap}</span>
            <span className="truncate text-sm">{selecionado.tipo}</span>
          </span>
        ) : value ? (
          <span className="font-codigo text-xs font-semibold text-tinta flex-1 truncate">{value}</span>
        ) : (
          <span className="text-aco flex-1">— Selecione —</span>
        )}
        <ChevronDown
          size={14}
          className={`shrink-0 text-aco transition-transform ${aberto ? "rotate-180" : ""}`}
        />
      </button>

      {aberto && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-xl overflow-hidden min-w-[18rem]">
          <div className="p-2 bg-slate-50 border-b border-slate-200">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-aco-claro" />
              <input
                autoFocus
                type="text"
                value={busca}
                onChange={(e) => { setBusca(e.target.value); setAtivo(0); }}
                onKeyDown={onKey}
                placeholder="Buscar por código ou tipo..."
                className="w-full h-8 pl-8 pr-7 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-sinal focus:ring-2 focus:ring-sinal/20"
              />
              {busca && (
                <button
                  type="button"
                  onClick={() => { setBusca(""); setAtivo(0); }}
                  aria-label="Limpar busca"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 text-aco-claro hover:text-tinta"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <ul id={idLista} ref={lista} role="listbox" className="max-h-64 overflow-y-auto py-1">
            {filtrados.length === 0 ? (
              <li className="px-3 py-3 text-xs text-aco text-center">Nenhum material encontrado</li>
            ) : (
              filtrados.map((t, i) => {
                const marcado = t.cod_sap === value;
                return (
                  <li
                    key={t.cod_sap}
                    data-i={i}
                    role="option"
                    aria-selected={marcado}
                    onMouseEnter={() => setAtivo(i)}
                    onClick={() => escolher(t.cod_sap)}
                    className={`flex items-center gap-2 px-3 py-2 cursor-pointer border-l-2 ${
                      i === ativo ? "bg-sinal-fundo" : ""
                    } ${marcado ? "border-l-sinal" : "border-l-transparent"}`}
                  >
                    <span className="font-codigo text-xs font-semibold text-tinta w-24 shrink-0">{t.cod_sap}</span>
                    <span className="flex-1 min-w-0 truncate text-sm text-tinta">{t.tipo}</span>
                    <Ligacao ligacao={t.ligacao} />
                    <span className="text-[11px] text-aco tabular-nums shrink-0 w-20 text-right">{BRL(t.valor)}</span>
                    <Check size={13} className={`shrink-0 text-sinal ${marcado ? "" : "invisible"}`} />
                  </li>
                );
              })
            )}
          </ul>

          <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-50 border-t border-slate-200 text-[10px] text-aco">
            <span>{filtrados.length} de {tipos.length} materiais · ↑↓ navegar · Enter escolher</span>
            {value && (
              <button
                type="button"
                onClick={() => escolher("")}
                className="font-semibold text-red-600 hover:underline shrink-0"
              >
                Limpar seleção
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SeletorMaterial;
