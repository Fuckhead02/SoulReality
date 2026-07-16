import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { NatalChart, PlanetPosition } from "@/lib/astrology";
import { SIGN_ELEMENTS, SIGN_SYMBOLS, ZODIAC_SIGNS, ASPECT_COLORS, ELEMENT_COLORS } from "@/lib/astrology";

interface BirthChartVisualProps {
  chart: NatalChart;
  size?: number;
  className?: string;
}

const PLANET_COLORS: Record<string, string> = {
  Sun: "#ffd700", Moon: "#d4c8f0", Mercury: "#a0c4ff", Venus: "#ffb3d1",
  Mars: "#ff7070", Jupiter: "#ffb347", Saturn: "#c8a87a", Uranus: "#80d4e8",
  Neptune: "#7b8cde", Pluto: "#c084fc",
};

export default function BirthChartVisual({ chart, size = 460, className = "" }: BirthChartVisualProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tooltip, setTooltip] = useState<{ planet: PlanetPosition; x: number; y: number } | null>(null);
  const [showAspects, setShowAspects] = useState(true);

  const CENTER = size / 2;
  const OUTER_R = size * 0.47;
  const SIGN_R = size * 0.40;
  const PLANET_R = size * 0.30;
  const INNER_R = size * 0.22;

  const lonToAngle = useCallback((lon: number): number => {
    // 0° Aries = top (-90°), clockwise
    return ((lon - 90) * Math.PI) / 180;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);

    // Background
    const bgGrad = ctx.createRadialGradient(CENTER, CENTER, 0, CENTER, CENTER, OUTER_R);
    bgGrad.addColorStop(0, "rgba(10,6,30,0.95)");
    bgGrad.addColorStop(1, "rgba(5,3,20,0.98)");
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, OUTER_R + 2, 0, 2 * Math.PI);
    ctx.fill();

    // ── Zodiac band ──────────────────────────────────────────────────────────
    ZODIAC_SIGNS.forEach((sign, idx) => {
      const startAngle = lonToAngle(idx * 30);
      const endAngle = lonToAngle((idx + 1) * 30);
      const element = SIGN_ELEMENTS[sign] ?? "air";

      // Element color band
      ctx.beginPath();
      ctx.moveTo(CENTER, CENTER);
      ctx.arc(CENTER, CENTER, OUTER_R, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = ELEMENT_COLORS[element] ?? "rgba(212,175,55,0.08)";
      ctx.fill();

      // Outer ring
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, OUTER_R, startAngle, endAngle);
      ctx.strokeStyle = "rgba(212,175,55,0.2)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Sign separator line
      const x1 = CENTER + Math.cos(startAngle) * SIGN_R;
      const y1 = CENTER + Math.sin(startAngle) * SIGN_R;
      const x2 = CENTER + Math.cos(startAngle) * OUTER_R;
      const y2 = CENTER + Math.sin(startAngle) * OUTER_R;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = "rgba(212,175,55,0.15)";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Sign symbol
      const midAngle = lonToAngle(idx * 30 + 15);
      const symR = (SIGN_R + OUTER_R) / 2;
      const sx = CENTER + Math.cos(midAngle) * symR;
      const sy = CENTER + Math.sin(midAngle) * symR;
      ctx.font = `${size * 0.042}px serif`;
      ctx.fillStyle = "#d4af37";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(SIGN_SYMBOLS[sign] ?? sign[0], sx, sy);
    });

    // ── Sign ring ────────────────────────────────────────────────────────────
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, SIGN_R, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(212,175,55,0.3)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // ── House divisions ──────────────────────────────────────────────────────
    if (chart.houses.length > 0) {
      chart.houses.forEach((house) => {
        const angle = lonToAngle(house.longitude);
        const x1 = CENTER + Math.cos(angle) * INNER_R;
        const y1 = CENTER + Math.sin(angle) * INNER_R;
        const x2 = CENTER + Math.cos(angle) * PLANET_R * 0.88;
        const y2 = CENTER + Math.sin(angle) * PLANET_R * 0.88;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = "rgba(196,181,253,0.15)";
        ctx.lineWidth = house.house % 3 === 1 ? 1 : 0.5;
        ctx.stroke();

        // Angular house numbers (1,4,7,10)
        if ([1, 4, 7, 10].includes(house.house)) {
          const numR = PLANET_R * 0.94;
          const nx = CENTER + Math.cos(angle) * numR;
          const ny = CENTER + Math.sin(angle) * numR;
          ctx.font = `${size * 0.022}px 'Inter', sans-serif`;
          ctx.fillStyle = "rgba(196,181,253,0.5)";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(house.house), nx, ny);
        }
      });
    }

    // ── Inner circle ─────────────────────────────────────────────────────────
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, INNER_R, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(212,175,55,0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // ── Aspect lines ─────────────────────────────────────────────────────────
    if (showAspects && chart.aspects.length > 0) {
      chart.aspects.slice(0, 15).forEach((aspect) => {
        const p1 = chart.planets.find((p) => p.name === aspect.planet1);
        const p2 = chart.planets.find((p) => p.name === aspect.planet2);
        if (!p1 || !p2) return;

        const a1 = lonToAngle(p1.longitude);
        const a2 = lonToAngle(p2.longitude);
        const x1 = CENTER + Math.cos(a1) * INNER_R;
        const y1 = CENTER + Math.sin(a1) * INNER_R;
        const x2 = CENTER + Math.cos(a2) * INNER_R;
        const y2 = CENTER + Math.sin(a2) * INNER_R;

        const color = ASPECT_COLORS[aspect.aspect] ?? "rgba(212,175,55,0.3)";
        const alpha = Math.max(0.15, 0.6 - aspect.orb * 0.06);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color.replace(/[\d.]+\)$/, `${alpha})`);
        ctx.lineWidth = aspect.orb < 2 ? 1.2 : 0.6;
        ctx.setLineDash(aspect.aspect === "Opposition" ? [4, 3] : []);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    }

    // ── Ascendant line ────────────────────────────────────────────────────────
    if (chart.ascendant) {
      const angle = lonToAngle(chart.ascendant.longitude);
      ctx.beginPath();
      ctx.moveTo(CENTER, CENTER);
      ctx.lineTo(CENTER + Math.cos(angle) * SIGN_R * 0.98, CENTER + Math.sin(angle) * SIGN_R * 0.98);
      ctx.strokeStyle = "rgba(212,175,55,0.5)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // ASC label
      const lx = CENTER + Math.cos(angle) * (SIGN_R * 0.83);
      const ly = CENTER + Math.sin(angle) * (SIGN_R * 0.83);
      ctx.font = `bold ${size * 0.025}px 'Inter', sans-serif`;
      ctx.fillStyle = "#d4af37";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ASC", lx, ly);
    }

    // ── Planet glyphs ─────────────────────────────────────────────────────────
    const planetRadius = size * 0.026;
    chart.planets.forEach((planet) => {
      const angle = lonToAngle(planet.longitude);
      const px = CENTER + Math.cos(angle) * PLANET_R;
      const py = CENTER + Math.sin(angle) * PLANET_R;

      const color = PLANET_COLORS[planet.name] ?? "#c4b5fd";

      // Planet dot
      ctx.beginPath();
      ctx.arc(px, py, planetRadius, 0, 2 * Math.PI);
      ctx.fillStyle = `${color}22`;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Planet symbol
      ctx.font = `${size * 0.038}px serif`;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(planet.symbol, px, py);

      // Retrograde marker
      if (planet.retrograde) {
        ctx.font = `${size * 0.018}px serif`;
        ctx.fillStyle = "rgba(255,120,120,0.9)";
        ctx.fillText("℞", px + planetRadius * 1.4, py - planetRadius * 1.4);
      }

      // Degree tick on outer ring
      const tickAngle = lonToAngle(planet.longitude);
      const tx1 = CENTER + Math.cos(tickAngle) * (SIGN_R + 1);
      const ty1 = CENTER + Math.sin(tickAngle) * (SIGN_R + 1);
      const tx2 = CENTER + Math.cos(tickAngle) * (SIGN_R + size * 0.022);
      const ty2 = CENTER + Math.sin(tickAngle) * (SIGN_R + size * 0.022);
      ctx.beginPath();
      ctx.moveTo(tx1, ty1);
      ctx.lineTo(tx2, ty2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // ── Center mandala ────────────────────────────────────────────────────────
    const centerGrad = ctx.createRadialGradient(CENTER, CENTER, 0, CENTER, CENTER, INNER_R * 0.5);
    centerGrad.addColorStop(0, "rgba(212,175,55,0.08)");
    centerGrad.addColorStop(1, "rgba(212,175,55,0)");
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, INNER_R * 0.5, 0, 2 * Math.PI);
    ctx.fillStyle = centerGrad;
    ctx.fill();

    ctx.font = `${size * 0.055}px serif`;
    ctx.fillStyle = "rgba(212,175,55,0.4)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦", CENTER, CENTER);
  }, [chart, showAspects, size, CENTER, OUTER_R, SIGN_R, PLANET_R, INNER_R, lonToAngle]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const planetRadius = size * 0.042;
    const found = chart.planets.find((planet) => {
      const angle = lonToAngle(planet.longitude);
      const px = CENTER + Math.cos(angle) * PLANET_R;
      const py = CENTER + Math.sin(angle) * PLANET_R;
      const dist = Math.sqrt((mx - px) ** 2 + (my - py) ** 2);
      return dist < planetRadius * 1.8;
    });

    if (found) {
      const displayX = e.clientX - rect.left;
      const displayY = e.clientY - rect.top;
      setTooltip({ planet: found, x: displayX, y: displayY });
    } else {
      setTooltip(null);
    }
  }, [chart.planets, CENTER, PLANET_R, lonToAngle, size]);

  return (
    <div className={`relative inline-block ${className}`} style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="rounded-full cursor-crosshair"
        style={{ width: "100%", height: "100%" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      />

      {/* Aspect toggle */}
      <button
        onClick={() => setShowAspects((v) => !v)}
        className="absolute bottom-2 right-2 text-xs px-2 py-1 rounded-md transition-all"
        style={{
          background: "rgba(10,6,30,0.8)",
          border: `1px solid ${showAspects ? "rgba(212,175,55,0.4)" : "rgba(212,175,55,0.15)"}`,
          color: showAspects ? "#d4af37" : "rgba(212,175,55,0.4)",
          fontFamily: "'Cinzel', serif",
          fontSize: "0.65rem",
        }}
      >
        {showAspects ? "⚹ Aspects" : "⚹ Hidden"}
      </button>

      {/* Tooltip */}
      <AnimatePresence>
        {tooltip && (
          <motion.div
            key={tooltip.planet.name}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute pointer-events-none z-20 rounded-lg px-3 py-2 text-xs shadow-xl"
            style={{
              left: Math.min(tooltip.x + 10, size - 130),
              top: Math.max(tooltip.y - 50, 4),
              background: "rgba(8,5,24,0.95)",
              border: `1px solid ${PLANET_COLORS[tooltip.planet.name] ?? "#c4b5fd"}40`,
              backdropFilter: "blur(12px)",
              minWidth: 120,
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span style={{ color: PLANET_COLORS[tooltip.planet.name] ?? "#c4b5fd", fontSize: "1rem" }}>
                {tooltip.planet.symbol}
              </span>
              <span className="font-semibold" style={{ color: PLANET_COLORS[tooltip.planet.name] ?? "#c4b5fd", fontFamily: "'Cinzel', serif" }}>
                {tooltip.planet.name}
              </span>
              {tooltip.planet.retrograde && <span className="text-red-400 text-xs">℞</span>}
            </div>
            <div className="text-purple-300/80" style={{ fontFamily: "'Crimson Pro', serif" }}>
              {tooltip.planet.sign} {tooltip.planet.signDegree.toFixed(1)}°
            </div>
            <div className="text-purple-400/50 text-xs mt-0.5">
              House {tooltip.planet.house}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
