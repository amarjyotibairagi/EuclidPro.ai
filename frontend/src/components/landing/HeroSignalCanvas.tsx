"use client";

import React, { useEffect, useRef } from "react";

type Particle = {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  orbit: number;
  fade: number;
};

type Star = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  phase: number;
};

type PointerState = {
  x: number;
  y: number;
  active: boolean;
};

const TAU = Math.PI * 2;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function distancePointToSegment(pointX: number, pointY: number, start: Particle, end: Particle) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(pointX - start.x, pointY - start.y);
  }

  const t = clamp(((pointX - start.x) * dx + (pointY - start.y) * dy) / lengthSquared, 0, 1);
  const projectedX = start.x + t * dx;
  const projectedY = start.y + t * dy;

  return Math.hypot(pointX - projectedX, pointY - projectedY);
}

function getLogoGeometry(width: number, height: number) {
  const logoSize = clamp(width * 0.42, 220, 520);
  const ringRadius = logoSize * 0.44;
  const outerRadius = ringRadius + logoSize * 0.18;

  if (width < 1024) {
    return {
      x: width * 0.5,
      y: Math.max(210, height * 0.25),
      ringRadius,
      outerRadius
    };
  }

  const canvasPadding = 40;
  const maxGridWidth = 1152;
  const gridLeft = Math.max(canvasPadding, (width - maxGridWidth) / 2);
  const translateX = width >= 1280 ? -160 : -96;
  const translateY = -80;

  return {
    x: gridLeft + translateX + logoSize / 2,
    y: height / 2 + translateY,
    ringRadius,
    outerRadius
  };
}

interface HeroSignalCanvasProps {
  logoRef: React.RefObject<HTMLDivElement | null>;
  isDark?: boolean;
}

function getLogoGeometryFromDom(
  canvas: HTMLCanvasElement,
  logoElement: HTMLElement | null,
  fallbackWidth: number,
  fallbackHeight: number
) {
  if (!logoElement) {
    return getLogoGeometry(fallbackWidth, fallbackHeight);
  }

  const canvasRect = canvas.getBoundingClientRect();
  const logoRect = logoElement.getBoundingClientRect();
  const logoSize = Math.max(logoRect.width, logoRect.height);
  const ringRadius = logoSize * 0.5;
  const outerRadius = logoSize * 0.76;

  return {
    x: logoRect.left - canvasRect.left + logoRect.width / 2,
    y: logoRect.top - canvasRect.top + logoRect.height / 2,
    ringRadius,
    outerRadius
  };
}

