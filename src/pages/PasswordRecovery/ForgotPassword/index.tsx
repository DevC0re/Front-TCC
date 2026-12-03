import s from "./forgotPassword.module.scss";
import { Input } from "../../../components/Input";
import { Button } from "../../../components/Button";
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { forgotPassword } from "../../../service/authService";

export function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Informe seu e-mail.");
      return;
    }

    try {
      setLoading(true);
      await forgotPassword({ email: trimmedEmail });
      sessionStorage.setItem("resetEmail", trimmedEmail);
      navigate("/forgot-password/code");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError("Não foi possível iniciar a recuperação. Tente novamente.");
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
        <form className={s.box} onSubmit={handleSubmit} noValidate>
          <div className={s.texts}>
            <h1>Esqueceu a senha</h1>
            <p>
              Sem problemas! Insira seu endereço de e-mail abaixo e enviaremos
              um código para redefinir sua senha
            </p>
          </div>
          <div className={s.input}>
            <label htmlFor="email">E-mail</label>
            <Input
              id="email"
              type="email"
              className={s.form}
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {error && <p className={s.error}>{error}</p>}
          </div>
          <div className={s.button}>
            <Button type="submit" loading={loading} loadingText="Enviando...">
              Enviar instrução de redefinição
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
