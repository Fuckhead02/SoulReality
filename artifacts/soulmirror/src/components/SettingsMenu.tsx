import { useState } from "react";
import { Settings, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useLanguage, LANGUAGES } from "@/lib/i18n";
import { loadMiscSettings, saveMiscSettings } from "@/lib/settings";
import EdgeSidebar from "@/components/nav/EdgeSidebar";

/**
 * Settings live in a right-edge slide-in sidebar (see EdgeSidebar) instead of
 * a centered modal — the old modal had a backdrop that could swallow clicks
 * before the panel finished opening. The sidebar has no click-through
 * backdrop, so it always opens reliably on hover or click of the edge tab.
 *
 * Can also be opened externally via `externalOpen` / `onClose` props
 * (e.g. from the NavSidebar's "Settings" button).
 */
export default function SettingsMenu({
  accentColor = "#c4b5fd",
  externalOpen,
  onClose,
}: {
  accentColor?: string;
  externalOpen?: boolean;
  onClose?: () => void;
}) {
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [misc, setMisc] = useState(loadMiscSettings);

  const updateMisc = (patch: Partial<typeof misc>) => {
    const next = { ...misc, ...patch };
    setMisc(next);
    saveMiscSettings(next);
  };

  return (
    <EdgeSidebar
      side="right"
      tabIcon={<Settings size={14} />}
      tabLabel={t("nav.settings")}
      accentColor={accentColor}
      externalOpen={externalOpen}
      onExternalClose={onClose}
    >
      <div className="p-6 pt-10" style={{ fontFamily: "'Crimson Pro', serif" }}>
        <h2 className="text-lg mb-6" style={{ color: accentColor, fontFamily: "'Cinzel', serif" }}>
          {t("settings.title")}
        </h2>

        {/* Appearance */}
        <div className="mb-5">
          <label className="text-xs uppercase tracking-widest text-purple-400/50 block mb-2">
            {t("settings.appearance")}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setTheme("dark")}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs cursor-pointer transition-all ${
                theme === "dark"
                  ? "bg-purple-800/40 border border-purple-400 text-purple-100"
                  : "bg-black/20 border border-purple-500/15 text-purple-400/60"
              }`}
            >
              <Moon size={13} /> {t("settings.dark")}
            </button>
            <button
              onClick={() => setTheme("light")}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs cursor-pointer transition-all ${
                theme === "light"
                  ? "bg-purple-800/40 border border-purple-400 text-purple-100"
                  : "bg-black/20 border border-purple-500/15 text-purple-400/60"
              }`}
            >
              <Sun size={13} /> {t("settings.light")}
            </button>
          </div>
        </div>

        {/* Language */}
        <div className="mb-5">
          <label className="text-xs uppercase tracking-widest text-purple-400/50 block mb-2">
            {t("settings.language")}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                className={`flex flex-col items-center gap-1 rounded-lg py-2 text-[10px] cursor-pointer transition-all ${
                  language === l.code
                    ? "bg-purple-800/40 border border-purple-400 text-purple-100"
                    : "bg-black/20 border border-purple-500/15 text-purple-400/60"
                }`}
              >
                <span className="text-base">{l.flag}</span>
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Misc */}
        <div>
          <label className="text-xs uppercase tracking-widest text-purple-400/50 block mb-2">
            {t("settings.misc")}
          </label>
          <div className="flex flex-col gap-2">
            <label className="flex items-center justify-between text-sm text-purple-200/70 cursor-pointer">
              {t("settings.reduceMotion")}
              <input
                type="checkbox"
                checked={misc.reduceMotion}
                onChange={(e) => updateMisc({ reduceMotion: e.target.checked })}
                className="accent-purple-400"
              />
            </label>
            <label className="flex items-center justify-between text-sm text-purple-200/70 cursor-pointer">
              {t("settings.autoplayMusic")}
              <input
                type="checkbox"
                checked={misc.autoplayMusic}
                onChange={(e) => updateMisc({ autoplayMusic: e.target.checked })}
                className="accent-purple-400"
              />
            </label>
          </div>
        </div>
      </div>
    </EdgeSidebar>
  );
}
