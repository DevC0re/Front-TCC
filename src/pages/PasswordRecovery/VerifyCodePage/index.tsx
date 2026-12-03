import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import s from "./VerifyCodePage.module.scss";
import { Input } from "../../../components/Input";
import { Button } from "../../../components/Button";
import { confirmEmail, resendConfirmationCode } from "../../../service/authService";

export function VerifyCodePage() {
  const navigate = useNavigate();
  const email = sessionStorage.getItem("verificationEmail");
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleVerify(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError("");
    setInfo("");
    if (!email) { setError("E-mail de verificação não encontrado."); return; }
    if (codigo.length !== 6) { setError("Digite o código de 6 dígitos."); return; }

    try {
      setLoading(true);
      await confirmEmail({ email, codigo });
      sessionStorage.removeItem("verificationEmail");
      navigate("/");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 422 || error.response?.status === 410 || error.response?.status === 400) {
          setError("Código inválido ou expirado.");
        } else if (error.response?.status === 429) {
          setError("Muitas tentativas. Aguarde e tente novamente.");
        } else {
          setError("Não foi possível verificar a conta.");
        }
      } else {
        setError("Erro inesperado.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setInfo("");
    if (!email) { setError("E-mail de verificação não encontrado."); return; }
    if (cooldown > 0 || loading) return;

    try {
      setLoading(true);
      await resendConfirmationCode({ email });
      setCooldown(60);
      setInfo("Código reenviado.");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 429) {
        setError("Muitas tentativas. Aguarde e tente novamente.");
      } else {
        setError("Não foi possível reenviar o código. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={s.body}>
      <div className={s.content}>
        <form className={s.box} onSubmit={handleVerify} noValidate>
          <div className={s.texts}>
            <h1>Verifique a conta</h1>
            <div className={s.instructionText}><p>O código foi enviado para <span>{email}</span>. Digite o código para verificar sua conta.</p></div>
          </div>
          <div className={s.input}>
            <label htmlFor="verification-code">Insira o código</label>
            <Input id="verification-code" className={s.form} placeholder="Código de 6 dígitos" value={codigo} maxLength={6} inputMode="numeric"
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))} />
            {error && <p className={s.error} role="alert">{error}</p>}
            {info && <p className={s.receiveCode} role="status">{info}</p>}
            <p className={s.receiveCode}>
              Não recebeu o código?
              <button type="button" className={s.reCode} onClick={handleResend} disabled={loading || cooldown > 0} aria-busy={loading}>
                {loading ? "Enviando..." : cooldown > 0 ? `Reenviar código (${cooldown}s)` : "Reenviar código"}
              </button>
            </p>
          </div>
          <div className={s.button}><Button type="submit" loading={loading} loadingText="Confirmando...">Confirmar conta</Button></div>
        </form>
      </div>
    </div>
  );
}
