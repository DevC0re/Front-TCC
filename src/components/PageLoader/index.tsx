import { useEffect, useState } from "react";
import s from "./PageLoader.module.scss";

interface PageLoaderProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  slowMessage?: string;
  slowAfterMs?: number;
  timeoutMs?: number;
}

export function PageLoader({
  message,
  onRetry,
  retryLabel = "Tentar novamente",
  slowMessage = "Estamos acordando o servidor, pode levar alguns segundos...",
  slowAfterMs = 400000,
  timeoutMs = 2000000,
}: PageLoaderProps) {
  const [slow, setSlow] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const slowTimer = window.setTimeout(() => setSlow(true), slowAfterMs);
    const timeoutTimer = window.setTimeout(() => setTimedOut(true), timeoutMs);

    return () => {
      window.clearTimeout(slowTimer);
      window.clearTimeout(timeoutTimer);
    };
  }, [attempt, slowAfterMs, timeoutMs]);

  function handleRetry() {
    setSlow(false);
    setTimedOut(false);
    setAttempt((value) => value + 1);
    onRetry?.();
  }

  return (
    <section
      className={s.pageLoader}
      role="status"
      aria-busy={!timedOut}
      aria-live="polite"
      aria-atomic="true"
      aria-label={message}
    >
      <div className={s.logoWrap} aria-hidden="true">
        <img src="/Logo.png" alt="" className={s.logo} />
      </div>
      <span className={s.indicator} aria-hidden="true"><span /><span /><span /></span>
      <p className={s.message}>{message}</p>

      {slow && !timedOut && <p className={s.slowMessage}>{slowMessage}</p>}

      {timedOut && (
        <div className={s.errorBlock} role="status">
          <p className={s.timeoutMessage}>Não foi possível concluir o carregamento. Verifique a conexão e tente novamente.</p>
          <button type="button" className={s.retryButton} onClick={handleRetry}>{retryLabel}</button>
        </div>
      )}
    </section>
  );
}
