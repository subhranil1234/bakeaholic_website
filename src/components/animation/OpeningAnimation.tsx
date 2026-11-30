import { useCallback, useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import { Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useBakeryStore } from '../../stores/useBakeryStore';

const SESSION_KEY = 'bakeaholic_celebration_intro_seen_v2';

/**
 * Branded opening animation modelled on the Addaholic digital menu's
 * tactile stamp + editorial frame + upward curtain reveal pattern,
 * adapted to Bakeaholic's magenta & cream visual identity using Anime.js.
 */
export function OpeningAnimation() {
  const reducedMotion = usePrefersReducedMotion();
  const logoUrl = useBakeryStore((s) => s.settings.logoUrl);

  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const curtainRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const phraseRef = useRef<HTMLParagraphElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in restricted environments
    }
    setVisible(false);
  }, []);

  const shouldShow = visible && !reducedMotion;

  useEffect(() => {
    if (!shouldShow) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    const tl = anime.timeline({
      easing: 'easeOutCubic',
    });

    // 1. Logo stamp impression (inspired by Addaholic stamp sequence)
    if (logoWrapRef.current) {
      tl.add({
        targets: logoWrapRef.current,
        scale: [1.38, 0.95, 1],
        rotate: [-8, 2, 0],
        opacity: [0, 1],
        duration: 680,
      });
    }

    // 2. Concentric magenta stamp rings
    if (ring1Ref.current) {
      tl.add(
        {
          targets: ring1Ref.current,
          scale: [0.75, 1.38],
          opacity: [0.7, 0],
          duration: 750,
        },
        240
      );
    }
    if (ring2Ref.current) {
      tl.add(
        {
          targets: ring2Ref.current,
          scale: [0.8, 1.52],
          opacity: [0.5, 0],
          duration: 900,
        },
        420
      );
    }

    // 3. Editorial top frame & bottom divider
    if (frameRef.current) {
      tl.add(
        {
          targets: frameRef.current,
          scaleX: [0, 1],
          opacity: [0, 1],
          duration: 460,
        },
        460
      );
    }

    if (phraseRef.current) {
      tl.add(
        {
          targets: phraseRef.current,
          translateY: [12, 0],
          opacity: [0, 1],
          duration: 480,
        },
        620
      );
    }

    if (ruleRef.current) {
      tl.add(
        {
          targets: ruleRef.current,
          scaleX: [0, 1],
          opacity: [0, 1],
          duration: 420,
        },
        760
      );
    }

    if (subRef.current) {
      tl.add(
        {
          targets: subRef.current,
          translateY: [8, 0],
          opacity: [0, 1],
          duration: 420,
        },
        920
      );
    }

    // 4. Secondary magenta curtain edge & upward curtain sweep
    if (edgeRef.current) {
      tl.add(
        {
          targets: edgeRef.current,
          scaleY: [0, 1],
          duration: 240,
          easing: 'easeOutQuad',
        },
        2100
      );
    }

    if (curtainRef.current) {
      tl.add(
        {
          targets: curtainRef.current,
          translateY: ['0%', '-100%'],
          duration: 450,
          easing: 'easeInOutCubic',
          complete: () => dismiss(),
        },
        2220
      );
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      anime.remove([
        curtainRef.current,
        edgeRef.current,
        frameRef.current,
        ring1Ref.current,
        ring2Ref.current,
        logoWrapRef.current,
        phraseRef.current,
        ruleRef.current,
        subRef.current,
      ]);
    };
  }, [shouldShow, dismiss]);

  if (!shouldShow) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Bakeaholic brand welcome"
      className="fixed inset-0 z-50 overflow-hidden select-none"
    >
      {/* Pinned Skip control outside the sliding curtain */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute top-4 right-4 z-20 min-h-[40px] rounded-full border border-[#CC117B]/40 bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#8C1556] shadow-sm transition hover:bg-[#CC117B] hover:text-white"
      >
        Skip
      </button>

      {/* Cream & Blush Editorial Curtain */}
      <div
        ref={curtainRef}
        className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#FFF7F9] via-[#FFF7F9] to-[#F8DCE9] px-6 text-[#33201E]"
      >
        {/* Deep Magenta secondary curtain edge */}
        <div
          ref={edgeRef}
          style={{ transformOrigin: 'bottom', transform: 'scaleY(0)' }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-[#CC117B]"
          aria-hidden="true"
        />

        {/* Editorial hairline frame */}
        <div
          ref={frameRef}
          style={{ opacity: 0 }}
          className="mb-5 flex w-56 items-center justify-center gap-2.5 sm:w-64"
          aria-hidden="true"
        >
          <span className="h-[1.5px] flex-1 bg-[#CC117B]/60" />
          <Sparkles className="h-4 w-4 text-[#CC117B]" />
          <span className="h-[1.5px] flex-1 bg-[#CC117B]/60" />
        </div>

        {/* Tactile logo stamp */}
        <div className="relative flex items-center justify-center">
          <div
            ref={ring1Ref}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute h-40 w-40 rounded-full border-2 border-[#CC117B]/50 sm:h-48 sm:w-48"
            aria-hidden="true"
          />
          <div
            ref={ring2Ref}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute h-40 w-40 rounded-full border border-[#8C1556]/35 sm:h-48 sm:w-48"
            aria-hidden="true"
          />

          <div
            ref={logoWrapRef}
            style={{ opacity: 0 }}
            className="relative rounded-full bg-white p-2 shadow-lg ring-2 ring-[#F8DCE9]"
          >
            <img
              src={logoUrl || '/assets/bakeaholic-logo.jpg'}
              alt="Bakeaholic Bakery"
              className="h-32 w-32 rounded-full object-cover sm:h-40 sm:w-40"
            />
          </div>
        </div>

        {/* Handwritten Caveat tagline */}
        <p
          ref={phraseRef}
          style={{ opacity: 0 }}
          className="mt-5 text-center font-hand text-3xl font-bold text-[#CC117B] sm:text-4xl"
        >
          The Art of Celebration.
        </p>

        {/* Decorative magenta rule */}
        <div
          ref={ruleRef}
          style={{ opacity: 0 }}
          className="mt-3 h-[1.5px] w-36 bg-[#8C1556]/45"
          aria-hidden="true"
        />

        {/* Subtitle */}
        <p
          ref={subRef}
          style={{ opacity: 0 }}
          className="mt-3 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-[#8C1556]"
        >
          Bakeaholic Bakery × Addaholic Café
        </p>
      </div>
    </div>
  );
}
