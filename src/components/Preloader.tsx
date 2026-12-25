import {useEffect, useState} from 'react';
import {ASSETS} from '../data/thornfield';

const COLS = 4;
const ROWS = 3;
const DOTS = Array.from({length: COLS * ROWS}, (_, index) => {
  const row = Math.floor(index / COLS);
  const col = index % COLS;
  return {index, row, col};
});

const FONT_FAMILIES = [
  '400 16px "DM Sans"',
  '500 16px "DM Sans"',
  '600 16px "DM Sans"',
  '400 16px "Plus Jakarta Sans"',
  '500 16px "Plus Jakarta Sans"',
  '600 16px "Plus Jakarta Sans"',
  '700 48px "Plus Jakarta Sans"',
];

const MIN_HOLD_AFTER_LOAD_MS = 6000;
const ASSET_TIMEOUT_MS = 12000;
const JAR_READY_TIMEOUT_MS = 10000;

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };

    const timer = window.setTimeout(finish, ASSET_TIMEOUT_MS);

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = src;

    if (img.complete) {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
    }
  });
}

function waitForFonts(): Promise<void> {
  if (!('fonts' in document)) return Promise.resolve();
  const explicitLoads = FONT_FAMILIES.map((font) =>
    document.fonts.load(font).catch(() => []),
  );
  return Promise.all([...explicitLoads, document.fonts.ready.catch(() => {})]).then(
    () => undefined,
  );
}

function waitForJar3D(): Promise<void> {
  if ((window as Window & {__igowJarReady?: boolean}).__igowJarReady) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener('igow:jar3d-ready', finish);
      resolve();
    };
    const timer = window.setTimeout(finish, JAR_READY_TIMEOUT_MS);
    window.addEventListener('igow:jar3d-ready', finish, {once: true});
  });
}

function waitTwoFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

/**
 * Minimal 12-dot (4x3) wave preloader matching the iGow alabaster &
 * botanical moss palette. Preloads & decodes every image, webfont, and the
 * 3D WebGL jar scene in the background, holding for at least 6 seconds after
 * page load before smoothly fading out once everything is ready.
 */
export function Preloader() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible');

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    let unmountTimer = 0;

    const runPreload = async () => {
      // Kick off every background fetch & decode immediately in parallel
      const assetUrls = Array.from(new Set(Object.values(ASSETS)));
      const assetsReady = Promise.all(assetUrls.map((url) => preloadImage(url)));
      const fontsReady = waitForFonts();
      const jarReady = waitForJar3D();

      const loadDone =
        document.readyState === 'complete'
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              window.addEventListener('load', () => resolve(), {once: true});
            });

      // Wait for initial page load, then guarantee at least 6 seconds post-load
      await loadDone;
      const minHold = new Promise<void>((resolve) => {
        window.setTimeout(resolve, MIN_HOLD_AFTER_LOAD_MS);
      });

      // Wait until ALL images, fonts, 3D scene, AND layout frames are settled
      const everythingReady = Promise.all([assetsReady, fontsReady, jarReady]).then(
        () => waitTwoFrames(),
      );

      // Absolute safety ceiling so unreachable networks never trap visitors
      const safetyCap = new Promise<void>((resolve) => {
        window.setTimeout(resolve, 15000);
      });

      await Promise.all([minHold, Promise.race([everythingReady, safetyCap])]);
      if (cancelled) return;

      document.body.style.overflow = prevOverflow;
      setPhase('exiting');
      unmountTimer = window.setTimeout(() => {
        if (!cancelled) setPhase('done');
      }, 560);
    };

    void runPreload();

    return () => {
      cancelled = true;
      window.clearTimeout(unmountTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading iGow"
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-[#eeefe9] transition-all duration-550 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        phase === 'exiting'
          ? 'pointer-events-none scale-[1.02] opacity-0'
          : 'opacity-100'
      }`}
    >
      {/* 4x3 (12 dots) Wave Grid */}
      <div
        aria-hidden="true"
        className="grid grid-cols-4 gap-4 sm:gap-5"
      >
        {DOTS.map(({index, row, col}) => (
          <span
            key={index}
            style={{
              animationDelay: `${(row + col) * 120}ms`,
            }}
            className="animate-dot-wave block h-2.5 w-2.5 rounded-full bg-[#141512]/30 will-change-transform sm:h-3 sm:w-3"
          />
        ))}
      </div>
    </div>
  );
}
