import { useState } from "react";
import { useNavigate } from "react-router-dom";

import s from "../VerifyCodePage/VerifyCodePage.module.scss";
import { Input } from "../../../components/Input";
import { Button } from "../../../components/Button";
import axios from "axios";
import { validateResetCode } from "../../../service/authService";

/** Recuperação de senha — etapa 2: validar código e obter `resetToken`. */
export function VerifyResetCodePage() {
  const navigate = useNavigate();

  const email = sessionStorage.getItem("resetEmail");

  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    if (loading) return;
    setError("");

    if (!email) {
      setError("E-mail não encontrado. Reinicie a recuperação de senha.");
      return;
    }

    if (codigo.length !== 6) {
      setError("Digite o código de 6 dígitos.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await validateResetCode({ email, codigo });

      // Token temporário de uso único para a etapa 3.
      sessionStorage.setItem("resetToken", data.resetToken);

      navigate("/forgot-password/reset");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 410) {
          setError("Código expirado. Solicite um novo.");
        } else if (error.response?.status === 429) {
          setError("Muitas tentativas. Aguarde e tente novamente.");
        } else {
          setError("Código inválido ou expirado.");
        }
      } else {
        setError("Erro inesperado.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={s.body}>
      <div className={s.content}>
        <div className={s.box}>
          <div className={s.texts}>
            <h1>Verifique o código</h1>
            <p>
              O código foi enviado para <span>{email}</span>. Digite o código para redefinir sua senha.
            </p>
          </div>

          <div className={s.form}>
            <label htmlFor="reset-code">Código</label>
            <Input
              id="reset-code"
              className={s.input}
              placeholder="Código de 6 dígitos"
              value={codigo}
              maxLength={6}
              inputMode="numeric"
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
            />
            {error && <p className={s.error}>{error}</p>}
          </div>

          <div className={s.button}>
            <Button type="button" onClick={handleVerify} loading={loading} loadingText="Verificando...">
              Verificar código
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
