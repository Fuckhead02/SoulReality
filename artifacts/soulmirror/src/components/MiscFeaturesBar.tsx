import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { useAmbientWidget } from "@/components/AmbientSoundWidget";

interface MiscItem {
  icon: string;
  labelKey: string;
  path?: string;
  onClick?: () => void;
  color: string;
}

export default function MiscFeaturesBar() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const { setOpen: setAmbientOpen } = useAmbientWidget();

  const items: MiscItem[] = [
    { icon: "🎧", labelKey: "misc.library", path: "/library", color: "#c4b5fd" },
    { icon: "❤️", labelKey: "misc.favorites", path: "/library", color: "#f472b6" },
    { icon: "🔊", labelKey: "misc.ambient", onClick: () => setAmbientOpen(true), color: "#93c5fd" },
    { icon: "📖", labelKey: "nav.journal", path: "/journal", color: "#fbbf24" },
    { icon: "🔮", labelKey: "nav.astrology", path: "/astrology", color: "#a78bfa" },
    { icon: "○", labelKey: "nav.profile", path: "/profile", color: "#86efac" },
  ];

  return (
    <div className="w-full overflow-x-auto pb-1 mb-8 -mt-2" style={{ scrollbarWidth: "thin" }}>
      <div className="flex gap-2.5 px-1 snap-x">
        {items.map((item, i) => (
          <motion.button
            key={item.labelKey + i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.03 * i }}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => (item.onClick ? item.onClick() : item.path && setLocation(item.path))}
            className="flex-shrink-0 flex items-center gap-2 rounded-full px-4 py-2 cursor-pointer snap-start"
            style={{ background: "rgba(10,10,30,0.55)", border: `1px solid ${item.color}30` }}
          >
            <span className="text-sm" style={{ filter: `drop-shadow(0 0 4px ${item.color}60)` }}>{item.icon}</span>
            <span className="text-[10px] uppercase tracking-widest whitespace-nowrap" style={{ color: `${item.color}cc`, fontFamily: "'Cinzel', serif" }}>
              {t(item.labelKey)}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
