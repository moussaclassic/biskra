import { useEffect, useRef, useState } from "react";

const base = import.meta.env.BASE_URL ?? "/";
const videoSrc = `${base}brand/moussa-intro.mp4?v=2`;
const posterSrc = `${base}brand/moussa-intro-poster.webp?v=2`;

type BrandIntroProps = {
  active: boolean;
  interactive: boolean;
  onReady: () => void;
  onError: () => void;
  onComplete: () => void;
};

export default function BrandIntro({ active, interactive, onReady, onError, onComplete }: BrandIntroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finishedRef = useRef(false);
  const readyRef = useRef(false);
  const [muted, setMuted] = useState(true);
  const [needsPlay, setNeedsPlay] = useState(false);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    if (!active) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const playback = video.play();
    if (playback) {
      playback.then(() => setNeedsPlay(false)).catch(() => setNeedsPlay(true));
    }

    return () => video.pause();
  }, [active]);

  useEffect(() => {
    if (interactive) skipRef.current?.focus({ preventScroll: true });
  }, [interactive]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) finish();
    const skipForMotion = (event: MediaQueryListEvent) => {
      if (event.matches) finish();
    };
    query.addEventListener("change", skipForMotion);
    return () => query.removeEventListener("change", skipForMotion);
  }, []);

  useEffect(() => {
    if (!interactive) return;
    const handleKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish();
        return;
      }
      if (event.key !== "Tab") return;
      const controls = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeys);
    return () => document.removeEventListener("keydown", handleKeys);
  }, [interactive]);

  const handleReady = () => {
    if (readyRef.current) return;
    readyRef.current = true;
    onReady();
  };

  const handleError = () => {
    onError();
  };

  const playFromGesture = () => {
    const video = videoRef.current;
    if (!video) return;
    video.play()
      .then(() => setNeedsPlay(false))
      .catch(() => setNeedsPlay(true));
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  };

  return (
    <section
      ref={dialogRef}
      className="mc-intro"
      role="dialog"
      aria-modal={interactive || undefined}
      aria-hidden={!interactive || undefined}
      inert={!interactive}
      aria-label="Moussa Classic brand film"
    >
      <div className="mc-intro__frame">
        <video
          ref={videoRef}
          className="mc-intro__video"
          src={videoSrc}
          poster={posterSrc}
          muted
          playsInline
          preload="auto"
          aria-label="Moussa Classic fashion film"
          onCanPlay={handleReady}
          onEnded={finish}
          onError={handleError}
          onPlay={() => setNeedsPlay(false)}
        />
      </div>

      <div className="mc-intro__topline" aria-hidden="true">
        <span>MOUSSA CLASSIC</span>
        <span>BISKRA · ALGERIA</span>
      </div>

      <div className="mc-intro__controls">
        <p className="mc-intro__caption">A study in timeless style</p>
        {needsPlay && (
          <button className="mc-intro__play" type="button" onClick={playFromGesture}>
            Play intro
          </button>
        )}
        <div className="mc-intro__actions">
          <button
            className="mc-intro__sound"
            type="button"
            onClick={toggleSound}
            aria-label={muted ? "Turn intro sound on" : "Turn intro sound off"}
            aria-pressed={!muted}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {muted ? (
                <>
                  <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
                  <path d="m17 9 5 6m0-6-5 6" />
                </>
              ) : (
                <>
                  <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
                  <path d="M16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12" />
                </>
              )}
            </svg>
            <span>{muted ? "Sound off" : "Sound on"}</span>
          </button>
          <button ref={skipRef} className="mc-intro__skip" type="button" onClick={finish}>
            Skip intro <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
