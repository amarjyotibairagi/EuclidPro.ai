"use client";

import Image from "next/image";
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

type MotionState = {
  x: number;
  y: number;
  rotateX: number;
  rotateY: number;
  scale: number;
  energy: number;
};

const REST_STATE: MotionState = {
  x: 0,
  y: 0,
  rotateX: 0,
  rotateY: 0,
  scale: 1,
  energy: 0
};

function lerp(current: number, target: number, amount: number) {
  return current + (target - current) * amount;
}

const MagneticLogo = forwardRef<HTMLDivElement>(function MagneticLogo(_, forwardedRef) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<MotionState>({ ...REST_STATE });
  const currentRef = useRef<MotionState>({ ...REST_STATE });
  const hoverRef = useRef(false);
  const [isLive, setIsLive] = useState(false);

  useImperativeHandle(forwardedRef, () => anchorRef.current as HTMLDivElement, []);

  useEffect(() => {
    let animationFrame = 0;

    const applyState = (state: MotionState) => {
      const logo = logoRef.current;
      if (!logo) return;

      logo.style.setProperty("--logo-mx", `${state.x.toFixed(2)}px`);
      logo.style.setProperty("--logo-my", `${state.y.toFixed(2)}px`);
      logo.style.setProperty("--logo-rx", `${state.rotateX.toFixed(2)}deg`);
      logo.style.setProperty("--logo-ry", `${state.rotateY.toFixed(2)}deg`);
      logo.style.setProperty("--logo-scale", state.scale.toFixed(4));
      logo.style.setProperty("--logo-energy", state.energy.toFixed(3));
    };

    const animate = () => {
      const current = currentRef.current;
      const target = targetRef.current;
      current.x = lerp(current.x, target.x, 0.14);
      current.y = lerp(current.y, target.y, 0.14);
      current.rotateX = lerp(current.rotateX, target.rotateX, 0.13);
      current.rotateY = lerp(current.rotateY, target.rotateY, 0.13);
      current.scale = lerp(current.scale, target.scale, 0.13);
      current.energy = lerp(current.energy, target.energy, 0.16);
      applyState(current);

      animationFrame = requestAnimationFrame(animate);
    };

    const resetTarget = () => {
      targetRef.current = hoverRef.current ? { ...REST_STATE, scale: 1.014, energy: 0.82 } : { ...REST_STATE };
    };

    const handlePointerMove = (event: PointerEvent) => {
      const anchor = anchorRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = event.clientX - centerX;
      const deltaY = event.clientY - centerY;
      const distance = Math.hypot(deltaX, deltaY);
      const influenceRadius = Math.max(rect.width * 1.75, 380);
      const strength = clamp(1 - distance / influenceRadius, 0, 1);

      if (strength <= 0 && !hoverRef.current) {
        resetTarget();
        return;
      }

      targetRef.current = {
        x: clamp(deltaX * 0.06 * strength, -18, 18),
        y: clamp(deltaY * 0.06 * strength, -18, 18),
        rotateX: clamp(deltaY * -0.026 * strength, -6, 6),
        rotateY: clamp(deltaX * 0.026 * strength, -6, 6),
        scale: 1 + strength * 0.02 + (hoverRef.current ? 0.008 : 0),
        energy: clamp(strength * 0.7 + (hoverRef.current ? 0.34 : 0), 0, 0.92)
      };
    };

    animationFrame = requestAnimationFrame(animate);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", resetTarget);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", resetTarget);
    };
  }, []);

  const handlePointerEnter = () => {
    hoverRef.current = true;
    targetRef.current = { ...targetRef.current, scale: Math.max(targetRef.current.scale, 1.014), energy: 0.9 };
    setIsLive(true);
  };

  const handlePointerLeave = () => {
    hoverRef.current = false;
    targetRef.current = { ...REST_STATE };
    setIsLive(false);
  };

  return (
    <div
      ref={anchorRef}
      className="euclid-logo-mark"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={logoRef} className={`euclid-logo-magnetic ${isLive ? "is-logo-live" : ""}`}>
        <Image
          src="/branding/euclid-logo.svg"
          alt="EuclidPro.ai geometric logo"
          fill
          priority
          className="euclid-logo-image absolute z-10 object-contain w-full h-full"
        />
      </div>
    </div>
  );
});

export default MagneticLogo;
