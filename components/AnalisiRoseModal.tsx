"use client";

import React, { useMemo, useState } from "react";

interface AnalisiRoseModalProps {
  isOpen: boolean;
  onClose: () => void;
  lega: any;
  squadre: any[];
}

export default function AnalisiRoseModal({ isOpen, onClose, lega, squadre }: AnalisiRoseModalProps) {
  const [sortBy, setSortBy] = useState<"spesa" | "residui" | "affari" | "completamento">("spesa");

  const isMantra = lega?.modalita === "mantra";
  const budgetIniziale = Math.max(1, parseInt(lega?.budget || "500"));

  const statsPerSquadra = useMemo(() => {
    const chiaviReparto = isMantra ? ["POR", "MOV"] : ["P", "D", "C", "A"];

    return squadre.map((sq) => {
      const spesaReparto: Record<string, number> = { P: 0, D: 0, C: 0, A: 0, POR: 0, MOV: 0 };
      const countReparto: Record<string, number> = { P: 0, D: 0, C: 0, A: 0, POR: 0, MOV: 0 };

      let spesaTotale = 0;
      let quotazioneTotale = 0;
      let lowCostCount = 0; // Pagati 1 credito
      let topPlayerCount = 0; // Pagati >= 15% del budget iniziale
      let topPlayerNome = "";
      let topPlayerPrezzo = 0;

      chiaviReparto.forEach((rep) => {
        const lista: any[] = sq.rosa?.[rep] || [];
        countReparto[rep] = lista.length;

        lista.forEach((g) => {
          const prezzo = Math.max(0, Number(g.prezzoPagato || 0));
          const quot = Math.max(1, Number(g.quotazioneAttuale || g.quotazioneBase || 1));

          spesaReparto[rep] += prezzo;
          spesaTotale += prezzo;
          quotazioneTotale += quot;

          if (prezzo === 1) lowCostCount++;
          if (prezzo >= Math.ceil(budgetIniziale * 0.15)) topPlayerCount++;
          if (prezzo > topPlayerPrezzo) {
            topPlayerPrezzo = prezzo;
            topPlayerNome = g.nome;
          }
        });
      });

      const occupati = Number(sq.giocatoriOccupati || 0);
      const slotTotali = Math.max(1, Number(sq.slotTotali || 25));
      const residui = Number(sq.crediti ?? budgetIniziale - spesaTotale);
      const slotRimanenti = Math.max(0, slotTotali - occupati);
      const maxOfferta = slotRimanenti > 0 ? Math.max(0, residui - (slotRimanenti - 1)) : 0;
      const mediaSpesaGiocatore = occupati > 0 ? (spesaTotale / occupati).toFixed(1) : "0.0";

      // Indice convenienza: differenza tra quotazione totale in lista e crediti spesi
      const indiceAffari = quotazioneTotale - spesaTotale;

      return {
        id: sq.id,
        nome: sq.nome,
        allenatore: sq.allenatore || "",
        spesaTotale,
        residui,
        maxOfferta,
        occupati,
        slotTotali,
        completamentoPerc: Math.round((occupati / slotTotali) * 100),
        mediaSpesaGiocatore,
        spesaReparto,
        countReparto,
        lowCostCount,
        topPlayerCount,
        topPlayerNome,
        topPlayerPrezzo,
        quotazioneTotale,
        indiceAffari,
      };
    });
  }, [squadre, isMantra, budgetIniziale]);

  const squadreOrdinate = useMemo(() => {
    return [...statsPerSquadra].sort((a, b) => {
      if (sortBy === "spesa") return b.spesaTotale - a.spesaTotale;
      if (sortBy === "residui") return b.residui - a.residui;
      if (sortBy === "affari") return b.indiceAffari - a.indiceAffari;
      return b.completamentoPerc - a.completamentoPerc;
    });
  }, [statsPerSquadra, sortBy]);

  // Medie generali di lega
  const riepilogoLega = useMemo(() => {
    if (statsPerSquadra.length === 0) {
      return { spesaMedia: 0, residuiMedi: 0, topAcquisto: null as any, reAffari: null as any };
    }
    const totSpeso = statsPerSquadra.reduce((acc, s) => acc + s.spesaTotale, 0);
    const totResidui = statsPerSquadra.reduce((acc, s) => acc + s.residui, 0);

    let topAcquisto = { nome: "—", prezzo: 0, squadra: "—" };
    statsPerSquadra.forEach((s) => {
      if (s.topPlayerPrezzo > topAcquisto.prezzo) {
        topAcquisto = { nome: s.topPlayerNome, prezzo: s.topPlayerPrezzo, squadra: s.nome };
      }
    });

    const reAffari = [...statsPerSquadra].sort((a, b) => b.indiceAffari - a.indiceAffari)[0];

    return {
      spesaMedia: Math.round(totSpeso / statsPerSquadra.length),
      residuiMedi: Math.round(totResidui / statsPerSquadra.length),
      topAcquisto,
      reAffari,
    };
  }, [statsPerSquadra]);

  if (!isOpen) return null;

  const percBudget = (val: number) => Math.round((val / budgetIniziale) * 100);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 md:p-6 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 to-slate-800 p-4 md:p-5 flex flex-wrap justify-between items-center gap-3 border-b border-slate-700">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                Report Pre-Campionato &amp; Mercato
              </span>
              <h2 className="text-lg md:text-xl font-black text-white">
                📊 Riepilogo Finanziario &amp; Analisi Rose
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Confronto crediti spesi per reparto, liquidità residua per la riparazione e indice di convenienza degli acquisti.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="bg-slate-950 hover:bg-red-600 text-white px-3.5 py-2 rounded-xl text-xs font-black uppercase transition"
          >
            ✕ Chiudi
          </button>
        </div>

        <div className="p-4 md:p-6 overflow-y-auto space-y-6 flex-1">
          {/* KPI SINTESI DI LEGA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="text-[10px] font-black uppercase text-slate-400">Spesa Media Squadra</div>
              <div className="text-2xl font-black text-amber-400">
                {riepilogoLega.spesaMedia} <span className="text-xs text-slate-500">/ {budgetIniziale} cr</span>
              </div>
              <div className="text-[11px] text-slate-400">
                {percBudget(riepilogoLega.spesaMedia)}% del budget investito
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="text-[10px] font-black uppercase text-slate-400">Crediti Residui Medi</div>
              <div className="text-2xl font-black text-emerald-400">{riepilogoLega.residuiMedi} cr</div>
              <div className="text-[11px] text-slate-400">Liquidità media per riparazione</div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="text-[10px] font-black uppercase text-slate-400">Colpo Più Costoso</div>
              <div className="text-base font-black text-white truncate">
                {riepilogoLega.topAcquisto?.nome || "—"}
              </div>
              <div className="text-[11px] text-amber-400 font-bold">
                {riepilogoLega.topAcquisto?.prezzo > 0
                  ? `${riepilogoLega.topAcquisto.prezzo} cr (${riepilogoLega.topAcquisto.squadra})`
                  : "Nessun acquisto"}
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="text-[10px] font-black uppercase text-slate-400">Miglior Indice Affari</div>
              <div className="text-base font-black text-indigo-300 truncate">
                {riepilogoLega.reAffari?.nome || "—"}
              </div>
              <div className="text-[11px] text-slate-400">
                Quotazione rosa: <strong>{riepilogoLega.reAffari?.quotazioneTotale || 0}</strong> vs Spesi{" "}
                <strong>{riepilogoLega.reAffari?.spesaTotale || 0}</strong>
              </div>
            </div>
          </div>

          {/* FILTRI ORDINAMENTO */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs">
            <span className="font-bold text-slate-400 px-2">Ordina classifica per:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "spesa", label: "💸 Crediti Spesi" },
                { id: "residui", label: "💰 Liquidità Residua" },
                { id: "affari", label: "📈 Valore Quotazioni vs Spesa" },
                { id: "completamento", label: "✅ Completamento Rosa" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id as typeof sortBy)}
                  className={`px-3 py-1.5 rounded-lg font-black uppercase text-[11px] transition ${
                    sortBy === opt.id ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* TABELLA COMPARATIVA SQUADRE & RIPARTIZIONE REPARTI */}
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                  <th className="py-3 px-3">Squadra</th>
                  <th className="py-3 px-2 text-center">Rosa</th>
                  <th className="py-3 px-2 text-right">Spesi</th>
                  <th className="py-3 px-2 text-right">Residui (Max Off.)</th>
                  {isMantra ? (
                    <>
                      <th className="py-3 px-2 text-center text-yellow-400">Portieri (POR)</th>
                      <th className="py-3 px-2 text-center text-purple-300">Movimento (MOV)</th>
                    </>
                  ) : (
                    <>
                      <th className="py-3 px-2 text-center text-yellow-400">Porta (P)</th>
                      <th className="py-3 px-2 text-center text-emerald-400">Difesa (D)</th>
                      <th className="py-3 px-2 text-center text-blue-400">Centr. (C)</th>
                      <th className="py-3 px-2 text-center text-red-400">Attacco (A)</th>
                    </>
                  )}
                  <th className="py-3 px-3 text-center">Strategia &amp; Colpi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 bg-slate-950/40">
                {squadreOrdinate.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3">
                      <div className="font-black text-white text-sm">{s.nome}</div>
                      {s.allenatore && <div className="text-[10px] text-slate-400">{s.allenatore}</div>}
                    </td>

                    <td className="py-3 px-2 text-center">
                      <span className="font-bold text-white">
                        {s.occupati}/{s.slotTotali}
                      </span>
                      <div className="w-16 h-1.5 bg-slate-800 rounded-full mx-auto mt-1 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${Math.min(100, s.completamentoPerc)}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3 px-2 text-right font-mono">
                      <div className="font-black text-amber-400">{s.spesaTotale} cr</div>
                      <div className="text-[10px] text-slate-400">Media {s.mediaSpesaGiocatore}/gioc.</div>
                    </td>

                    <td className="py-3 px-2 text-right font-mono">
                      <div className="font-black text-emerald-400">{s.residui} cr</div>
                      <div className="text-[10px] text-slate-400">Max {s.maxOfferta} cr</div>
                    </td>

                    {isMantra ? (
                      <>
                        <td className="py-3 px-2 text-center font-mono">
                          <div className="font-bold text-white">{s.spesaReparto.POR} cr</div>
                          <div className="text-[10px] text-yellow-400">
                            {percBudget(s.spesaReparto.POR)}% ({s.countReparto.POR})
                          </div>
                        </td>
                        <td className="py-3 px-2 text-center font-mono">
                          <div className="font-bold text-white">{s.spesaReparto.MOV} cr</div>
                          <div className="text-[10px] text-purple-300">
                            {percBudget(s.spesaReparto.MOV)}% ({s.countReparto.MOV})
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3 px-2 text-center font-mono">
                          <div className="font-bold text-white">{s.spesaReparto.P} cr</div>
                          <div className="text-[10px] text-yellow-400">
                            {percBudget(s.spesaReparto.P)}% ({s.countReparto.P})
                          </div>
                        </td>
                        <td className="py-3 px-2 text-center font-mono">
                          <div className="font-bold text-white">{s.spesaReparto.D} cr</div>
                          <div className="text-[10px] text-emerald-400">
                            {percBudget(s.spesaReparto.D)}% ({s.countReparto.D})
                          </div>
                        </td>
                        <td className="py-3 px-2 text-center font-mono">
                          <div className="font-bold text-white">{s.spesaReparto.C} cr</div>
                          <div className="text-[10px] text-blue-400">
                            {percBudget(s.spesaReparto.C)}% ({s.countReparto.C})
                          </div>
                        </td>
                        <td className="py-3 px-2 text-center font-mono">
                          <div className="font-bold text-white">{s.spesaReparto.A} cr</div>
                          <div className="text-[10px] text-red-400">
                            {percBudget(s.spesaReparto.A)}% ({s.countReparto.A})
                          </div>
                        </td>
                      </>
                    )}

                    <td className="py-3 px-3 text-center space-y-1">
                      <div className="flex flex-wrap justify-center gap-1">
                        <span className="bg-indigo-950 text-indigo-300 border border-indigo-700/50 px-2 py-0.5 rounded text-[10px] font-bold">
                          Top (&ge;15%): {s.topPlayerCount}
                        </span>
                        <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold">
                          Low-cost (1cr): {s.lowCostCount}
                        </span>
                      </div>
                      {s.topPlayerNome && (
                        <div className="text-[10px] text-slate-400 truncate max-w-[160px] mx-auto">
                          Star: <strong className="text-white">{s.topPlayerNome}</strong> ({s.topPlayerPrezzo})
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}