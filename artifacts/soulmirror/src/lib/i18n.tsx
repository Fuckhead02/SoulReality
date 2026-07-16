import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type LanguageCode = "en" | "es" | "fr" | "de" | "pt";

export const LANGUAGES: { code: LanguageCode; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "pt", label: "Português", flag: "🇵🇹" },
];

const STORAGE_KEY = "soulmirror.language";

const DICT: Record<LanguageCode, Record<string, string>> = {
  en: {
    "nav.astrology": "Astrology", "nav.journal": "Journal", "nav.profile": "Profile",
    "nav.library": "Music Library", "nav.settings": "Settings",
    "settings.title": "Settings", "settings.language": "Language", "settings.appearance": "Appearance",
    "settings.dark": "Dark", "settings.light": "Light", "settings.misc": "Preferences",
    "settings.reduceMotion": "Reduce motion", "settings.autoplayMusic": "Autoplay music",
    "settings.close": "Close",
    "misc.title": "Quick Access", "misc.library": "Music Library", "misc.settings": "Settings",
    "misc.favorites": "Favorites", "misc.ambient": "Ambient Sounds", "misc.sleepTimer": "Sleep Timer",
    "player.nowPlaying": "Now Playing", "player.favorites": "My Favorites",
  },
  es: {
    "nav.astrology": "Astrología", "nav.journal": "Diario", "nav.profile": "Perfil",
    "nav.library": "Biblioteca Musical", "nav.settings": "Ajustes",
    "settings.title": "Ajustes", "settings.language": "Idioma", "settings.appearance": "Apariencia",
    "settings.dark": "Oscuro", "settings.light": "Claro", "settings.misc": "Preferencias",
    "settings.reduceMotion": "Reducir movimiento", "settings.autoplayMusic": "Reproducir música automáticamente",
    "settings.close": "Cerrar",
    "misc.title": "Acceso Rápido", "misc.library": "Biblioteca Musical", "misc.settings": "Ajustes",
    "misc.favorites": "Favoritos", "misc.ambient": "Sonidos Ambientales", "misc.sleepTimer": "Temporizador",
    "player.nowPlaying": "Sonando Ahora", "player.favorites": "Mis Favoritos",
  },
  fr: {
    "nav.astrology": "Astrologie", "nav.journal": "Journal", "nav.profile": "Profil",
    "nav.library": "Bibliothèque Musicale", "nav.settings": "Paramètres",
    "settings.title": "Paramètres", "settings.language": "Langue", "settings.appearance": "Apparence",
    "settings.dark": "Sombre", "settings.light": "Clair", "settings.misc": "Préférences",
    "settings.reduceMotion": "Réduire les animations", "settings.autoplayMusic": "Lecture automatique",
    "settings.close": "Fermer",
    "misc.title": "Accès Rapide", "misc.library": "Bibliothèque Musicale", "misc.settings": "Paramètres",
    "misc.favorites": "Favoris", "misc.ambient": "Sons Ambiants", "misc.sleepTimer": "Minuterie",
    "player.nowPlaying": "En Cours de Lecture", "player.favorites": "Mes Favoris",
  },
  de: {
    "nav.astrology": "Astrologie", "nav.journal": "Tagebuch", "nav.profile": "Profil",
    "nav.library": "Musikbibliothek", "nav.settings": "Einstellungen",
    "settings.title": "Einstellungen", "settings.language": "Sprache", "settings.appearance": "Erscheinungsbild",
    "settings.dark": "Dunkel", "settings.light": "Hell", "settings.misc": "Präferenzen",
    "settings.reduceMotion": "Bewegung reduzieren", "settings.autoplayMusic": "Musik automatisch abspielen",
    "settings.close": "Schließen",
    "misc.title": "Schnellzugriff", "misc.library": "Musikbibliothek", "misc.settings": "Einstellungen",
    "misc.favorites": "Favoriten", "misc.ambient": "Umgebungsgeräusche", "misc.sleepTimer": "Schlaf-Timer",
    "player.nowPlaying": "Läuft Gerade", "player.favorites": "Meine Favoriten",
  },
  pt: {
    "nav.astrology": "Astrologia", "nav.journal": "Diário", "nav.profile": "Perfil",
    "nav.library": "Biblioteca Musical", "nav.settings": "Configurações",
    "settings.title": "Configurações", "settings.language": "Idioma", "settings.appearance": "Aparência",
    "settings.dark": "Escuro", "settings.light": "Claro", "settings.misc": "Preferências",
    "settings.reduceMotion": "Reduzir movimento", "settings.autoplayMusic": "Reproduzir música automaticamente",
    "settings.close": "Fechar",
    "misc.title": "Acesso Rápido", "misc.library": "Biblioteca Musical", "misc.settings": "Configurações",
    "misc.favorites": "Favoritos", "misc.ambient": "Sons Ambientes", "misc.sleepTimer": "Temporizador",
    "player.nowPlaying": "Tocando Agora", "player.favorites": "Meus Favoritos",
  },
};

interface LanguageState {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageState | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
      return raw && DICT[raw] ? raw : "en";
    } catch { return "en"; }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, language); } catch { /* ignore */ }
  }, [language]);

  const setLanguage = useCallback((code: LanguageCode) => setLanguageState(code), []);
  const t = useCallback((key: string) => DICT[language]?.[key] ?? DICT.en[key] ?? key, [language]);

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageState {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
