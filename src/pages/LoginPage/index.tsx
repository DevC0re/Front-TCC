import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import hospital from "../../assets/Hospital.jpg";
import s from "./LoginPage.module.scss";
import { useAuth } from "../../hooks/useAuth";

interface LoginForm {
  email: string;
  password: string;
}

interface LocationState {
  message?: string;
}

export function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [lForm, setLForm] = useState<LoginForm>({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const success = (location.state as LocationState | null)?.message;
  const { login, loginWithGoogle } = useAuth();

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (isLoading) return;
    setError("");

    if (!lForm.email || !lForm.password) {
      setError("Preencha todos os campos");
      return;
    }

    try {
      setIsLoading(true);
      // POST /login { email, senha } -> JWT string; AuthContext chama GET /usuario/{id}.
      await login(lForm.email, lForm.password);
      navigate("/home");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          setError("E-mail ou senha incorretos; confirme se sua conta está ativa.");
        } else if (error.response?.status === 429) {
          setError("Muitas tentativas. Aguarde e tente novamente.");
        } else {
          setError("Não foi possível entrar. Tente novamente.");
        }
      } else {
        setError("Não foi possível entrar. Tente novamente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccess = async (response: CredentialResponse) => {
    if (isLoading) return;
    const cred = response.credential;
    if (!cred) {
      setError("Não foi possível entrar com o Google. Tente novamente.");
      return;
    }

    try {
      setError("");
      setIsLoading(true);
      // Google envia idToken; sessão MedUp vem de POST /api/auth/google.
      await loginWithGoogle(cred);
      navigate("/home");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          setError("Não foi possível validar a sua conta Google");
        } else if (error.response?.status === 403) {
          setError("Conta inativa. Verifique seu acesso.");
        } else if (error.response?.status === 409) {
          setError("Já existe uma conta com este e-mail. Entre com sua senha ou recupere o acesso.");
        } else if (error.response?.status === 500 || error.response?.status === 503) {
          setError("Google indisponível no momento. Tente novamente mais tarde.");
        } else {
          setError("Não foi possível entrar com o Google. Tente novamente.");
        }
      } else {
        setError("Não foi possível entrar com o Google. Tente novamente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFailure = () => setError("Não foi possível entrar com o Google. Tente novamente.");

  return (
    <div className={s.registerContainer}>
      <div className={s.rightSection}><img src={hospital} alt="" /></div>
      <div className={s.leftSection}>
        <h1 className={s.text}>Login</h1>
        {success && <p role="status">{success}</p>}
        <form onSubmit={handleLogin} className={s.form} noValidate>
          <div className={s.field}>
            <label htmlFor="email">E-mail</label>
            <Input
              type="email"
              id="email"
              placeholder="Digite seu e-mail"
              value={lForm.email}
              autoComplete="email"
              onChange={(event) => {
                setLForm((previous) => ({ ...previous, email: event.target.value }));
                setError("");
              }}
            />
          </div>
          <div className={s.field}>
            <label htmlFor="password">Senha</label>
            <Input
              id="password"
              placeholder="********"
              variant="password"
              value={lForm.password}
              autoComplete="current-password"
              onChange={(event) => setLForm((previous) => ({ ...previous, password: event.target.value }))}
              error={!!error}
            />
            <div className={s.forgotPass}><Link to="/forgot-password">Esqueceu minha senha?</Link></div>
          </div>
          {error && <p className={s.errorMensage} role="alert">{error}</p>}
          <Button type="submit" loading={isLoading} loadingText="Entrando...">Conecte-se</Button>
        </form>
        <div className={s.googleContainer}>
          <GoogleLogin onSuccess={handleSuccess} onError={handleFailure} containerProps={{ "aria-disabled": isLoading }} />
        </div>
        <div className={s.signInTxt}>
          <div className={s.terms}><span>Você não tem uma conta? </span><Link to="/signup">Clique aqui</Link></div>
        </div>
      </div>
    </div>
  );
}
