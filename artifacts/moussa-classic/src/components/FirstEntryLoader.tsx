import { useEffect, useMemo, useRef, useState, type AnimationEvent } from "react";
import "./FirstEntryLoader.css";

const base = import.meta.env.BASE_URL ?? "/";
const loaderArtwork = [
  { src: `${base}brand/moussa-loader-outline.webp`, priority: "low" },
  { src: `${base}brand/moussa-loader-crest.webp`, priority: "low" },
  { src: `${base}brand/moussa-loader-wordmark.webp`, priority: "low" },
] as const;
const SAFETY_TIMEOUT_MS = 9000;
const PANEL_TRANSITION_MS = 980;
const INTRO_PREPLAY_MS = 180;

function preloadAndDecode(src: string, priority: "high" | "low"): Promise<void> {
  return new Promise(resolve => {
    const image = new Image();
    image.fetchPriority = priority;

    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    image.onerror = settle;
    image.onload = () => {
      if (typeof image.decode === "function") {
        image.decode().then(settle, settle);
      } else {
        settle();
      }
    };
    image.src = src;
  });
}

type FirstEntryLoaderProps = {
  introReady: boolean;
  heroImageUrls: string[];
  siteImagesReady: boolean;
  onIntroStart: () => void;
  onComplete: () => void;
};

