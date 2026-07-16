import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
  color: string;
  twinkleOffset: number;
}

const STAR_COLORS = ["#ffffff", "#c4b5fd", "#93c5fd", "#fde68a", "#f9a8d4", "#a5f3fc"];

function createStars(count: number, w: number, h: number): Star[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    size: Math.random() * 1.8 + 0.3,
    opacity: Math.random() * 0.7 + 0.2,
    speed: Math.random() * 0.05 + 0.005,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]!,
    twinkleOffset: Math.random() * Math.PI * 2,
  }));
}

export default function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    let stars = createStars(800, w, h);
    let animId: number;
    let t = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX / w;
      mouseY = e.clientY / h;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const handleResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      stars = createStars(800, w, h);
    };
    window.addEventListener("resize", handleResize);

    const draw = () => {
      t += 0.005;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#08071a";
      ctx.fillRect(0, 0, w, h);

      const grd1 = ctx.createRadialGradient(w * 0.2, h * 0.5, 0, w * 0.2, h * 0.5, w * 0.4);
      grd1.addColorStop(0, "rgba(80,20,150,0.12)");
      grd1.addColorStop(1, "transparent");
      ctx.fillStyle = grd1;
      ctx.fillRect(0, 0, w, h);

      const grd2 = ctx.createRadialGradient(w * 0.8, h * 0.3, 0, w * 0.8, h * 0.3, w * 0.35);
      grd2.addColorStop(0, "rgba(150,20,100,0.08)");
      grd2.addColorStop(1, "transparent");
      ctx.fillStyle = grd2;
      ctx.fillRect(0, 0, w, h);

      const parallaxX = (mouseX - 0.5) * 8;
      const parallaxY = (mouseY - 0.5) * 8;

      for (const star of stars) {
        const twinkle = 0.6 + 0.4 * Math.sin(t * 2 + star.twinkleOffset);
        ctx.globalAlpha = star.opacity * twinkle;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        const sx = star.x + parallaxX * star.size;
        const sy = star.y + parallaxY * star.size;
        ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
