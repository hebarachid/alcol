import { useState, useEffect, useRef } from 'react';
import { useSessionStore } from '../store/sessionStore';

export function useSessionTimer() {
  const [elapsed, setElapsed] = useState(0);
  const startTime = useSessionStore((s) => s.startTime);
  const activeSession = useSessionStore((s) => s.activeSession);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!activeSession || !startTime) {
      setElapsed(0);
      return;
    }

    const tick = () => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [activeSession, startTime]);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  const formatted = hours > 0
    ? `${hours}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`
    : `${minutes}m ${seconds.toString().padStart(2, '0')}s`;

  return { elapsed, hours, minutes, seconds, formatted };
}