export default function FirstEntryLoader({
  introReady,
  heroImageUrls,
  siteImagesReady,
  onIntroStart,
  onComplete,
}: FirstEntryLoaderProps) {
  const heroImagesKey = heroImageUrls.join('|');
  const readinessImages = useMemo(() => [
    ...Array.from(new Set(heroImageUrls)).map(src => ({ src, priority: 'high' as const })),
    ...loaderArtwork,
  ], [heroImageUrls]);
  const [settledCount, setSettledCount] = useState(0);
  const [preloadedHeroImagesKey, setPreloadedHeroImagesKey] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [revealComplete, setRevealComplete] = useState(reducedMotion);
  const [safetyElapsed, setSafetyElapsed] = useState(false);
  const percentRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const progressElementRef = useRef<HTMLDivElement>(null);
  const releasedRef = useRef(false);
  const safetyTimerRef = useRef<number | undefined>(undefined);
  const animationFallbackRef = useRef<number | undefined>(undefined);
  const introStartTimerRef = useRef<number | undefined>(undefined);
  const transitionTimerRef = useRef<number | undefined>(undefined);
  const progressRef = useRef(0);
  const progressStartedAtRef = useRef<number | null>(null);
  const completionProgressStartedAtRef = useRef<number | null>(null);
  const completionProgressFromRef = useRef(0);

  useEffect(() => {
    let active = true;
    setSettledCount(0);
    setPreloadedHeroImagesKey(null);
    progressStartedAtRef.current = performance.now();
    safetyTimerRef.current = window.setTimeout(() => setSafetyElapsed(true), SAFETY_TIMEOUT_MS);
    if (!reducedMotion) {
      // Fallback for browsers that suppress animationend (e.g. backgrounded tabs).
      animationFallbackRef.current = window.setTimeout(() => setRevealComplete(true), 4300);
    }

    Promise.all(readinessImages.map(({ src, priority }) => (
      preloadAndDecode(src, priority).finally(() => {
        if (active) setSettledCount(count => Math.min(count + 1, readinessImages.length));
      })
    ))).then(() => {
      if (active) setPreloadedHeroImagesKey(heroImagesKey);
    });

    return () => {
      active = false;
      if (safetyTimerRef.current !== undefined) window.clearTimeout(safetyTimerRef.current);
      if (animationFallbackRef.current !== undefined) window.clearTimeout(animationFallbackRef.current);
      if (introStartTimerRef.current !== undefined) window.clearTimeout(introStartTimerRef.current);
      if (transitionTimerRef.current !== undefined) window.clearTimeout(transitionTimerRef.current);
    };
  }, [reducedMotion, readinessImages, heroImagesKey]);

  useEffect(() => {
    const allImagesSettled = siteImagesReady
      && preloadedHeroImagesKey === heroImagesKey
      && settledCount === readinessImages.length;
    const requirementsReady = allImagesSettled && revealComplete && introReady;
    const mayFinish = requirementsReady || safetyElapsed;
    let frame = 0;

    if (mayFinish && completionProgressStartedAtRef.current === null) {
      completionProgressStartedAtRef.current = performance.now();
      completionProgressFromRef.current = progressRef.current;
    }

    const tick = (now: number) => {
      let nextProgress: number;
      if (mayFinish) {
        if (reducedMotion) {
          nextProgress = 100;
        } else {
          const elapsed = Math.max(0, now - (completionProgressStartedAtRef.current ?? now));
          const amount = Math.min(1, elapsed / 420);
          const eased = 1 - Math.pow(1 - amount, 3);
          nextProgress = completionProgressFromRef.current +
            (100 - completionProgressFromRef.current) * eased;
        }
      } else if (reducedMotion) {
        nextProgress = Math.min(94, (allImagesSettled ? 48 : settledCount * 10) + (introReady ? 35 : 0));
      } else {
        const elapsed = Math.max(0, now - (progressStartedAtRef.current ?? now));
        const amount = Math.min(1, elapsed / 4600);
        nextProgress = 94 * (1 - Math.pow(1 - amount, 3));
      }

      progressRef.current = nextProgress;
      const roundedProgress = Math.round(nextProgress);
      if (percentRef.current && percentRef.current.textContent !== String(roundedProgress)) {
        percentRef.current.textContent = String(roundedProgress);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${nextProgress / 100})`;
      }
      progressElementRef.current?.setAttribute("aria-valuenow", String(roundedProgress));

      const waitingAtCap = !mayFinish && !reducedMotion && nextProgress >= 94;
      if (nextProgress < 99.95 && !waitingAtCap && !reducedMotion) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [settledCount, revealComplete, introReady, safetyElapsed, reducedMotion, siteImagesReady, preloadedHeroImagesKey, heroImagesKey, readinessImages.length]);

  useEffect(() => {
    const allImagesSettled = siteImagesReady
      && preloadedHeroImagesKey === heroImagesKey
      && settledCount === readinessImages.length;
    if (releasedRef.current || (!safetyElapsed && !(allImagesSettled && revealComplete && introReady))) return;

    releasedRef.current = true;
    if (safetyTimerRef.current !== undefined) window.clearTimeout(safetyTimerRef.current);
    setOpening(true);
    const transitionDuration = reducedMotion ? 0 : PANEL_TRANSITION_MS;
    const introStartDelay = Math.max(0, transitionDuration - INTRO_PREPLAY_MS);
    if (introStartDelay === 0) {
      onIntroStart();
    } else {
      introStartTimerRef.current = window.setTimeout(onIntroStart, introStartDelay);
    }
    transitionTimerRef.current = window.setTimeout(
      onComplete,
      transitionDuration,
    );
  }, [settledCount, revealComplete, safetyElapsed, introReady, reducedMotion, siteImagesReady, preloadedHeroImagesKey, heroImagesKey, readinessImages.length, onIntroStart, onComplete]);

  const finishReveal = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.animationName === "mc-rule-reveal") setRevealComplete(true);
  };

  return (
    <div className={`mc-loader${opening ? " is-opening" : ""}`} aria-label="Moussa Classic loading">
      <div className="mc-loader__panel mc-loader__panel--left" />
      <div className="mc-loader__panel mc-loader__panel--right" />

      <svg className="mc-loader__frame" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="100%" height="100%" pathLength="1" />
      </svg>

      <div className="mc-loader__identity" role="img" aria-label="Moussa Classic">
        <div className="mc-loader__mark">
          <img
            className="mc-loader__outline"
            src={`${base}brand/moussa-loader-outline.webp`}
            fetchPriority="low"
            alt=""
          />
          <img
            className="mc-loader__crest"
            src={`${base}brand/moussa-loader-crest.webp`}
            fetchPriority="low"
            alt=""
          />
          <img
            className="mc-loader__gold"
            src={`${base}brand/moussa-loader-wordmark.webp`}
            fetchPriority="low"
            alt=""
          />
        </div>
        <div className="mc-loader__rule" onAnimationEnd={finishReveal} />
        <p className="mc-loader__tagline">Timeless Style. Forever.</p>
      </div>

      <div className="mc-loader__hud">
        <div className="mc-loader__topline">
          <span>Timeless Elegance</span>
          <span>Old Money</span>
        </div>
        <div className="mc-loader__bottomline">
          <span className="mc-loader__percent"><span ref={percentRef}>0</span><sup>%</sup></span>
          <span className="mc-loader__loading">{opening ? "Welcome" : "Loading"}</span>
        </div>
        <div
          ref={progressElementRef}
          className="mc-loader__progress"
          role="progressbar"
          aria-label="Campaign, logo, and intro video"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <span ref={progressBarRef} style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
      <p className="mc-loader__sr-status" role="status" aria-live="polite">
        {opening ? "Moussa Classic is ready." : "Preparing campaign, logo, and intro video."}
      </p>
    </div>
  );
}
