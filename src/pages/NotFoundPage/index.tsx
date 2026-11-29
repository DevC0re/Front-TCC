import s from "./NotFoundPage.module.scss";
import { Home, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isTokenValid } from "../../style/utils/utils";
import logo from "../../assets/Logo.png";

export function NotFoundPage() {
  const navigate = useNavigate();

  function handleGoHome() {
    const token = localStorage.getItem("token");

    if (token && isTokenValid(token)) {
      navigate("/home", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  }

  return (
    <main className={s.body}>
      <header className={s.logo}>
        <img src={logo} alt="MedUp" />
        <span>MedUp</span>
      </header>

      <section className={s.content}>
        <div className={s.errorCode}>
          <span>404</span>

          <svg
            viewBox="0 0 320 150"
            className={s.heartbeat}
            aria-hidden="true"
          >
            <path
              d="M5 80H75L95 52L114 105L139 20L167 126L190 68L207 80H315"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1>Página não encontrada</h1>

        <p>
          A página que você está procurando
          não existe ou foi movida.
        </p>

        <div className={s.actions}>
          <button
            type="button"
            className={s.homeButton}
            onClick={handleGoHome}
          >
            <Home size={20} />
            Voltar ao início
          </button>

          <button
            type="button"
            className={s.backButton}
            onClick={() => {
              if (window.history.state?.idx > 0) {
                navigate(-1);
              } else {
                handleGoHome();
              }
            }}
          >
            <ArrowLeft size={18} />
            Voltar à página anterior
          </button>
        </div>
      </section>

      <footer className={s.footer}>
        MedUp — Cuidando do seu acesso à saúde.
      </footer>
    </main>
  );
}