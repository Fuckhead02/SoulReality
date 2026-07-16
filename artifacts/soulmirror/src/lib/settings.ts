/** Shared "misc" preferences (reduce motion / autoplay music), readable from
 * both the settings sidebar and the music player without prop drilling.
 * Persisted to localStorage and broadcast via a custom window event so any
 * mounted provider can react live to a toggle. */

const MISC_KEY = "soulmirror.settings.misc";
export const MISC_SETTINGS_EVENT = "soulmirror:misc-settings-changed";

export interface MiscSettings {
  reduceMotion: boolean;
  autoplayMusic: boolean;
}

const DEFAULTS: MiscSettings = { reduceMotion: false, autoplayMusic: true };

export function loadMiscSettings(): MiscSettings {
  try {
    const raw = localStorage.getItem(MISC_KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveMiscSettings(next: MiscSettings) {
  try {
    localStorage.setItem(MISC_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  document.documentElement.classList.toggle("reduce-motion", next.reduceMotion);
  try {
    window.dispatchEvent(new CustomEvent<MiscSettings>(MISC_SETTINGS_EVENT, { detail: next }));
  } catch {
    /* ignore */
  }
}