export default function HeroSignalCanvas({ logoRef, isDark = true }: HeroSignalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let logo = { x: 0, y: 0, ringRadius: 0, outerRadius: 0 };
    let particles: Particle[] = [];
    let stars: Star[] = [];
    let pointer: PointerState = { x: 0, y: 0, active: false };

    const createStars = () => {
      const nextStars: Star[] = [];
      const count = Math.min(240, Math.max(104, Math.floor((width * height) / 7600)));
      const safeRadius = logo.outerRadius + 36;
      let attempts = 0;

      while (nextStars.length < count && attempts < count * 4) {
        attempts += 1;
        const topRightBias = width > 760 && Math.random() < 0.38;
        const x = topRightBias ? width * (0.58 + Math.random() * 0.38) : Math.random() * width;
        const y = topRightBias ? height * (0.08 + Math.random() * 0.34) : Math.random() * height;

        if (Math.hypot(x - logo.x, y - logo.y) < safeRadius) continue;

        nextStars.push({
          x,
          y,
          radius: 0.35 + Math.random() * 0.95,
          alpha: 0.1 + Math.random() * 0.28,
          phase: Math.random() * TAU
        });
      }

      stars = nextStars;
    };

    const createParticles = () => {
      const nextParticles: Particle[] = [];
      const count = Math.min(340, Math.max(136, Math.floor(width / 7.5)));
      const rightTravel = Math.max(width - logo.x + logo.outerRadius, width * 0.48);
      const safeRadius = logo.outerRadius + 28;

      for (let i = 0; i < count; i += 1) {
        const topRightCluster = width > 760 && Math.random() < 0.28;
        const bottomRightCluster = width > 760 && !topRightCluster && Math.random() < 0.48;

        if (topRightCluster) {
          const clusterX = width * (0.66 + Math.random() * 0.3);
          const clusterY = height * (0.08 + Math.random() * 0.36);
          const logoDistance = Math.hypot(clusterX - logo.x, clusterY - logo.y);
          if (logoDistance > safeRadius) {
            const fade = 0.54 + Math.random() * 0.42;
            nextParticles.push({
              baseX: clusterX,
              baseY: clusterY,
              x: clusterX,
              y: clusterY,
              radius: 0.78 + Math.random() * 1.65 * fade,
              phase: Math.random() * TAU,
              speed: 0.62 + Math.random() * 0.82,
              orbit: 6 + Math.random() * 14 * fade,
              fade
            });
            continue;
          }
        }

        if (bottomRightCluster) {
          const clusterX = width * (0.68 + Math.random() * 0.29);
          const clusterY = height * (0.52 + Math.random() * 0.42);
          const logoDistance = Math.hypot(clusterX - logo.x, clusterY - logo.y);
          if (logoDistance > safeRadius) {
            const fade = 0.48 + Math.random() * 0.42;
            nextParticles.push({
              baseX: clusterX,
              baseY: clusterY,
              x: clusterX,
              y: clusterY,
              radius: 0.82 + Math.random() * 1.65 * fade,
              phase: Math.random() * TAU,
              speed: 0.48 + Math.random() * 0.72,
              orbit: 5 + Math.random() * 12 * fade,
              fade
            });
            continue;
          }
        }

        const t = Math.pow(i / Math.max(1, count - 1), 1.75);
        const ringAngle = -Math.PI / 2 + Math.random() * Math.PI;
        const startX = logo.x + safeRadius + 20 + Math.random() * 36;
        const startY = logo.y + Math.sin(ringAngle) * logo.ringRadius * 0.86;

        const spreadAngle = (Math.random() - 0.5) * (0.16 + t * 0.72);
        const direction = ringAngle * 0.26 + spreadAngle;
        const travel = rightTravel * (0.03 + t * 1.05);
        const verticalDilution = (Math.random() - 0.5) * t * Math.min(height * 0.38, 310);
        const fade = clamp(1 - t * 0.86, 0.08, 1);

        let baseX = startX + Math.cos(direction) * travel;
        const baseY = startY + Math.sin(direction) * travel * 0.72 + verticalDilution;

        if (width > 760 && baseY > height * 0.48 && baseX < width * 0.66) {
          baseX += (width * 0.66 - baseX) * (0.62 + Math.random() * 0.2);
        }

        nextParticles.push({
          baseX,
          baseY,
          x: baseX,
          y: baseY,
          radius: 0.85 + Math.random() * 1.9 * fade,
          phase: Math.random() * TAU,
          speed: 0.54 + Math.random() * 0.9,
          orbit: 4 + Math.random() * 14 * fade,
          fade
        });
      }

      particles = nextParticles;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      logo = getLogoGeometryFromDom(canvas, logoRef.current, width, height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
      createParticles();
    };

    const syncLogoGeometry = () => {
      const nextLogo = getLogoGeometryFromDom(canvas, logoRef.current, width, height);
      const resized = Math.abs(nextLogo.outerRadius - logo.outerRadius);

      logo = nextLogo;

      if (resized > 12) {
        logo = nextLogo;
        createStars();
        createParticles();
      }
    };

    const drawBackground = () => {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      if (isDarkRef.current) {
        gradient.addColorStop(0, "#020611");
        gradient.addColorStop(0.28, "#071225");
        gradient.addColorStop(0.56, "#091c2d");
        gradient.addColorStop(0.82, "#06101f");
        gradient.addColorStop(1, "#030711");
      } else {
        gradient.addColorStop(0, "#F7F7F2");
        gradient.addColorStop(0.28, "#ECEFE9");
        gradient.addColorStop(0.56, "#ECF2F1");
        gradient.addColorStop(0.82, "#ECEFE9");
        gradient.addColorStop(1, "#F7F7F2");
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      const horizon = ctx.createLinearGradient(0, height * 0.22, width, height);
      if (isDarkRef.current) {
        horizon.addColorStop(0, "rgba(155, 234, 248, 0.05)");
        horizon.addColorStop(0.46, "rgba(13, 58, 81, 0.14)");
        horizon.addColorStop(1, "rgba(5, 9, 20, 0)");
      } else {
        horizon.addColorStop(0, "rgba(69, 130, 150, 0.05)");
        horizon.addColorStop(0.46, "rgba(42, 111, 128, 0.08)");
        horizon.addColorStop(1, "rgba(247, 247, 242, 0)");
      }
      ctx.fillStyle = horizon;
      ctx.fillRect(0, 0, width, height);
    };

    const drawStars = (time: number) => {
      const safeRadius = logo.outerRadius + 32;

      stars.forEach((star) => {
        if (Math.hypot(star.x - logo.x, star.y - logo.y) < safeRadius) return;

        const shimmer = prefersReducedMotion ? 0 : Math.sin(time * 0.00045 + star.phase) * 0.08;
        const alpha = clamp(star.alpha + shimmer, 0.06, 0.34);

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, TAU);
        ctx.fillStyle = isDarkRef.current
          ? `rgba(217, 251, 255, ${alpha})`
          : `rgba(42, 111, 128, ${alpha})`;
        ctx.fill();
      });
    };

    const drawParticles = (time: number) => {
      particles.forEach((particle) => {
        const drift = prefersReducedMotion ? 0 : time * 0.00172 * particle.speed;
        const naturalX = particle.baseX + Math.cos(drift + particle.phase) * particle.orbit;
        const naturalY = particle.baseY + Math.sin(drift * 0.82 + particle.phase) * particle.orbit;
        let repulseX = 0;
        let repulseY = 0;

        if (pointer.active && !prefersReducedMotion) {
          const pointerDx = naturalX - pointer.x;
          const pointerDy = naturalY - pointer.y;
          const pointerDistance = Math.max(1, Math.hypot(pointerDx, pointerDy));
          const repulseRadius = 300;

          if (pointerDistance < repulseRadius) {
            const normalizedDistance = pointerDistance / repulseRadius;
            const force = Math.max(0, 1 - normalizedDistance * normalizedDistance) ** 3;
            repulseX = (pointerDx / pointerDistance) * force * 10;
            repulseY = (pointerDy / pointerDistance) * force * 10;
          }
        }

        particle.x = naturalX + repulseX;
        particle.y = naturalY + repulseY;
      });

      const safeRadius = logo.outerRadius + 24;
      ctx.lineWidth = 0.82;
      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const first = particles[i];
          const second = particles[j];
          const firstLogoDistance = Math.hypot(first.x - logo.x, first.y - logo.y);
          const secondLogoDistance = Math.hypot(second.x - logo.x, second.y - logo.y);
          if (firstLogoDistance < safeRadius || secondLogoDistance < safeRadius) continue;

          const localDistance = Math.hypot(first.x - second.x, first.y - second.y);
          const lowerRightPair = first.y > height * 0.52 && second.y > height * 0.52 && first.x > width * 0.64 && second.x > width * 0.64;
          const topRightPair = first.y < height * 0.46 && second.y < height * 0.46 && first.x > width * 0.52 && second.x > width * 0.52;
          const connectionRange = topRightPair ? 148 : lowerRightPair ? 158 : 108;
          if (localDistance > connectionRange) continue;
          if (distancePointToSegment(logo.x, logo.y, first, second) < safeRadius) continue;

          const radialFade = (first.fade + second.fade) / 2;
          const regionalBoost = topRightPair ? 1.28 : lowerRightPair ? 1.42 : 0.64;
          const alpha = (1 - localDistance / connectionRange) * 0.33 * radialFade * regionalBoost;
          ctx.beginPath();
          ctx.moveTo(first.x, first.y);
          ctx.lineTo(second.x, second.y);
          ctx.strokeStyle = isDarkRef.current
            ? `rgba(155, 235, 248, ${alpha})`
            : `rgba(42, 111, 128, ${alpha})`;
          ctx.stroke();
        }
      }

      particles.forEach((particle) => {
        if (Math.hypot(particle.x - logo.x, particle.y - logo.y) < safeRadius) return;

        const isTopRightParticle = particle.y < height * 0.46 && particle.x > width * 0.52;
        const isLowerRightParticle = particle.y > height * 0.52 && particle.x > width * 0.64;
        const regionalBoost = isTopRightParticle ? 1.22 : isLowerRightParticle ? 1.38 : 0.76;
        const alpha = clamp(0.36 * particle.fade * regionalBoost, 0.05, 0.62);
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, TAU);
        ctx.fillStyle = isDarkRef.current
          ? `rgba(196, 248, 255, ${alpha})`
          : `rgba(15, 48, 87, ${alpha})`;
        ctx.fill();
      });
    };

    const draw = (time: number) => {
      syncLogoGeometry();
      drawBackground();
      drawStars(time);
      drawParticles(time);

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointer = {
        x: clientX - rect.left,
        y: clientY - rect.top,
        active: true
      };
    };
    const handlePointerMove = (event: PointerEvent) => {
      updatePointer(event.clientX, event.clientY);
    };
    const handleMouseMove = (event: MouseEvent) => {
      updatePointer(event.clientX, event.clientY);
    };
    const handlePointerLeave = () => {
      pointer = { ...pointer, active: false };
    };
    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("mouseleave", handlePointerLeave);
    const observer = new ResizeObserver(resize);
    const logoElement = logoRef.current;
    if (logoElement) {
      observer.observe(logoElement);
    }
    animationFrameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("mouseleave", handlePointerLeave);
      observer.disconnect();
    };
  }, [logoRef]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}
