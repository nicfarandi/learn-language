import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A countdown clock that can be paused, for timed exam papers. Counts from the wall clock, so it stays right
 * when the phone sleeps or the app is in the background. Starts stopped: call `start(seconds)`.
 * `onExpire` runs once when the time runs out.
 */
export function useCountdown(onExpire: () => void) {
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const endsAt = useRef(0);
  const leftRef = useRef(0);
  const runningRef = useRef(false);
  const expire = useRef(onExpire);
  useEffect(() => { expire.current = onExpire; }, [onExpire]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const rem = (endsAt.current - Date.now()) / 1000;
      if (rem <= 0) {
        leftRef.current = 0;
        runningRef.current = false;
        setLeft(0);
        setRunning(false);
        expire.current();
      } else {
        leftRef.current = rem;
        setLeft(rem);
      }
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running]);

  /** Starts a new countdown of `seconds`. */
  const start = useCallback((seconds: number) => {
    endsAt.current = Date.now() + seconds * 1000;
    leftRef.current = seconds;
    runningRef.current = true;
    setLeft(seconds);
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (!runningRef.current) return;
    leftRef.current = Math.max(0, (endsAt.current - Date.now()) / 1000);
    runningRef.current = false;
    setLeft(leftRef.current);
    setRunning(false);
  }, []);

  const resume = useCallback(() => {
    if (runningRef.current || leftRef.current <= 0) return;
    endsAt.current = Date.now() + leftRef.current * 1000;
    runningRef.current = true;
    setRunning(true);
  }, []);

  /** Stops the clock for good (the paper was handed in). */
  const stop = useCallback(() => {
    runningRef.current = false;
    setRunning(false);
  }, []);

  return { left, running, start, pause, resume, stop };
}
