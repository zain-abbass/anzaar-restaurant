import { useEffect, useRef, useState } from 'react';

/**
 * Subtle luxury champagne-gold radial glow that smoothly trails the mouse
 * pointer on desktop devices with fine pointer input.
 * Disabled on touch/mobile screens and when prefers-reduced-motion is active.
 */
export function GoldenCursorGlow() {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function evaluateEligibility() {
      const eligible =
        pointerQuery.matches &&
        !motionQuery.matches &&
        window.innerWidth >= 1024;
      setEnabled(eligible);
    }

    evaluateEligibility();
    pointerQuery.addEventListener('change', evaluateEligibility);
    motionQuery.addEventListener('change', evaluateEligibility);
    window.addEventListener('resize', evaluateEligibility, { passive: true });

    return () => {
      pointerQuery.removeEventListener('change', evaluateEligibility);
      motionQuery.removeEventListener('change', evaluateEligibility);
      window.removeEventListener('resize', evaluateEligibility);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const el = glowRef.current;
    if (!el) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;
    let rafId = 0;

    function updatePosition() {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.14;
      currentY += dy * 0.14;

      if (el) {
        el.style.transform = `translate3d(${currentX - 56}px, ${currentY - 56}px, 0)`;
      }

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = window.requestAnimationFrame(updatePosition);
      } else {
        rafId = 0;
      }
    }

    function scheduleLoop() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updatePosition);
      }
    }

    function handleMouseMove(event: MouseEvent) {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible && el) {
        currentX = targetX;
        currentY = targetY;
        el.style.opacity = '1';
        visible = true;
      }

      scheduleLoop();
    }

    function handleMouseLeave() {
      if (el) {
        el.style.opacity = '0';
      }
      visible = false;
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-30 h-[112px] w-[112px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
      style={{
        background:
          'radial-gradient(circle, rgba(212, 175, 55, 0.09) 0%, rgba(212, 175, 55, 0.03) 45%, rgba(212, 175, 55, 0) 72%)',
      }}
    />
  );
}
