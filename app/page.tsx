"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ref, push, set, onValue } from "firebase/database";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";
import { db, auth, googleProvider } from "../lib/firebase";
import { sanitizeText } from "../lib/security";
import { LANGUAGES, SupportedLang, useLanguage } from "../lib/LanguageContext";
import ThemeToggle from "../components/ThemeToggle";
import SupportModal from "../components/SupportModal";
import InstallAppButton from "../components/InstallAppButton";

const SUPER_ADMIN_EMAIL = "fantaricccio@gmail.com";

export default function HomePortale() {
  const { lang, setLang, t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [authMessaggio, setAuthMessaggio] = useState("");

  const [mieLeghe, setMieLeghe] = useState<any[]>([]);
  const [miaLicenza, setMiaLicenza] = useState<any>(null);

  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [formData, setFormData] = useState({
    nomeLega: "",
    modalita: "classic",
    partecipanti: "8",
    budget: "500",
    portieri: "3",
    difensori: "8",
    centrocampisti: "8",
    attaccanti: "6",
    portieriMantra: "3",
    totaleRosaMantra: "26",
    astaModalita: "manuale",
    astaChiamata: "libera",
    astaTimerSecondi: "8",
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setMieLeghe([]);
      setMiaLicenza(null);
      return;
    }

    const userEmail = user.email?.toLowerCase().trim() || "";
    const licKey = userEmail.replace(/\./g, "_");

    const unsubLic = onValue(ref(db, `impostazioni_globali/licenze/${licKey}`), (snap) => {
      setMiaLicenza(snap.val());
    });

    const legheRef = ref(db, "leghe");
    const unsubscribe = onValue(legheRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const lista = Object.keys(data)
          .map((key) => {
            const lega = data[key];
            const coAdmins: string[] = Array.isArray(lega.coAdmins)
              ? lega.coAdmins.map((m: string) => m.toLowerCase().trim())
              : [];

            const isAdmin =
              lega.adminUid === user.uid ||
              (lega.adminEmail && lega.adminEmail.toLowerCase().trim() === userEmail) ||
              coAdmins.includes(userEmail);

            let miaSquadraNome = "";
            if (lega.squadre) {
              const squadreArr: any[] = Object.values(lega.squadre);
              const trovata = squadreArr.find(
                (sq) => sq.emailProprietario && sq.emailProprietario.toLowerCase().trim() === userEmail
              );
              if (trovata) miaSquadraNome = trovata.nome;
            }

            if (!isAdmin && !miaSquadraNome) return null;

            return {
              id: key,
              ...lega,
              ruoloUtente:
                isAdmin && miaSquadraNome
                  ? `Admin & ${miaSquadraNome}`
                  : isAdmin
                  ? "Admin Lega"
                  : `Squadra: ${miaSquadraNome}`,
              isAdmin,
              isFondatore:
                lega.adminUid === user.uid ||
                (lega.adminEmail && lega.adminEmail.toLowerCase().trim() === userEmail),
            };
          })
          .filter(Boolean)
          .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

        setMieLeghe(lista);
      } else {
        setMieLeghe([]);
      }
    });

    return () => {
      unsubLic();
      unsubscribe();
    };
  }, [user]);

  const isSuperAdmin =
    user?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() ||
    user?.email?.toLowerCase() === "info@fantaricccio.it";
  const legheCreateDaMe = mieLeghe.filter((l) => l.isFondatore).length;
  const maxLegheConsentite = isSuperAdmin ? 999 : miaLicenza?.attiva ? Number(miaLicenza.maxLeghe || 1) : 0;
  const puoCreareNuovaLega = isSuperAdmin || (Boolean(miaLicenza?.attiva) && legheCreateDaMe < maxLegheConsentite);

  const registraConsensoGdpr = async (uid: string, userEmail: string | null) => {
    try {
      await set(ref(db, `utenti_gdpr/${uid}`), {
        email: (userEmail || "").toLowerCase(),
        privacyAccepted: true,
        privacyVersion: "1.0",
        privacyAcceptedAt: new Date().toISOString(),
      });
    } catch {
      // Non blocca l'accesso
    }
  };

  const handleGoogleLogin = async () => {
    setAuthMessaggio("");
    try {
      // Mostra sempre la finestra di selezione account Google
      googleProvider.setCustomParameters({ prompt: "select_account" });
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        await registraConsensoGdpr(res.user.uid, res.user.email);
      }
    } catch {
      setAuthMessaggio("❌ Accesso con Google non riuscito.");
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessaggio("");
    try {
      if (isRegistering) {
        if (!privacyAccepted) {
          setAuthMessaggio("⚠️ Devi accettare l'Informativa sulla Privacy e i Termini per creare l'account.");
          return;
        }
        const res = await createUserWithEmailAndPassword(auth, email, password);
        if (res.user) {
          await registraConsensoGdpr(res.user.uid, res.user.email);
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      if (error.code === "auth/email-already-in-use") {
        setAuthMessaggio("⚠️ Questa email è già registrata. Prova ad accedere.");
      } else if (error.code === "auth/weak-password") {
        setAuthMessaggio("⚠️ La password deve avere almeno 6 caratteri.");
      } else {
        setAuthMessaggio("❌ Email o password non validi.");
      }
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setAuthMessaggio("⚠️ Inserisci la tua email nel campo sopra.");
      return;
    }
    try {
      auth.languageCode = lang;
      await sendPasswordResetEmail(auth, email);
      setAuthMessaggio("✅ Email per reimpostare la password inviata!");
    } catch {
      setAuthMessaggio("❌ Impossibile inviare l'email.");
    }
  };

  const apriLegaEsistente = (idLega: string) => {
    localStorage.setItem("legaAttualeId", idLega);
    window.location.href = `/dashboard?lega=${encodeURIComponent(idLega)}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetWizardIniziale = () => {
    setWizardStep(1);
    setFormData({
      nomeLega: "",
      modalita: "classic",
      partecipanti: "8",
      budget: "500",
      portieri: "3",
      difensori: "8",
      centrocampisti: "8",
      attaccanti: "6",
      portieriMantra: "3",
      totaleRosaMantra: "26",
      astaModalita: "manuale",
      astaChiamata: "libera",
      astaTimerSecondi: "8",
    });
  };

  const handleSalvaNuovaLega = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !puoCreareNuovaLega) return;

    const cleanName = sanitizeText(formData.nomeLega, 50) || "Nuova Lega Fantacalcio";

    try {
      const legheRef = ref(db, "leghe");
      const nuovaLegaRef = push(legheRef);

      const isMantra = formData.modalita === "mantra";
      const slotTotali = isMantra
        ? parseInt(formData.totaleRosaMantra || "26")
        : parseInt(formData.portieri) +
          parseInt(formData.difensori) +
          parseInt(formData.centrocampisti) +
          parseInt(formData.attaccanti);

      const squadreIniziali: Record<string, any> = {};
      const numPartecipanti = parseInt(formData.partecipanti);

      for (let i = 0; i < numPartecipanti; i++) {
        squadreIniziali[`squadra_${i}`] = {
          id: i,
          nome: `Squadra ${i + 1}`,
          allenatore: "",
          emailProprietario: "",
          logo: "",
          crediti: parseInt(formData.budget),
          giocatoriOccupati: 0,
          slotTotali: slotTotali,
          rosa: isMantra ? { POR: [], MOV: [] } : { P: [], D: [], C: [], A: [] },
        };
      }

      await set(nuovaLegaRef, {
        nomeLega: cleanName,
        modalita: formData.modalita,
        partecipanti: formData.partecipanti,
        budget: formData.budget,
        portieri: formData.portieri,
        difensori: formData.difensori,
        centrocampisti: formData.centrocampisti,
        attaccanti: formData.attaccanti,
        portieriMantra: formData.portieriMantra,
        totaleRosaMantra: formData.totaleRosaMantra,
        adminUid: user.uid,
        adminEmail: user.email?.toLowerCase(),
        adminName: user.displayName || user.email?.split("@")[0] || "Admin",
        squadre: squadreIniziali,
        faseAttivaNome: "Prima Asta",
        impostazioniAsta: {
          modalita: formData.astaModalita,
          chiamata: formData.astaChiamata,
          ruoloAttivo: "TUTTI",
          timerSecondi: Math.min(60, Math.max(3, parseInt(formData.astaTimerSecondi) || 8)),
        },
        createdAt: new Date().toISOString(),
      });

      if (nuovaLegaRef.key) {
        localStorage.setItem("legaAttualeId", nuovaLegaRef.key);
        window.location.href = `/dashboard?lega=${encodeURIComponent(nuovaLegaRef.key)}`;
      }
    } catch (error) {
      console.error("Errore durante la creazione:", error);
      alert("Errore di connessione al database.");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-amber-400 flex flex-col items-center justify-center font-sans">
        <h2 className="font-bold tracking-widest uppercase">{t("loading_platform")}</h2>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
        <div className="absolute top-4 right-4 z-20 flex flex-wrap justify-end items-center gap-2">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as SupportedLang)}
            aria-label="Language"
            className="bg-slate-800 border border-slate-600 text-slate-100 text-xs font-bold rounded-lg px-2.5 py-2 cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.code.toUpperCase()}
              </option>
            ))}
          </select>
          <Link
            href="/demo"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs px-3.5 py-2 rounded-lg shadow transition"
          >
            {t("try_demo")}
          </Link>
          <InstallAppButton />
          <SupportModal />
          <ThemeToggle />
        </div>

        <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden relative z-10 mt-14 sm:mt-0">
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-amber-500/30 p-6 text-center space-y-2.5">
            <img
              src="/logo.jpeg"
              alt="Fantaricccio FantaAsta Pro"
              className="h-20 w-20 mx-auto rounded-full object-cover border-2 border-amber-400 shadow-lg shadow-amber-500/20"
            />
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                Fantaricccio Official Tool
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Fantaricccio <span className="text-amber-400">FantaAsta Pro</span>
              </h1>
            </div>
            <p className="text-slate-300 text-xs">{t("subtitle_login")}</p>
          </div>

          <div className="p-6 md:p-8">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-3.5 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-3 mb-2 border border-slate-300"
            >
              {t("google_btn")}
            </button>
            <p className="text-[11px] text-center text-slate-400 mb-5">
              {t("google_privacy_prefix")}{" "}
              <Link href="/privacy" className="text-amber-400 underline">
                {t("privacy_link")}
              </Link>
              .
            </p>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{t("email_label")}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@esempio.it"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{t("password_label")}</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white"
                />
              </div>

              {isRegistering && (
                <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    required
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-slate-600"
                  />
                  <span>
                    {t("accept_terms_prefix")}{" "}
                    <Link href="/privacy" target="_blank" className="text-amber-400 underline font-bold">
                      {t("accept_terms_link")}
                    </Link>{" "}
                    {t("accept_terms_suffix")}
                  </span>
                </label>
              )}

              {authMessaggio && (
                <div className="text-xs p-3 rounded border font-medium bg-red-900/30 text-red-300 border-red-700">
                  {authMessaggio}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl shadow-lg transition uppercase tracking-wider text-sm"
              >
                {isRegistering ? t("create_account_btn") : t("login_btn")}
              </button>
            </form>

            <div className="mt-6 flex flex-col items-center gap-3 text-xs text-slate-400">
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setAuthMessaggio("");
                }}
                className="hover:text-amber-400 font-semibold transition"
              >
                {isRegistering ? t("switch_to_login") : t("switch_to_register")}
              </button>

              {!isRegistering && (
                <button type="button" onClick={handleResetPassword} className="text-slate-500 hover:text-slate-300 underline">
                  {t("forgot_pwd")}
                </button>
              )}

              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://fantaricccio.it"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:underline"
                >
                  {t("portal_link")}
                </a>
                <span>•</span>
                <Link href="/privacy" className="text-slate-500 hover:text-amber-400 underline">
                  Privacy &amp; Cookie
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* HEADER UTENTE */}
        <header className="bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-lg flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpeg"
              alt="Fantaricccio FantaAsta Pro"
              className="w-11 h-11 rounded-full object-cover border-2 border-amber-400/80 shrink-0 shadow"
            />
            <div>
              <div className="font-bold text-white text-sm flex items-center gap-2 flex-wrap">
                <span>
                  {t("hello")}, {user.displayName || user.email?.split("@")[0]}
                </span>
                {isSuperAdmin ? (
                  <span className="bg-red-500/20 text-red-300 border border-red-500/40 px-2 py-0.5 rounded-full text-[10px] font-black uppercase">
                    {t("super_admin")}
                  </span>
                ) : miaLicenza?.attiva ? (
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full text-[10px] font-black uppercase">
                    {t("admin_license")} ({legheCreateDaMe}/{maxLegheConsentite} {t("leagues_unit")})
                  </span>
                ) : (
                  <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                    {t("participant_account")}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400">
                <span className="text-amber-400 font-semibold">Fantaricccio FantaAsta Pro</span> • {user.email}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as SupportedLang)}
              aria-label="Language"
              className="bg-slate-900 border border-slate-600 text-slate-100 text-xs font-bold rounded-lg px-2 py-2 cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.code.toUpperCase()}
                </option>
              ))}
            </select>
            <InstallAppButton />
            <SupportModal />
            <ThemeToggle />
            <button
              onClick={() => signOut(auth)}
              className="bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition"
            >
              {t("logout")}
            </button>
          </div>
        </header>

        {/* LE TUE LEGHE */}
        <section className="bg-slate-800 rounded-xl shadow-xl border border-slate-700 p-6">
          <h2 className="text-lg font-bold text-amber-400 uppercase tracking-wider mb-4">
            {t("your_leagues")} ({mieLeghe.length})
          </h2>
          {mieLeghe.length === 0 ? (
            <p className="text-sm text-slate-400">{t("no_leagues")}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mieLeghe.map((lega) => (
                <div
                  key={lega.id}
                  className="bg-slate-900/80 border border-slate-700 hover:border-blue-500 rounded-xl p-4 flex justify-between items-center gap-3 transition group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-white text-lg group-hover:text-amber-400 transition truncate">
                        {lega.nomeLega}
                      </h3>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                          lega.isAdmin
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        }`}
                      >
                        {lega.ruoloUtente}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {lega.partecipanti} {t("teams_label")} • {t("budget_label")} {lega.budget} • {lega.modalita?.toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => apriLegaEsistente(lega.id)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow transition shrink-0"
                  >
                    {t("open_btn")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* WIZARD GUIDATO CREAZIONE LEGA / ASTA INIZIALE */}
        {puoCreareNuovaLega ? (
          <div className="bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 flex flex-col sm:flex-row justify-between items-center gap-3">
              <div>
                <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                  {t("wizard_title")}
                </h1>
                <p className="text-blue-100 mt-0.5 text-xs font-medium">
                  {t("wizard_slots")}: {maxLegheConsentite - legheCreateDaMe} / {maxLegheConsentite} • {t("wizard_change_later")}
                </p>
              </div>
              <button
                type="button"
                onClick={resetWizardIniziale}
                className="bg-black/25 hover:bg-black/40 text-white text-xs font-bold px-3 py-2 rounded-lg transition shrink-0"
              >
                {t("wizard_restart")}
              </button>
            </div>

            <div className="grid grid-cols-4 bg-slate-900 border-b border-slate-700 text-xs">
              {[
                { step: 1, label: t("step_1") },
                { step: 2, label: t("step_2") },
                { step: 3, label: t("step_3") },
                { step: 4, label: t("step_4") },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setWizardStep(s.step as any)}
                  className={`py-3 px-2 font-black uppercase text-center border-b-2 transition ${
                    wizardStep === s.step
                      ? "border-amber-400 text-amber-400 bg-slate-800/60"
                      : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSalvaNuovaLega} className="p-6 md:p-8 space-y-6">
              {wizardStep === 1 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-black uppercase text-amber-400 mb-1.5">
                      {t("league_name_label")}
                    </label>
                    <input
                      type="text"
                      name="nomeLega"
                      required
                      placeholder="Es. Fantaricccio 2026/2027"
                      value={formData.nomeLega}
                      onChange={handleChange}
                      className="w-full bg-slate-900 border border-slate-600 rounded-xl p-3.5 text-white font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-300 mb-1.5">
                        {t("game_mode_label")}
                      </label>
                      <select
                        name="modalita"
                        value={formData.modalita}
                        onChange={handleChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded-xl p-3.5 text-white font-bold"
                      >
                        <option value="classic">Classic (Ruoli P, D, C, A)</option>
                        <option value="mantra">Mantra (Multi-ruolo Por, Dd, Ds, Dc, E, M, C, W, T, A, Pc)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase text-slate-300 mb-1.5">
                        {t("participants_label")}
                      </label>
                      <select
                        name="partecipanti"
                        value={formData.partecipanti}
                        onChange={handleChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded-xl p-3.5 text-white font-bold"
                      >
                        <option value="6">6 {t("teams_label")}</option>
                        <option value="8">8 {t("teams_label")}</option>
                        <option value="10">10 {t("teams_label")}</option>
                        <option value="12">12 {t("teams_label")}</option>
                        <option value="14">14 {t("teams_label")}</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setWizardStep(2)}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase px-6 py-3 rounded-xl text-xs"
                    >
                      {t("next_budget")}
                    </button>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-3 rounded-xl border border-slate-700 text-xs">
                    <span className="font-bold text-slate-300">Preset Rapidi Leghe FC:</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            budget: "500",
                            portieri: "3",
                            difensori: "8",
                            centrocampisti: "8",
                            attaccanti: "6",
                          })
                        }
                        className="bg-slate-800 hover:bg-amber-500 hover:text-slate-950 px-3 py-1.5 rounded-lg font-bold transition"
                      >
                        Standard 500 cr (3-8-8-6)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            budget: "1000",
                            portieri: "3",
                            difensori: "8",
                            centrocampisti: "8",
                            attaccanti: "6",
                          })
                        }
                        className="bg-slate-800 hover:bg-amber-500 hover:text-slate-950 px-3 py-1.5 rounded-lg font-bold transition"
                      >
                        Lega Pro 1000 cr (3-8-8-6)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-amber-400 mb-1.5">
                      Budget Iniziale per Squadra (Crediti)
                    </label>
                    <input
                      type="number"
                      name="budget"
                      min="1"
                      value={formData.budget}
                      onChange={handleChange}
                      className="w-full bg-slate-900 border border-slate-600 rounded-xl p-3.5 text-white font-black text-lg"
                    />
                  </div>

                  {formData.modalita === "classic" ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { name: "portieri", label: "Portieri", val: formData.portieri, border: "border-yellow-500" },
                        { name: "difensori", label: "Difensori", val: formData.difensori, border: "border-green-500" },
                        { name: "centrocampisti", label: "Centrocamp.", val: formData.centrocampisti, border: "border-blue-500" },
                        { name: "attaccanti", label: "Attaccanti", val: formData.attaccanti, border: "border-red-500" },
                      ].map((rep) => (
                        <div key={rep.name}>
                          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{rep.label}</label>
                          <input
                            type="number"
                            name={rep.name}
                            min="1"
                            value={rep.val}
                            onChange={handleChange}
                            className={`w-full bg-slate-900 border-l-4 ${rep.border} rounded-lg p-3 text-center text-white font-mono font-bold`}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Slot Portieri (Por)</label>
                        <input
                          type="number"
                          name="portieriMantra"
                          min="1"
                          max="5"
                          value={formData.portieriMantra}
                          onChange={handleChange}
                          className="w-full bg-slate-900 border-l-4 border-yellow-500 rounded-lg p-3 text-center text-white font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Totale Rosa Mantra</label>
                        <input
                          type="number"
                          name="totaleRosaMantra"
                          min="15"
                          max="40"
                          value={formData.totaleRosaMantra}
                          onChange={handleChange}
                          className="w-full bg-slate-900 border-l-4 border-purple-500 rounded-lg p-3 text-center text-white font-mono font-bold"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setWizardStep(1)}
                      className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-5 py-3 rounded-xl text-xs uppercase"
                    >
                      {t("back_btn")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setWizardStep(3)}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase px-6 py-3 rounded-xl text-xs"
                    >
                      {t("next_room")}
                    </button>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      onClick={() => setFormData({ ...formData, astaModalita: "manuale" })}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition space-y-1 ${
                        formData.astaModalita === "manuale"
                          ? "bg-blue-950/50 border-blue-500"
                          : "bg-slate-900 border-slate-700"
                      }`}
                    >
                      <div className="font-black text-white text-sm">🎙️ In Presenza / Manuale</div>
                      <p className="text-xs text-slate-300">
                        Fate l&apos;asta dal vivo o in videochiamata e solo l&apos;Admin registra chi ha vinto il calciatore e a che prezzo.
                      </p>
                    </div>

                    <div
                      onClick={() => setFormData({ ...formData, astaModalita: "online" })}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition space-y-1 ${
                        formData.astaModalita === "online"
                          ? "bg-emerald-950/50 border-emerald-500"
                          : "bg-slate-900 border-slate-700"
                      }`}
                    >
                      <div className="font-black text-white text-sm">⚡ Online a Distanza (Turni Poker)</div>
                      <p className="text-xs text-slate-300">
                        Ogni presidente chiama a turno dal proprio dispositivo e rilancia in diretta con conto alla rovescia.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                        Ordine Chiamata Giocatori
                      </label>
                      <select
                        name="astaChiamata"
                        value={formData.astaChiamata}
                        onChange={handleChange}
                        className="w-full bg-slate-900 border border-slate-600 rounded-xl p-3 text-white text-xs font-bold"
                      >
                        <option value="libera">Chiamata Libera / Turni Poker</option>
                        <option value="random">Estrazione Casuale (Random)</option>
                        <option value="alfabetica">Ordine Alfabetico (A → Z)</option>
                      </select>
                    </div>

                    {formData.astaModalita === "online" && (
                      <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                          Secondi Timer Rilancio
                        </label>
                        <input
                          type="number"
                          name="astaTimerSecondi"
                          min="3"
                          max="60"
                          value={formData.astaTimerSecondi}
                          onChange={handleChange}
                          className="w-full bg-slate-900 border border-slate-600 rounded-xl p-3 text-white text-center font-bold"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setWizardStep(2)}
                      className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-5 py-3 rounded-xl text-xs uppercase"
                    >
                      {t("back_btn")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setWizardStep(4)}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase px-6 py-3 rounded-xl text-xs"
                    >
                      {t("next_summary")}
                    </button>
                  </div>
                </div>
              )}

              {wizardStep === 4 && (
                <div className="space-y-5">
                  <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-5 space-y-3 text-xs">
                    <div className="font-black uppercase text-amber-400">Riepilogo Configurazione Lega</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <span className="text-slate-400 block">Nome Lega</span>
                        <strong className="text-white text-sm">{formData.nomeLega || "Nuova Lega"}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Formato &amp; Squadre</span>
                        <strong className="text-white">
                          {formData.modalita.toUpperCase()} • {formData.partecipanti} {t("teams_label")}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Budget Iniziale</span>
                        <strong className="text-amber-400">{formData.budget} crediti</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Composizione Rosa</span>
                        <strong className="text-white">
                          {formData.modalita === "mantra"
                            ? `${formData.portieriMantra} Por / ${formData.totaleRosaMantra} Tot`
                            : `P:${formData.portieri} D:${formData.difensori} C:${formData.centrocampisti} A:${formData.attaccanti}`}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Sala Asta</span>
                        <strong className="text-emerald-400 uppercase">{formData.astaModalita}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Chiamata</span>
                        <strong className="text-white uppercase">{formData.astaChiamata}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setWizardStep(3)}
                      className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-5 py-3.5 rounded-xl text-xs uppercase"
                    >
                      {t("edit_rules")}
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-base py-3.5 rounded-xl shadow-lg uppercase tracking-wider"
                    >
                      {t("create_league_btn")}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        ) : (
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 text-center space-y-3">
            <h3 className="text-base font-black text-amber-400 uppercase">{t("no_license_title")}</h3>
            <p className="text-xs text-slate-300 max-w-lg mx-auto">{t("no_license_desc")}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <a
                href="https://fantaricccio.it/fantaasta-pro"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs px-5 py-2.5 rounded-xl transition"
              >
                {t("get_license_btn")}
              </a>
              <SupportModal />
            </div>
          </div>
        )}

        <footer className="text-center pt-4 pb-6 text-xs text-slate-500 flex flex-wrap justify-center gap-4">
          <a
            href="https://fantaricccio.it"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 hover:underline font-bold"
          >
            {t("portal_link")}
          </a>
          <span>•</span>
          <Link href="/privacy" className="hover:text-amber-400 underline">
            Privacy, Cookie &amp; Termini di Utilizzo
          </Link>
        </footer>
      </div>
    </main>
  );
}