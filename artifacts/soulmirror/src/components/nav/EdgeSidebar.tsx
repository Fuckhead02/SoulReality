import { useRef, useState, useEffect, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface EdgeSidebarProps {
  side: "left" | "right";
  /** Small icon shown on the always-visible edge tab. */
  tabIcon: ReactNode;
  tabLabel: string;
  accentColor: string;
  children: ReactNode;
  widthClass?: string;
  /** Controlled open state — when provided, the sidebar becomes externally controlled.
   *  The tab still works as a local toggle on top of this. */
  externalOpen?: boolean;
  onExternalClose?: () => void;
}

/**
 * A slide-in sidebar anchored to a screen edge. A thin tab stays visible at
 * all times; hovering it (desktop) slides the panel open, and clicking it
 * "pins" the panel open/closed for touch devices that can't hover.
 *
 * Supports external open control via `externalOpen` / `onExternalClose`.
 */
export default function EdgeSidebar({
  side, tabIcon, tabLabel, accentColor, children,
  widthClass = "w-[280px]",
  externalOpen,
  onExternalClose,
}: EdgeSidebarProps) {
  const [hovering, setHovering] = useState(false);
  const [pinned, setPinned] = useState(false);
  const closeTimer = useRef<number | null>(null);

  // Sync pinned state with external open
  useEffect(() => {
    if (externalOpen !== undefined) {
      setPinned(externalOpen);
    }
  }, [externalOpen]);

  const open = hovering || pinned || (externalOpen ?? false);
  const isLeft = side === "left";

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setHovering(false), 220);
  };
  const cancelClose = () => {
    if (closeTimer.current) { window.clearTimeout(closeTimer.current); closeTimer.current = null; }
  };

  const handleTogglePin = () => {
    const next = !pinned;
    setPinned(next);
    if (!next && onExternalClose) onExternalClose();
  };

  const handlePanelLeave = () => {
    scheduleClose();
    // If externally forced open, don't close on mouse leave
    if (!externalOpen) scheduleClose();
  };

  return (
    <>
      {/* Edge tab / switch */}
      <motion.button
        onMouseEnter={() => { cancelClose(); setHovering(true); }}
        onMouseLeave={scheduleClose}
        onClick={handleTogglePin}
        title={tabLabel}
        aria-label={tabLabel}
        aria-expanded={open}
        className={`fixed top-1/2 -translate-y-1/2 z-[90] flex items-center justify-center cursor-pointer ${isLeft ? "left-0 rounded-r-xl" : "right-0 rounded-l-xl"}`}
        style={{
          width: 22, height: 64,
          background: "rgba(10,10,26,0.62)",
          border: `1px solid ${accentColor}40`,
          borderLeft: isLeft ? "none" : `1px solid ${accentColor}40`,
          borderRight: isLeft ? `1px solid ${accentColor}40` : "none",
          backdropFilter: "blur(10px)",
        }}
        animate={{ x: open ? (isLeft ? 4 : -4) : 0 }}
        whileHover={{ scale: 1.04 }}
      >
        <motion.div
          style={{ color: accentColor }}
          animate={{ rotate: open ? (isLeft ? 180 : -180) : 0 }}
          transition={{ duration: 0.3 }}
        >
          {tabIcon}
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={tabLabel}
            onMouseEnter={() => { cancelClose(); setHovering(true); }}
            onMouseLeave={handlePanelLeave}
            initial={{ x: isLeft ? "-100%" : "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: isLeft ? "-100%" : "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className={`fixed top-0 ${isLeft ? "left-0" : "right-0"} h-screen z-[89] ${widthClass} overflow-y-auto`}
            style={{
              background: "rgba(8,7,20,0.92)",
              backdropFilter: "blur(28px)",
              borderRight: isLeft ? `1px solid ${accentColor}25` : "none",
              borderLeft: isLeft ? "none" : `1px solid ${accentColor}25`,
              boxShadow: isLeft ? "8px 0 40px rgba(0,0,0,0.5)" : "-8px 0 40px rgba(0,0,0,0.5)",
            }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
