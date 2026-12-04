"use client";

import React, { useEffect, useState } from "react";

interface ChatMessage {
  sender: "ai" | "user";
  text: string;
  steps?: string[];
}

const ADMIN_GUIDES = [
  {
    q: "1. Come importare le rose da Leghe Fantacalcio (Asta di Riparazione)?",
    a: "Apri la Dashboard Lega → clicca '⚙️ Regia Admin' → scheda '📥 Import / Export FC' → 'Apri Importatore Leghe FC'. Carica il file .xlsx o .csv scaricato da Fantacalcio.it e inserisci il budget iniziale: rose e crediti residui vengono sincronizzati in 10 secondi.",
  },
  {
    q: "2. Come funziona il Wizard Riparazione & gli Svincoli al Buio?",
    a: "In '⚙️ Regia Admin' → '🧙‍♂️ Riparazione & Svincoli' imposti cambi massimi, % rimborso (es. 50% volontari, 100% con *) e chi svincola. Scegliendo '🕵️ Svincoli al Buio', ogni presidente prenota i propri tagli in segreto; alla scadenza premi '🔓 Rivela & Applica Svincoli al Buio' per renderli effettivi per tutti.",
  },
  {
    q: "3. Come impostare modalità di chiamata, ruoli e timer?",
    a: "In '⚙️ Regia Admin' → '⚡ Sala Asta & Reset' scegli tra In Presenza/Manuale, Online a Distanza (turni poker) o Busta Chiusa, filtra i ruoli consentiti e imposta il timer rilanci (es. 10-20 secondi).",
  },
  {
    q: "4. Come annullare un'offerta sbagliata o riassegnare un giocatore?",
    a: "Nella Sala Asta clicca su 'Annulla ultima offerta' nella barra Admin per tornare al rilancio precedente. Se il giocatore è già stato aggiudicato, attiva gli svincoli dal tabellone della Dashboard e premi 'Taglia' per restituire i crediti.",
  },
  {
    q: "5. Come pubblicare il Regolamento Ufficiale e l'Albo d'Oro?",
    a: "In '⚙️ Regia Admin' → '📜 Regolamento Leghe FC' trovi tutte le voci precompilate (soglia 66, step +4, modificatore difesa, porta imbattuta, switch). Salva per renderlo visibile a tutta la lega e copiarlo su WhatsApp.",
  },
  {
    q: "6. Come esportare le rose a fine asta per Leghe FC?",
    a: "In '⚙️ Regia Admin' → '📥 Import / Export FC' clicca 'Scarica File CSV Rose': otterrai il file pronto per l'importazione rapida su Fantacalcio.it.",
  },
];

const PLAYER_GUIDES = [
  {
    q: "1. Come fare un'offerta durante l'asta live?",
    a: "Quando un calciatore è sul banditore, usa i tasti rapidi (+1, +5, +10) oppure digita la cifra e premi 'Offri'. Il sistema impedisce automaticamente di superare la tua Offerta Massima consentita.",
  },
  {
    q: "2. Come vengono calcolati i crediti massimi spendibili?",
    a: "Per garantirti di completare tutti gli slot della rosa (es. 3P, 8D, 8C, 6A), il sistema riserva 1 credito per ogni slot ancora vuoto. Esempio: con 100 crediti e 5 slot vuoti, la tua Max Offerta è 96.",
  },
  {
    q: "3. Come funzionano gli Svincoli al Buio per il partecipante?",
    a: "Quando l'Admin apre una sessione di Svincoli al Buio, vedrai il tasto '🔒 Taglia' accanto ai giocatori della tua squadra. I tagli prenotati restano segreti agli avversari e puoi annullarli finché l'Admin non chiude il mercato.",
  },
  {
    q: "4. Come personalizzare nome, logo e allenatore della mia squadra?",
    a: "Nella Dashboard Lega individua il riquadro della tua squadra e clicca 'Modifica' in alto a destra per aggiornare nome club, allenatore e link del logo.",
  },
];

