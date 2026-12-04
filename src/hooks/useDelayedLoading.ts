import { useEffect, useRef, useState } from "react";

/**
 * Anti-flicker: não mostra antes de `delayMs`; se mostrou, mantém por `minVisibleMs`.
 * Todos os updates de estado ocorrem em callbacks de timer, não no corpo do effect.
 */
export function useDelayedLoading(isLoading: boolean, delayMs = 200, minVisibleMs = 400): boolean {
  const [show, setShow] = useState(false);
  const shownAt = useRef<number | null>(null);
  const startTimer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);

  useEffect(() => {
    const clearStart = () => {
      if (startTimer.current !== null) {
        window.clearTimeout(startTimer.current);
        startTimer.current = null;
      }
    };
    const clearHide = () => {
      if (hideTimer.current !== null) {
        window.clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    };

    clearHide();

    if (isLoading) {
      if (!show && shownAt.current === null) {
        startTimer.current = window.setTimeout(() => {
          shownAt.current = Date.now();
          setShow(true);
          startTimer.current = null;
        }, delayMs);
      }

      return () => { clearStart(); clearHide(); };
    }

    clearStart();

    if (!show) {
      shownAt.current = null;
      return () => { clearStart(); clearHide(); };
    }

    const elapsed = shownAt.current === null ? minVisibleMs : Date.now() - shownAt.current;
    const remaining = Math.max(0, minVisibleMs - elapsed);

    hideTimer.current = window.setTimeout(() => {
      shownAt.current = null;
      setShow(false);
      hideTimer.current = null;
    }, remaining);

    return () => { clearStart(); clearHide(); };
  }, [isLoading, show, delayMs, minVisibleMs]);

  return show;
}
