import { useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { useTheme } from "@/lib/theme";
import { SCENES, sceneForPath, type Motif, type SceneVariant } from "@/lib/backgroundScenes";

interface Particle {
  x: number; y: number; size: number; opacity: number;
  colorIdx: number; phase: number; speed: number; sway: number; layer: number;
}
interface Shooter {
  x: number; y: number; vx: number; vy: number;
  length: number; opacity: number; active: boolean; timer: number;
}

function makeParticles(n: number, w: number, h: number, colorCount: number): Particle[] {
  return Array.from({ length: n }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    size: Math.random() * 1.9 + 0.3,
    opacity: Math.random() * 0.75 + 0.2,
    colorIdx: Math.floor(Math.random() * colorCount),
    phase: Math.random() * Math.PI * 2,
    speed: 0.3 + Math.random() * 0.9,
    sway: Math.random() * 30 + 8,
    layer: Math.floor(Math.random() * 3),
  }));
}

/** Resolves the current guide id for /chat/:guideId routes, undefined elsewhere. */
function useCurrentGuideId(path: string): string | undefined {
  const params = useParams<{ guideId?: string }>();
  return path.startsWith("/chat/") ? params.guideId : undefined;
}

export default function CosmicBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const [path] = useLocation();
  const guideId = useCurrentGuideId(path);

  const sceneKey = sceneForPath(path, guideId ?? null);
  const sceneKeyRef = useRef(sceneKey);
  sceneKeyRef.current = sceneKey;

  const isLight = resolvedTheme === "light";
  const isLightRef = useRef(isLight);
  isLightRef.current = isLight;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth, h = window.innerHeight;
    canvas.width = w; canvas.height = h;

    const scene = SCENES[sceneKeyRef.current] ?? SCENES.home!;
    let particles = makeParticles(scene.motif === "stars" ? 1100 : 220, w, h, scene.dark.particleColors.length);
    let currentMotif: Motif = scene.motif;
    let animId: number;
    let t = 0, mx = 0.5, my = 0.5;

    const shooters: Shooter[] = Array.from({ length: 7 }, (_, i) => ({
      x: 0, y: 0, vx: 0, vy: 0, length: 0,
      opacity: 0, active: false, timer: i * 60 + Math.random() * 200,
    }));

    function resetShooter(s: Shooter) {
      s.x = Math.random() * w * 0.8;
      s.y = Math.random() * h * 0.3;
      const spd = 10 + Math.random() * 16;
      const ang = Math.PI / 4 + (Math.random() - 0.5) * 0.7;
      s.vx = Math.cos(ang) * spd; s.vy = Math.sin(ang) * spd;
      s.length = 90 + Math.random() * 160;
      s.opacity = 0.85 + Math.random() * 0.15;
      s.active = true;
    }

    const onMove = (e: MouseEvent) => { mx = e.clientX / w; my = e.clientY / h; };
    const onResize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w; canvas.height = h;
      const s = SCENES[sceneKeyRef.current] ?? SCENES.home!;
      particles = makeParticles(s.motif === "stars" ? 1100 : 220, w, h, s.dark.particleColors.length);
      currentMotif = s.motif;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("resize", onResize);

    function drawNebulas(variant: SceneVariant) {
      for (const nbBlob of variant.nebulas) {
        const nx = w * (nbBlob.cx + nbBlob.dx * Math.sin(t * nbBlob.spd));
        const ny = h * (nbBlob.cy + nbBlob.dy * Math.cos(t * nbBlob.spd * 0.85));
        const alpha = nbBlob.a + nbBlob.da * Math.sin(t * nbBlob.as);
        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, w * nbBlob.r);
        const [r2, g2, b2] = nbBlob.color;
        g.addColorStop(0, `rgba(${r2},${g2},${b2},${alpha})`);
        g.addColorStop(0.5, `rgba(${r2},${g2},${b2},${alpha * 0.35})`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
    }

    function drawOrb(variant: SceneVariant) {
      const [r2, g2, b2] = variant.orb.color;
      const ox = w * variant.orb.x, oy = h * variant.orb.y, orr = w * variant.orb.r;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, orr);
      g.addColorStop(0, `rgba(${r2},${g2},${b2},${variant.orb.a})`);
      g.addColorStop(0.6, `rgba(${r2},${g2},${b2},${variant.orb.a * 0.3})`);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }

    function drawAurora(variant: SceneVariant) {
      const ay = h * 0.8;
      const ao = 0.06 + 0.028 * Math.sin(t * 0.36);
      const aur = ctx.createLinearGradient(0, ay, 0, h);
      const [tr, tg, tb] = variant.glowTop;
      const [br, bg2, bb] = variant.glowBottom;
      const mult = isLightRef.current ? 1.5 : 1;
      aur.addColorStop(0, `rgba(${tr},${tg},${tb},${ao * mult})`);
      aur.addColorStop(0.4, `rgba(${br},${bg2},${bb},${ao * 0.55 * mult})`);
      aur.addColorStop(1, "transparent");
      ctx.fillStyle = aur; ctx.fillRect(0, ay, w, h - ay);
    }

    function drawParticles(variant: SceneVariant, colors: string[]) {
      const px = (mx - 0.5) * 12, py = (my - 0.5) * 12;
      for (const p of particles) {
        let x = p.x, y = p.y, alpha = p.opacity;
        if (currentMotif === "stars") {
          const tw = 0.45 + 0.55 * Math.sin(t * 1.6 + p.phase);
          alpha = (isLightRef.current ? p.opacity * 0.6 : p.opacity) * tw;
          const lScale = 0.35 + p.layer * 0.32;
          x = p.x + px * lScale; y = p.y + py * lScale;
        } else if (currentMotif === "embers") {
          // rise slowly, sway side to side, loop from bottom once past top
          y = ((p.y - t * 18 * p.speed) % (h + 40) + (h + 40)) % (h + 40) - 20;
          x = p.x + Math.sin(t * 0.8 + p.phase) * p.sway;
          const heightFrac = 1 - y / h;
          alpha = p.opacity * Math.max(0, Math.min(1, heightFrac * 1.6)) * (isLightRef.current ? 0.55 : 1);
        } else if (currentMotif === "leaves") {
          // fall gently, swaying, wrap from top
          y = ((p.y + t * 10 * p.speed) % (h + 40) + (h + 40)) % (h + 40) - 20;
          x = p.x + Math.sin(t * 0.6 + p.phase) * p.sway;
          alpha = p.opacity * (0.6 + 0.4 * Math.sin(t + p.phase)) * (isLightRef.current ? 0.6 : 1);
        } else if (currentMotif === "waves") {
          // gentle bobbing drift near the lower half, gliding sideways
          x = (p.x + t * 6 * p.speed) % w;
          y = p.y + Math.sin(t * 0.9 + p.phase) * (p.sway * 0.4);
          alpha = p.opacity * (0.5 + 0.5 * Math.sin(t * 1.2 + p.phase)) * (isLightRef.current ? 0.55 : 1);
        }
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = colors[p.colorIdx % colors.length]!;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawShooters() {
      for (const ss of shooters) {
        if (!ss.active) {
          ss.timer--;
          if (ss.timer <= 0) { resetShooter(ss); ss.timer = 220 + Math.random() * 380; }
          continue;
        }
        ss.x += ss.vx; ss.y += ss.vy;
        ss.opacity -= 0.012;
        if (ss.opacity <= 0 || ss.x > w + 150 || ss.y > h + 150) {
          ss.active = false; continue;
        }
        const tl = ss.length / 11;
        const sg = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * tl, ss.y - ss.vy * tl);
        sg.addColorStop(0, `rgba(255,255,255,${ss.opacity})`);
        sg.addColorStop(0.25, `rgba(196,181,253,${ss.opacity * 0.55})`);
        sg.addColorStop(1, "transparent");
        ctx.strokeStyle = sg; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * tl, ss.y - ss.vy * tl);
        ctx.stroke();
      }
    }

    const draw = () => {
      const light = isLightRef.current;
      const s = SCENES[sceneKeyRef.current] ?? SCENES.home!;
      if (s.motif !== currentMotif) {
        currentMotif = s.motif;
        particles = makeParticles(currentMotif === "stars" ? 1100 : 220, w, h, s.dark.particleColors.length);
      }
      const variant = light ? s.light : s.dark;
      t += 0.0038;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = variant.bg;
      ctx.fillRect(0, 0, w, h);

      drawNebulas(variant);
      drawOrb(variant);
      drawAurora(variant);
      drawParticles(variant, variant.particleColors);
      if (currentMotif === "stars") drawShooters();

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas ref={ref} className="fixed inset-0 pointer-events-none transition-opacity duration-700" style={{ zIndex: 0 }} />
  );
}