function buildSmartReply(question: string, currentPath: string): { text: string; steps?: string[] } {
  const q = question.toLowerCase();

  if (q.includes("buio") || q.includes("segret")) {
    return {
      text: "Gli Svincoli al Buio permettono ai presidenti di scegliere in segreto chi svincolare prima dell'asta di riparazione, senza influenzarsi a vicenda:",
      steps: [
        "1. L'Admin apre '⚙️ Regia Admin' → '🧙‍♂️ Riparazione & Svincoli'.",
        "2. Nello Step 3 del Wizard sceglie '🕵️ Svincoli al Buio' e imposta la durata (es. 48 ore).",
        "3. Ogni partecipante clicca '🔒 Taglia' sui propri giocatori nella Dashboard (visibili solo a lui).",
        "4. Alla scadenza l'Admin clicca '🔓 Rivela & Applica Svincoli al Buio' e il sistema aggiorna rose e crediti per tutti.",
      ],
    };
  }

  if (q.includes("riparazione") || q.includes("import") || q.includes("leghe") || q.includes("excel") || q.includes("csv")) {
    return {
      text: "Ecco la procedura guidata per importare le rose da Leghe Fantacalcio e preparare l'Asta di Riparazione:",
      steps: [
        "1. Scarica da Fantacalcio.it il file Excel/CSV con le rose attuali della lega.",
        "2. Nella Dashboard Lega premi '⚙️ Regia Admin' → '📥 Import / Export FC' → 'Apri Importatore Leghe FC'.",
        "3. Carica il file e indica il budget iniziale (es. 500): il sistema calcola da solo i crediti residui.",
        "4. Apri poi la scheda '🧙‍♂️ Riparazione & Svincoli' per configurare cambi massimi e % rimborso.",
      ],
    };
  }

  if (q.includes("timer") || q.includes("secondi") || q.includes("rilancio") || q.includes("online") || q.includes("distanza")) {
    return {
      text: "Per svolgere un'asta online a distanza con turni e conto alla rovescia:",
      steps: [
        "1. Vai in '⚙️ Regia Admin' → '⚡ Sala Asta & Reset'.",
        "2. Imposta Modalità Svolgimento su 'Online a Distanza (Turni Poker e rilanci live)'.",
        "3. Imposta i secondi del Timer (consigliati: 12-20 secondi) e salva.",
        "4. Clicca 'Sala Asta Online': ad ogni rilancio di un presidente il timer riparte automaticamente.",
      ],
    };
  }

  if (q.includes("sbagli") || q.includes("annull") || q.includes("errore") || q.includes("svincol") || q.includes("taglia")) {
    return {
      text: "Puoi correggere qualsiasi errore in tempo reale senza rifare l'asta:",
      steps: [
        "• Offerta errata in corso: premi 'Annulla Offerta' nella barra Admin della Sala Asta per tornare al rilancio precedente.",
        "• Giocatore già assegnato per errore: torna in Dashboard → '⚙️ Regia Admin' → 'Riparazione & Svincoli' (oppure crea una sessione con rimborso 100%) e clicca 'Taglia' accanto al giocatore.",
      ],
    };
  }

  if (q.includes("crediti") || q.includes("slot") || q.includes("max") || q.includes("offerta")) {
    return {
      text: "Il calcolo automatico di 'Max Off.' protegge l'asta ed evita che una squadra resti senza crediti per completare la rosa:",
      steps: [
        "• Formula: Crediti Residui - (Slot Vuoti Rimanenti - 1).",
        "• Esempio: se hai 80 crediti e ti mancano 4 giocatori da comprare, puoi offrire al massimo 77 crediti (tenendo 1 credito per ognuno degli altri 3 slot).",
      ],
    };
  }

  if (q.includes("regolament") || q.includes("modificator") || q.includes("bonus") || q.includes("albo")) {
    return {
      text: "Puoi gestire e condividere il Regolamento Ufficiale e l'Albo d'Oro direttamente dalla Dashboard Lega:",
      steps: [
        "• Consulta: premi '📜 Regolamento' o '🏆 Albo d'Oro' nella barra in alto della Dashboard.",
        "• Modifica (Admin): apri '⚙️ Regia Admin' → '📜 Regolamento Leghe FC', personalizza soglie/bonus e clicca 'Salva & Pubblica'.",
        "• Condividi: usa il tasto '📋 Copia Regolamento per WhatsApp' per inviarlo nel gruppo lega.",
      ],
    };
  }

  if (q.includes("invit") || q.includes("link") || q.includes("squadr") || q.includes("amico")) {
    return {
      text: "Per far entrare i presidenti nella tua lega e assegnare loro una squadra:",
      steps: [
        "1. Apri '⚙️ Regia Admin' → scheda '✉️ Inviti'.",
        "2. Copia il Link Invito oppure premi 'Invia Invito su WhatsApp'.",
        "3. Appena un partecipante apre il link e fa login, sceglie la propria squadra e compare subito con il pallino verde '● Online'.",
      ],
    };
  }

  if (q.includes("esport") || q.includes("fine asta") || q.includes("fantacalcio.it")) {
    return {
      text: "A fine asta puoi caricare le rose su Leghe Fantacalcio in pochi secondi:",
      steps: [
        "1. Apri '⚙️ Regia Admin' → '📥 Import / Export FC'.",
        "2. Clicca 'Scarica File CSV Rose'.",
        "3. Entra nella sezione Admin della tua lega su Leghe Fantacalcio e importa il file CSV appena scaricato.",
      ],
    };
  }

  const contestoNota = currentPath.includes("/asta")
    ? "Ti trovi nella Sala Asta: posso guidarti su rilanci, timer, annullamento offerte o assegnazioni."
    : currentPath.includes("/dashboard")
    ? "Ti trovi nel Tabellone Rose: posso aiutarti con Regia Admin, Svincoli al Buio, Import/Export Leghe FC o Regolamento."
    : "Ti trovi nella Home: posso guidarti nella creazione guidata di una nuova lega o nell'accesso alle tue leghe.";

  return {
    text: `${contestoNota} Seleziona una domanda rapida qui sotto oppure scrivimi cosa vuoi fare!`,
  };
}

