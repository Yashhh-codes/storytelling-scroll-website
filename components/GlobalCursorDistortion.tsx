'use client';

import { useEffect } from 'react';

const RADIUS = 150;
const MAX_PUSH = 12;
const LERP_SPEED = 0.1;

export default function GlobalCursorDistortion() {
  useEffect(() => {
    // Disable on touch devices
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let smoothedMouseX = mouseX;
    let smoothedMouseY = mouseY;
    
    // Track scroll to optionally dampen effect
    let isScrolling = false;
    let scrollTimeout: NodeJS.Timeout;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const onScroll = () => {
      isScrolling = true;
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
      }, 100);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const charStates = new WeakMap<Element, { x: number; y: number }>();
    let animationFrameId: number;

    const render = () => {
      // 1. Lerp smoothed mouse
      smoothedMouseX += (mouseX - smoothedMouseX) * LERP_SPEED;
      smoothedMouseY += (mouseY - smoothedMouseY) * LERP_SPEED;

      const chars = document.querySelectorAll('.magnetic-char');
      const updates: { el: HTMLElement; x: number; y: number }[] = [];

      // Pass 1: Read-only (calculate distances and target positions to prevent layout thrashing)
      chars.forEach((char) => {
        const el = char as HTMLElement;
        const rect = el.getBoundingClientRect();
        
        // Use the center of the character
        const charCenterX = rect.left + rect.width / 2;
        const charCenterY = rect.top + rect.height / 2;

        const dx = charCenterX - smoothedMouseX;
        const dy = charCenterY - smoothedMouseY;
        const distance = Math.hypot(dx, dy);

        let targetX = 0;
        let targetY = 0;

        // Dampen the effect massively if scrolling to keep performance maxed
        if (distance < RADIUS && !isScrolling) {
          const force = (RADIUS - distance) / RADIUS; // 0 to 1
          // Calculate push direction (away from cursor)
          const pushRatioX = dx / distance;
          const pushRatioY = dy / distance;
          
          targetX = pushRatioX * force * MAX_PUSH;
          targetY = pushRatioY * force * MAX_PUSH;
        }

        // Get or init state
        let state = charStates.get(el);
        if (!state) {
          state = { x: 0, y: 0 };
          charStates.set(el, state);
        }

        // Lerp character to target
        state.x += (targetX - state.x) * LERP_SPEED;
        state.y += (targetY - state.y) * LERP_SPEED;

        // Only schedule an update if the character is actively displaced or settling
        if (Math.abs(state.x) > 0.01 || Math.abs(state.y) > 0.01 || targetX !== 0 || targetY !== 0) {
          updates.push({ el, x: state.x, y: state.y });
        }
      });

      // Pass 2: Write-only (apply CSS transforms)
      updates.forEach(({ el, x, y }) => {
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return null;
}
