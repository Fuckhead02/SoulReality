import { useState } from "react";
import { Menu, Settings, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import EdgeSidebar from "./EdgeSidebar";
import { GUIDES } from "@/lib/guides";
import { useLanguage } from "@/lib/i18n";

interface NavLink { path: string; label: string; icon: string }

// ── Top-level links ────────────────────────────────────────────────────────
const TOP_LINKS: NavLink[] = [
  { path: "/", label: "nav.home", icon: "✺" },
];

// ── Section definitions ────────────────────────────────────────────────────
const SECTIONS: {
  key: string;
  label: string;
  icon: string;
  color: string;
  links: NavLink[];
}[] = [
  {
    key: "guides",
    label: "AI Guides",
    icon: "🔮",
    color: "#c4b5fd",
    links: [], // guides rendered separately
  },
  {
    key: "astrology",
    label: "Astrology",
    icon: "✦",
    color: "#93c5fd",
    links: [
      { path: "/astrology", label: "Astrology Hub", icon: "⊕" },
      { path: "/cosmic-calendar", label: "Cosmic Calendar", icon: "📅" },
    ],
  },
  {
    key: "divination",
    label: "Divination",
    icon: "🃏",
    color: "#a78bfa",
    links: [
      { path: "/oracle", label: "Oracle Deck", icon: "🃏" },
      { path: "/dream-analyzer", label: "Dream Analyzer", icon: "🌌" },
      { path: "/synchronicity", label: "Synchronicity", icon: "🌙" },
      { path: "/archetype-quiz", label: "Archetype Quiz", icon: "🎭" },
      { path: "/soul-contract", label: "Soul Contract", icon: "📜" },
      { path: "/ritual-builder", label: "Ritual Builder", icon: "🔮" },
    ],
  },
  {
    key: "innerwork",
    label: "Inner Work",
    icon: "⚗",
    color: "#fb7185",
    links: [
      { path: "/shadow-bestiary", label: "Shadow Bestiary", icon: "🐉" },
      { path: "/inner-child", label: "Inner Child", icon: "🌿" },
      { path: "/grief-garden", label: "Grief Garden", icon: "🌹" },
      { path: "/relationship-mirror", label: "Relationship Mirror", icon: "🪞" },
      { path: "/gratitude-alchemy", label: "Gratitude Alchemy", icon: "✨" },
    ],
  },
  {
    key: "practice",
    label: "Practice",
    icon: "🌬️",
    color: "#38bdf8",
    links: [
      { path: "/breath", label: "Breath Temple", icon: "🌬️" },
      { path: "/sound-bath", label: "Sound Bath", icon: "🎐" },
    ],
  },
  {
    key: "wisdom",
    label: "Wisdom",
    icon: "📚",
    color: "#34d399",
    links: [
      { path: "/journal", label: "Soul Journal", icon: "📖" },
      { path: "/wisdom-library", label: "Wisdom Library", icon: "📚" },
      { path: "/mantra-generator", label: "Mantra Generator", icon: "🕉️" },
      { path: "/numeroscope", label: "Numeroscope", icon: "🔢" },
      { path: "/library", label: "Music Library", icon: "🎵" },
    ],
  },
];

function NavItem({
  path, label, icon, color = "#c4b5fd", active, onClick,
}: { path: string; label: string; icon: string; color?: string; active: boolean; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.97 }}
      className="flex items-center gap-3 rounded-lg px-3 py-2 text-left w-full cursor-pointer transition-colors"
      style={{
        fontFamily: "'Cinzel', serif",
        background: active ? `${color}15` : "transparent",
        color: active ? color : "rgba(196,181,253,0.5)",
        borderLeft: active ? `2px solid ${color}60` : "2px solid transparent",
      }}
    >
      <span className="text-sm w-5 text-center flex-shrink-0">{icon}</span>
      <span className="text-xs tracking-wide truncate">{label}</span>
    </motion.button>
  );
}

