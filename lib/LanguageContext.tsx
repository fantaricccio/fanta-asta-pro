"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "./firebase";

export type SupportedLang = "it" | "en" | "es" | "fr" | "de";

export const LANGUAGES: { code: SupportedLang; flag: string; label: string }[] = [
  { code: "it", flag: "🇮🇹", label: "Italiano" },
  { code: "en", flag: "🇬🇧", label: "English" },
  { code: "es", flag: "🇪🇸", label: "Español" },
  { code: "fr", flag: "🇫🇷", label: "Français" },
  { code: "de", flag: "🇩🇪", label: "Deutsch" },
];

const TRANSLATIONS: Record<SupportedLang, Record<string, string>> = {
  it: {
    loading_platform: "Caricamento Piattaforma...",
    try_demo: "🎮 Prova Demo (1 Click)",
    subtitle_login: "Gestisci la tua asta live, a buste chiuse e le rose della tua lega in cloud.",
    google_btn: "Continua con Google (scegli account)",
    google_privacy_prefix: "Proseguendo con Google accetti la nostra",
    privacy_link: "Informativa Privacy & Cookie",
    email_label: "Email",
    password_label: "Password",
    accept_terms_prefix: "Ho letto e accetto l'",
    accept_terms_link: "Informativa sulla Privacy e i Termini di Utilizzo",
    accept_terms_suffix: "(obbligatorio) *",
    create_account_btn: "Crea Account Gratuito",
    login_btn: "Accedi",
    switch_to_login: "Hai già un account? Accedi qui",
    switch_to_register: "Non hai un account? Registrati ora",
    forgot_pwd: "Password dimenticata?",
    hello: "Ciao",
    super_admin: "Super Admin",
    admin_license: "Licenza Admin",
    participant_account: "Account Partecipante",
    leagues_unit: "leghe",
    logout: "Esci",
    your_leagues: "Le Tue Leghe",
    no_leagues:
      "Non risulti ancora iscritto a nessuna lega. Se sei stato invitato, apri il link di invito ricevuto dal tuo Admin!",
    teams_label: "Squadre",
    budget_label: "Budget",
    open_btn: "Apri →",
    wizard_title: "🧙‍♂️ Wizard Configurazione Asta Iniziale",
    wizard_slots: "Slot licenza disponibili",
    wizard_change_later: "Potrai cambiare ogni regola anche dopo!",
    wizard_restart: "🔄 Ricomincia Wizard",
    step_1: "1. Lega & Formato",
    step_2: "2. Budget & Rose",
    step_3: "3. Regole Sala Asta",
    step_4: "4. Riepilogo & Via",
    league_name_label: "Nome della tua Lega *",
    game_mode_label: "Modalità di Gioco",
    participants_label: "Numero Partecipanti",
    next_budget: "Avanti: Budget & Rose →",
    back_btn: "← Indietro",
    next_room: "Avanti: Regole Sala Asta →",
    next_summary: "Avanti: Riepilogo Finale →",
    edit_rules: "← Modifica Regole",
    create_league_btn: "Crea Lega & Apri Tabellone →",
    no_license_title: "Vuoi creare e gestire una tua Lega?",
    no_license_desc:
      "La creazione di una nuova lega è riservata agli Admin con licenza attiva. Attiva una licenza sul portale Fantaricccio o contatta il supporto.",
    get_license_btn: "Attiva Licenza su Fantaricccio.it →",
    portal_link: "Portale Ufficiale Fantaricccio.it",
  },
  en: {
    loading_platform: "Loading Platform...",
    try_demo: "🎮 Try Demo (1 Click)",
    subtitle_login: "Manage your live auction, sealed bids and league squads in the cloud.",
    google_btn: "Continue with Google (choose account)",
    google_privacy_prefix: "By continuing with Google you accept our",
    privacy_link: "Privacy & Cookie Policy",
    email_label: "Email",
    password_label: "Password",
    accept_terms_prefix: "I have read and accept the",
    accept_terms_link: "Privacy Policy and Terms of Use",
    accept_terms_suffix: "(required) *",
    create_account_btn: "Create Free Account",
    login_btn: "Sign In",
    switch_to_login: "Already have an account? Sign in here",
    switch_to_register: "Don't have an account? Register now",
    forgot_pwd: "Forgot password?",
    hello: "Hello",
    super_admin: "Super Admin",
    admin_license: "Admin License",
    participant_account: "Manager Account",
    leagues_unit: "leagues",
    logout: "Sign Out",
    your_leagues: "Your Leagues",
    no_leagues:
      "You are not enrolled in any league yet. If you were invited, open the invite link sent by your Admin!",
    teams_label: "Teams",
    budget_label: "Budget",
    open_btn: "Open →",
    wizard_title: "🧙‍♂️ Initial Auction Setup Wizard",
    wizard_slots: "Available license slots",
    wizard_change_later: "You can change any rule later too!",
    wizard_restart: "🔄 Restart Wizard",
    step_1: "1. League & Format",
    step_2: "2. Budget & Squads",
    step_3: "3. Auction Room Rules",
    step_4: "4. Summary & Start",
    league_name_label: "Your League Name *",
    game_mode_label: "Game Mode",
    participants_label: "Number of Teams",
    next_budget: "Next: Budget & Squads →",
    back_btn: "← Back",
    next_room: "Next: Auction Room Rules →",
    next_summary: "Next: Final Summary →",
    edit_rules: "← Edit Rules",
    create_league_btn: "Create League & Open Board →",
    no_license_title: "Want to create and manage your own League?",
    no_license_desc:
      "Creating a new league is reserved for Admins with an active license. Get your license on Fantaricccio.it or contact support.",
    get_license_btn: "Get License on Fantaricccio.it →",
    portal_link: "Official Portal Fantaricccio.it",
  },
  es: {
    loading_platform: "Cargando Plataforma...",
    try_demo: "🎮 Probar Demo (1 Clic)",
    subtitle_login: "Gestiona tu subasta en vivo, sobres cerrados y plantillas en la nube.",
    google_btn: "Continuar con Google (elegir cuenta)",
    google_privacy_prefix: "Al continuar con Google aceptas nuestra",
    privacy_link: "Política de Privacidad y Cookies",
    email_label: "Correo electrónico",
    password_label: "Contraseña",
    accept_terms_prefix: "He leído y acepto la",
    accept_terms_link: "Política de Privacidad y Términos de Uso",
    accept_terms_suffix: "(obligatorio) *",
    create_account_btn: "Crear Cuenta Gratis",
    login_btn: "Entrar",
    switch_to_login: "¿Ya tienes cuenta? Inicia sesión",
    switch_to_register: "¿No tienes cuenta? Regístrate",
    forgot_pwd: "¿Olvidaste tu contraseña?",
    hello: "Hola",
    super_admin: "Super Admin",
    admin_license: "Licencia Admin",
    participant_account: "Cuenta Participante",
    leagues_unit: "ligas",
    logout: "Salir",
    your_leagues: "Tus Ligas",
    no_leagues:
      "Aún no estás inscrito en ninguna liga. ¡Si te invitaron, abre el enlace enviado por tu Admin!",
    teams_label: "Equipos",
    budget_label: "Presupuesto",
    open_btn: "Abrir →",
    wizard_title: "🧙‍♂️ Asistente de Configuración de Subasta",
    wizard_slots: "Plazas de licencia disponibles",
    wizard_change_later: "¡Podrás cambiar cualquier regla después!",
    wizard_restart: "🔄 Reiniciar Asistente",
    step_1: "1. Liga y Formato",
    step_2: "2. Presupuesto y Plantilla",
    step_3: "3. Reglas Sala Subasta",
    step_4: "4. Resumen e Inicio",
    league_name_label: "Nombre de tu Liga *",
    game_mode_label: "Modo de Juego",
    participants_label: "Número de Equipos",
    next_budget: "Siguiente: Presupuesto →",
    back_btn: "← Atrás",
    next_room: "Siguiente: Sala Subasta →",
    next_summary: "Siguiente: Resumen →",
    edit_rules: "← Editar Reglas",
    create_league_btn: "Crear Liga y Abrir Tablero →",
    no_license_title: "¿Quieres crear y gestionar tu propia Liga?",
    no_license_desc:
      "La creación de ligas está reservada a Admins con licencia activa. Activa tu licencia en Fantaricccio.it o contacta soporte.",
    get_license_btn: "Activar Licencia en Fantaricccio.it →",
    portal_link: "Portal Oficial Fantaricccio.it",
  },
  fr: {
    loading_platform: "Chargement de la Plateforme...",
    try_demo: "🎮 Essayer la Démo (1 Clic)",
    subtitle_login: "Gérez vos enchères en direct, offres scellées et effectifs dans le cloud.",
    google_btn: "Continuer avec Google (choisir un compte)",
    google_privacy_prefix: "En continuant avec Google, vous acceptez notre",
    privacy_link: "Politique de Confidentialité & Cookies",
    email_label: "E-mail",
    password_label: "Mot de passe",
    accept_terms_prefix: "J'ai lu et j'accepte la",
    accept_terms_link: "Politique de Confidentialité et Conditions d'Utilisation",
    accept_terms_suffix: "(obligatoire) *",
    create_account_btn: "Créer un Compte Gratuit",
    login_btn: "Connexion",
    switch_to_login: "Déjà un compte ? Connectez-vous",
    switch_to_register: "Pas encore de compte ? Inscrivez-vous",
    forgot_pwd: "Mot de passe oublié ?",
    hello: "Bonjour",
    super_admin: "Super Admin",
    admin_license: "Licence Admin",
    participant_account: "Compte Participant",
    leagues_unit: "ligues",
    logout: "Déconnexion",
    your_leagues: "Vos Ligues",
    no_leagues:
      "Vous n'êtes encore inscrit à aucune ligue. Si vous avez été invité, ouvrez le lien reçu de votre Admin !",
    teams_label: "Équipes",
    budget_label: "Budget",
    open_btn: "Ouvrir →",
    wizard_title: "🧙‍♂️ Assistant de Configuration des Enchères",
    wizard_slots: "Places de licence disponibles",
    wizard_change_later: "Vous pourrez modifier chaque règle plus tard !",
    wizard_restart: "🔄 Recommencer",
    step_1: "1. Ligue & Format",
    step_2: "2. Budget & Effectif",
    step_3: "3. Règles Salle",
    step_4: "4. Résumé & Départ",
    league_name_label: "Nom de votre Ligue *",
    game_mode_label: "Mode de Jeu",
    participants_label: "Nombre d'Équipes",
    next_budget: "Suivant : Budget & Effectif →",
    back_btn: "← Retour",
    next_room: "Suivant : Règles Salle →",
    next_summary: "Suivant : Résumé →",
    edit_rules: "← Modifier Règles",
    create_league_btn: "Créer la Ligue & Ouvrir →",
    no_license_title: "Vous voulez créer et gérer votre propre Ligue ?",
    no_license_desc:
      "La création de ligue est réservée aux Admins avec licence active. Activez votre licence sur Fantaricccio.it ou contactez le support.",
    get_license_btn: "Activer Licence sur Fantaricccio.it →",
    portal_link: "Portail Officiel Fantaricccio.it",
  },
  de: {
    loading_platform: "Plattform wird geladen...",
    try_demo: "🎮 Demo Testen (1 Klick)",
    subtitle_login: "Verwalte Live-Auktionen, verdeckte Gebote und Kader in der Cloud.",
    google_btn: "Weiter mit Google (Konto wählen)",
    google_privacy_prefix: "Mit Google fortfahren akzeptierst du unsere",
    privacy_link: "Datenschutz- & Cookie-Richtlinie",
    email_label: "E-Mail",
    password_label: "Passwort",
    accept_terms_prefix: "Ich habe die",
    accept_terms_link: "Datenschutzerklärung und Nutzungsbedingungen",
    accept_terms_suffix: "gelesen und akzeptiert (Pflichtfeld) *",
    create_account_btn: "Kostenloses Konto Erstellen",
    login_btn: "Anmelden",
    switch_to_login: "Bereits ein Konto? Hier anmelden",
    switch_to_register: "Noch kein Konto? Jetzt registrieren",
    forgot_pwd: "Passwort vergessen?",
    hello: "Hallo",
    super_admin: "Super Admin",
    admin_license: "Admin-Lizenz",
    participant_account: "Teilnehmer-Konto",
    leagues_unit: "Ligen",
    logout: "Abmelden",
    your_leagues: "Deine Ligen",
    no_leagues:
      "Du bist noch in keiner Liga eingetragen. Falls du eingeladen wurdest, öffne den Einladungslink deines Admins!",
    teams_label: "Teams",
    budget_label: "Budget",
    open_btn: "Öffnen →",
    wizard_title: "🧙‍♂️ Auktions-Einrichtungsassistent",
    wizard_slots: "Verfügbare Lizenzplätze",
    wizard_change_later: "Du kannst jede Regel auch später noch ändern!",
    wizard_restart: "🔄 Neu starten",
    step_1: "1. Liga & Format",
    step_2: "2. Budget & Kader",
    step_3: "3. Auktionsraum",
    step_4: "4. Übersicht & Start",
    league_name_label: "Name deiner Liga *",
    game_mode_label: "Spielmodus",
    participants_label: "Anzahl der Teams",
    next_budget: "Weiter: Budget & Kader →",
    back_btn: "← Zurück",
    next_room: "Weiter: Auktionsraum →",
    next_summary: "Weiter: Übersicht →",
    edit_rules: "← Regeln Bearbeiten",
    create_league_btn: "Liga Erstellen & Öffnen →",
    no_license_title: "Möchtest du deine eigene Liga erstellen?",
    no_license_desc:
      "Das Erstellen einer Liga ist Admins mit aktiver Lizenz vorbehalten. Aktiviere deine Lizenz auf Fantaricccio.it.",
    get_license_btn: "Lizenz auf Fantaricccio.it →",
    portal_link: "Offizielles Portal Fantaricccio.it",
  },
};

interface LanguageContextType {
  lang: SupportedLang;
  setLang: (l: SupportedLang) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "it",
  setLang: () => {},
  t: (k) => TRANSLATIONS.it[k] || k,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SupportedLang>("it");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("fantaasta_lang") as SupportedLang | null;
      if (saved && TRANSLATIONS[saved]) {
        setLangState(saved);
        auth.languageCode = saved;
      } else {
        auth.languageCode = "it";
      }
    } catch {}
  }, []);

  const setLang = (l: SupportedLang) => {
    setLangState(l);
    auth.languageCode = l;
    try {
      localStorage.setItem("fantaasta_lang", l);
    } catch {}
  };

  const t = (key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.it[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}