export default function AstaHelpCopilot() {
  const [pathname, setPathname] = useState("/");
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"ai" | "admin" | "player">("ai");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: "Ciao! Sono il Copilota AI di Fantaricccio FantaAsta Pro. Chiedimi qualsiasi procedura (es. Svincoli al Buio, Import Leghe FC, Timer, Regolamento, Crediti) e ti guido passo dopo passo!",
    },
  ]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setPathname(window.location.pathname || "/");
    }
  }, [open]);

  const quickPrompts = pathname.includes("/asta")
    ? [
        "Come annullo un'offerta sbagliata?",
        "Come funziona il timer rilancio?",
        "Come viene calcolata l'Offerta Massima?",
      ]
    : pathname.includes("/dashboard")
    ? [
        "Come funzionano gli Svincoli al Buio?",
        "Come importo le rose da Leghe FC?",
        "Come esporto le rose a fine asta?",
        "Come invito i partecipanti?",
      ]
    : [
        "Come preparo un'Asta di Riparazione?",
        "Come funziona l'asta online a distanza?",
        "Come vengono calcolati crediti e slot?",
      ];

  const sendQuestion = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    const current = typeof window !== "undefined" ? window.location.pathname || "/" : pathname;
    const reply = buildSmartReply(clean, current);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: clean },
      { sender: "ai", text: reply.text, steps: reply.steps },
    ]);
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendQuestion(input);
    setInput("");
  };

  return (
    <>
      {/* Pulsante Flottante Guida & AI */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-40 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs px-4 py-3 rounded-full shadow-2xl border border-indigo-400/50 flex items-center gap-2 transition"
      >
        <span className="text-sm">🤖</span>
        <span>Manuale &amp; AI Support</span>
      </button>

      {/* Drawer / Modale Laterale */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/75 z-50 flex justify-end backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full flex flex-col justify-between p-5 text-slate-100 shadow-2xl"
          >
            {/* Header */}
            <div className="space-y-3 border-b border-slate-800 pb-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <img src="/logo.jpeg" alt="Logo" className="h-7 w-7 rounded-full border border-amber-400/70" />
                  <h3 className="text-sm font-black uppercase text-white">
                    Guida &amp; Copilota AI
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-slate-400 hover:text-white text-lg font-black"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-black uppercase">
                <button
                  type="button"
                  onClick={() => setTab("ai")}
                  className={`py-1.5 rounded-lg transition ${
                    tab === "ai" ? "bg-indigo-600 text-white" : "text-slate-400"
                  }`}
                >
                  🤖 Copilota AI
                </button>
                <button
                  type="button"
                  onClick={() => setTab("admin")}
                  className={`py-1.5 rounded-lg transition ${
                    tab === "admin" ? "bg-amber-500 text-slate-950" : "text-slate-400"
                  }`}
                >
                  Guida Admin
                </button>
                <button
                  type="button"
                  onClick={() => setTab("player")}
                  className={`py-1.5 rounded-lg transition ${
                    tab === "player" ? "bg-amber-500 text-slate-950" : "text-slate-400"
                  }`}
                >
                  Guida Player
                </button>
              </div>
            </div>

            {/* Contenuto Centrale */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3 text-xs">
              {tab === "ai" && (
                <div className="space-y-3">
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl leading-relaxed space-y-2 ${
                        m.sender === "ai"
                          ? "bg-slate-950 border border-indigo-500/35 text-slate-200"
                          : "bg-amber-500 text-slate-950 font-bold ml-8"
                      }`}
                    >
                      <p>{m.text}</p>
                      {m.steps && m.steps.length > 0 && (
                        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 space-y-1 text-[11px] text-amber-200/95">
                          {m.steps.map((st, sIdx) => (
                            <div key={sIdx}>{st}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Domande Rapide Contestuali */}
                  <div className="pt-2 space-y-1.5">
                    <div className="text-[10px] font-black uppercase text-slate-400">
                      Domande rapide per questa schermata:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {quickPrompts.map((qp) => (
                        <button
                          key={qp}
                          type="button"
                          onClick={() => sendQuestion(qp)}
                          className="bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white border border-slate-700 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-left transition"
                        >
                          {qp}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === "admin" &&
                ADMIN_GUIDES.map((g, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5"
                  >
                    <p className="font-black text-amber-400">{g.q}</p>
                    <p className="text-slate-300 leading-relaxed">{g.a}</p>
                  </div>
                ))}

              {tab === "player" &&
                PLAYER_GUIDES.map((g, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5"
                  >
                    <p className="font-black text-amber-400">{g.q}</p>
                    <p className="text-slate-300 leading-relaxed">{g.a}</p>
                  </div>
                ))}
            </div>

            {/* Input Chat AI */}
            {tab === "ai" && (
              <form onSubmit={handleAsk} className="pt-3 border-t border-slate-800 flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Scrivi una domanda (es. svincoli al buio)..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-xs px-4 rounded-xl"
                >
                  Chiedi
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}