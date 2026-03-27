"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

const START_SECONDS = 60;

function clampInt(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function useCountdown() {
  const [secondsLeft, setSecondsLeft] = useState<number>(START_SECONDS);
  const [running, setRunning] = useState(false);
  const [exploding, setExploding] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const explosionTimerRef = useRef<number | null>(null);

  const stopInterval = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const stopExplosionTimer = () => {
    if (explosionTimerRef.current !== null) {
      window.clearTimeout(explosionTimerRef.current);
      explosionTimerRef.current = null;
    }
  };

  const start = () => {
    if (running || exploding) return;
    setSecondsLeft(START_SECONDS);
    setRunning(true);
  };

  const reset = () => {
    stopInterval();
    stopExplosionTimer();
    setRunning(false);
    setExploding(false);
    setSecondsLeft(START_SECONDS);
  };

  useEffect(() => {
    if (!running) return;

    const startedAt = Date.now();
    intervalRef.current = window.setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      const next = clampInt(START_SECONDS - elapsedSeconds, 0, START_SECONDS);
      setSecondsLeft(next);

      if (next <= 0) {
        stopInterval();
        setRunning(false);
        setExploding(true);
        explosionTimerRef.current = window.setTimeout(() => {
          setExploding(false);
        }, 1200);
      }
    }, 200);

    return () => stopInterval();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => {
    return () => {
      stopInterval();
      stopExplosionTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { secondsLeft, running, exploding, start, reset };
}

function PixelExplosion({ seed }: { seed: number }) {
  const style = useMemo<CSSProperties>(() => ({ ["--seed" as never]: seed } as CSSProperties), [seed]);
  return (
    <div className="explosionWrap" aria-hidden="true">
      <div className="explosion" style={style} />
      <div className="explosion explosion--layer2" style={style} />
    </div>
  );
}

export default function Home() {
  const { secondsLeft, running, exploding, start, reset } = useCountdown();
  const [seed, setSeed] = useState(1);

  const ctaText = exploding
    ? "BOOM!"
    : running
      ? "Counting…"
      : "Start Countdown";

  return (
    <main className="scene">
      <div className="frame">
        <header className="titleBar">
          <div className="badge">PIXEL MODE</div>
          <div className="title">COUNTDOWN ZUBAIR</div>
        </header>

        <section className="panel" aria-live="polite">
          <div className="timerRow">
            <div className="label">Seconds Left</div>
            <div className="timer" data-pulse={running ? "on" : "off"}>
              {secondsLeft.toString().padStart(2, "0")}
            </div>
          </div>

          <div className="buttonRow">
            <button
              className="pixelButton"
              onClick={() => {
                setSeed((s: number) => s + 1);
                start();
              }}
              disabled={running || exploding}
            >
              {ctaText}
            </button>

            <button className="pixelButton pixelButton--ghost" onClick={reset}>
              Reset
            </button>
          </div>

          <div className="stage" data-state={exploding ? "exploding" : "idle"}>
            <div className="pixelDude" aria-hidden="true">
              <div className="pixelDude__face" />
            </div>
            {exploding ? <PixelExplosion seed={seed} /> : null}
          </div>
        </section>

        <footer className="hint">
          Click <span className="kbd">Start Countdown</span> to begin at{" "}
          <span className="kbd">60</span>. At <span className="kbd">00</span>,
          you get a pixel explosion.
        </footer>
      </div>
    </main>
  );
}

