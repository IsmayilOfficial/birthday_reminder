import React, { useEffect, useRef } from 'react';

const CONFETTI_COLORS = [
  '#7655D9',
  '#FF8B91',
  '#FFC7AA',
  '#E9E1FF',
  '#FFD166',
  '#4CC9F0',
];

const ConfettiBurst = ({ active, burstKey }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active || burstKey <= 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particleCount = 85;
    const particles = Array.from({ length: particleCount }, () => ({
      x: window.innerWidth * (0.2 + Math.random() * 0.6),
      y: window.innerHeight * 0.16 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 11,
      vy: -(4 + Math.random() * 6),
      size: 6 + Math.random() * 5,
      color:
        CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.22,
      opacity: 1,
      isCircle: Math.random() > 0.68,
    }));

    let animationId;
    const startTime = performance.now();
    const duration = 2600;

    const tick = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let anyVisible = false;
      for (const p of particles) {
        p.vy += 0.18;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        if (elapsed > duration * 0.6) {
          p.opacity = Math.max(
            0,
            1 - (elapsed - duration * 0.6) / (duration * 0.4)
          );
        }

        if (p.opacity > 0 && p.y < canvas.height + 24) {
          anyVisible = true;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          if (p.isCircle) {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          }
          ctx.restore();
        }
      }

      if (anyVisible && elapsed < duration) {
        animationId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animationId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [active, burstKey]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
};

export default ConfettiBurst;