function CollapsibleSection({
  sectionKey, label, icon, color, children, defaultOpen = false,
}: {
  sectionKey: string; label: string; icon: string; color: string;
  children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-1">
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ x: 2 }}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg cursor-pointer transition-colors"
        style={{ color: `${color}90`, fontFamily: "'Cinzel', serif" }}
      >
        <span className="text-xs w-5 text-center">{icon}</span>
        <span className="text-[10px] uppercase tracking-widest flex-1 text-left">{label}</span>
        <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronRight size={10} />
        </motion.div>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden pl-2"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function NavSidebar({
  accentColor = "#c4b5fd",
  onOpenSettings,
}: {
  accentColor?: string;
  onOpenSettings?: () => void;
}) {
  const [location, setLocation] = useLocation();
  const { t } = useLanguage();

  const navigate = (path: string) => setLocation(path);

  return (
    <EdgeSidebar side="left" tabIcon={<Menu size={14} />} tabLabel={t("nav.menu")} accentColor={accentColor}>
      <div className="flex flex-col h-full min-h-screen" style={{ fontFamily: "'Cinzel', serif" }}>
        {/* ── Logo ──────────────────────────────────────── */}
        <div className="px-5 pt-8 pb-4 flex-shrink-0">
          <motion.div
            className="text-sm tracking-widest uppercase cursor-pointer"
            onClick={() => navigate("/")}
            style={{ color: accentColor, fontFamily: "'Cinzel Decorative', serif", opacity: 0.9 }}
            whileHover={{ opacity: 1 }}
          >
            SoulRealm
          </motion.div>
          <div className="mt-1 text-[9px] tracking-widest uppercase text-purple-400/30">
            Ancient wisdom · Modern souls
          </div>
        </div>

        {/* ── Divider ───────────────────────────────────── */}
        <div className="mx-5 mb-3 h-px" style={{ background: `${accentColor}15` }} />

        {/* ── Scrollable nav body ───────────────────────── */}
        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-0.5">

          {/* Home */}
          {TOP_LINKS.map((link) => (
            <NavItem
              key={link.path}
              path={link.path}
              label={t(link.label)}
              icon={link.icon}
              color={accentColor}
              active={location === link.path}
              onClick={() => navigate(link.path)}
            />
          ))}

          <div className="h-2" />

          {/* Guides section */}
          <CollapsibleSection
            sectionKey="guides"
            label="AI Guides"
            icon="🔮"
            color="#c4b5fd"
            defaultOpen={location.startsWith("/chat/")}
          >
            {GUIDES.map((g) => {
              const path = `/chat/${g.id}`;
              return (
                <NavItem
                  key={g.id}
                  path={path}
                  label={g.title}
                  icon={g.symbol}
                  color={g.color}
                  active={location === path}
                  onClick={() => navigate(path)}
                />
              );
            })}
            <NavItem
              path="/chat/council"
              label="Grand Council"
              icon="🌌"
              color="#a5f3fc"
              active={location === "/chat/council"}
              onClick={() => navigate("/chat/council")}
            />
          </CollapsibleSection>

          {/* All other sections */}
          {SECTIONS.filter((s) => s.key !== "guides").map((section) => (
            <CollapsibleSection
              key={section.key}
              sectionKey={section.key}
              label={section.label}
              icon={section.icon}
              color={section.color}
              defaultOpen={section.links.some((l) => location === l.path)}
            >
              {section.links.map((link) => (
                <NavItem
                  key={link.path}
                  path={link.path}
                  label={link.label}
                  icon={link.icon}
                  color={section.color}
                  active={location === link.path}
                  onClick={() => navigate(link.path)}
                />
              ))}
            </CollapsibleSection>
          ))}
        </div>

        {/* ── Footer actions ────────────────────────────── */}
        <div className="flex-shrink-0 mx-3 mb-5 space-y-0.5">
          <div className="h-px mb-2" style={{ background: `${accentColor}15` }} />

          <NavItem
            path="/profile"
            label="Profile"
            icon="○"
            color="rgba(196,181,253,0.6)"
            active={location === "/profile"}
            onClick={() => navigate("/profile")}
          />

          <motion.button
            onClick={onOpenSettings}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-left w-full cursor-pointer transition-colors"
            style={{
              fontFamily: "'Cinzel', serif",
              color: "rgba(196,181,253,0.5)",
              borderLeft: "2px solid transparent",
            }}
          >
            <span className="w-5 text-center flex-shrink-0 flex items-center justify-center">
              <Settings size={13} />
            </span>
            <span className="text-xs tracking-wide">Settings</span>
          </motion.button>
        </div>
      </div>
    </EdgeSidebar>
  );
}
