import type { Variants } from "framer-motion";

export const microInteractions = {
  buttonPress: {
    whileTap: { scale: 0.97 },
    transition: { type: "spring" as const, stiffness: 400, damping: 17 },
  },

  cardHover: {
    whileHover: { y: -4, boxShadow: "0 12px 40px rgba(212,175,55,0.12)" },
    transition: { duration: 0.2 },
  },

  pageEnter: {
    initial: { opacity: 0, filter: "blur(8px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(4px)" },
    transition: { duration: 0.4, ease: "easeOut" as const },
  },

  staggerContainer: {
    animate: { transition: { staggerChildren: 0.08 } },
  } as Variants,

  staggerItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  } as Variants,

  pulseGlow: {
    animate: {
      boxShadow: [
        "0 0 0 0 rgba(212,175,55,0.4)",
        "0 0 0 12px rgba(212,175,55,0)",
      ],
    },
    transition: { duration: 2, repeat: Infinity },
  },

  float: {
    animate: { y: [0, -8, 0] },
    transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const },
  },

  portalRing: {
    animate: { rotate: 360 },
    transition: { duration: 20, repeat: Infinity, ease: "linear" as const },
  },

  fadeInUp: {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" as const },
  },

  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};
