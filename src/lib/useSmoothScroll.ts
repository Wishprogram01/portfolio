import { useEffect } from 'react';

function hasScrollableParent(target: EventTarget | null): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function useSmoothScroll(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isCoarsePointer) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let lastTime = 0;
    let isAnimating = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      const factor = 1 - Math.exp(-dt * 13);
      currentY += (targetY - currentY) * factor;

      if (Math.abs(targetY - currentY) < 0.5) {
        currentY = targetY;
        window.scrollTo({ top: currentY, behavior: 'instant' });
        isAnimating = false;
        rafId = 0;
        lastTime = 0;
        return;
      }

      window.scrollTo({ top: currentY, behavior: 'instant' });
      rafId = window.requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || hasScrollableParent(e.target)) {
        return;
      }

      e.preventDefault();

      // Normalize delta across line / page / pixel modes
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= window.innerHeight;

      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      targetY = Math.max(0, Math.min(maxScroll(), targetY + delta));

      if (!isAnimating) {
        isAnimating = true;
        lastTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    };

    const syncNativeScroll = () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    const cancelOnNativeInput = () => {
      if (isAnimating) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        isAnimating = false;
        lastTime = 0;
      }
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', syncNativeScroll, { passive: true });
    window.addEventListener('pointerdown', cancelOnNativeInput, { passive: true });
    window.addEventListener('keydown', cancelOnNativeInput, { passive: true });
    window.addEventListener('hashchange', cancelOnNativeInput);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', syncNativeScroll);
      window.removeEventListener('pointerdown', cancelOnNativeInput);
      window.removeEventListener('keydown', cancelOnNativeInput);
      window.removeEventListener('hashchange', cancelOnNativeInput);
    };
  }, [enabled]);
}
