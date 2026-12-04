import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import hospital from "../../assets/Hospital.jpg";
import s from "./SignInPage.module.scss";
import { createUser } from "../../service/userService";

interface RegisterFormData {
  name: string;
  email: string;
  cpf: string;
  password: string;
  confirmPassword: string;
}

interface RegisterFormError {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [isLoading, setIsloading] = useState(false);
  const [fdata, setFData] = useState<RegisterFormData>({
    name: "",
    email: "",
    cpf: "",
    password: "",
    confirmPassword: "",
  });
  const [eData, setEData] = useState<RegisterFormError>({});

  const handleSingIn = async (event: FormEvent) => {
    event.preventDefault();
    if (isLoading) return;
    setEData({});
    let hasError = false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fdata.name.trim()) {
      setEData((previous) => ({ ...previous, name: "Nome é obrigatório" }));
      hasError = true;
    }
    if (!fdata.email.trim()) {
      setEData((previous) => ({ ...previous, email: "E-mail é obrigatório" }));
      hasError = true;
    } else if (!emailRegex.test(fdata.email)) {
      setEData((previous) => ({ ...previous, email: "Esse e-mail não é válido" }));
      hasError = true;
    }
    if (!fdata.password.trim()) {
      setEData((previous) => ({ ...previous, password: "Senha é obrigatória" }));
      hasError = true;
    } else if (fdata.password.length < 8 || fdata.password.length > 16) {
      setEData((previous) => ({ ...previous, password: "A senha precisa ter entre 8 e 16 caracteres" }));
      hasError = true;
    }
    if (!fdata.confirmPassword.trim()) {
      setEData((previous) => ({ ...previous, confirmPassword: "Confirme sua senha" }));
      hasError = true;
    } else if (fdata.confirmPassword !== fdata.password) {
      setEData((previous) => ({ ...previous, confirmPassword: "As senhas não coincidem" }));
      hasError = true;
    }
    if (hasError) return;

    try {
      setIsloading(true);
      await createUser({
        name: fdata.name.trim(),
        email: fdata.email.trim(),
        password: fdata.password,
        ...(fdata.cpf.replace(/\D/g, "") ? { cpf: fdata.cpf.replace(/\D/g, "") } : {}),
      });
      sessionStorage.setItem("verificationEmail", fdata.email.trim());
      navigate("/VerifyAccount");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        setEData((previous) => ({ ...previous, email: "Já existe uma conta com esse e-mail" }));
      } else {
        setEData((previous) => ({ ...previous, name: "Não foi possível criar a conta. Tente novamente." }));
      }
    } finally {
      setIsloading(false);
    }
  };

  return (
    <div className={s.registerContainer}>
      <div className={s.leftSection}><img src={hospital} alt="" /></div>
      <div className={s.rightSection}>
        <h1 className={s.text}>Registro</h1>
        <form onSubmit={handleSingIn} className={s.form} noValidate>
          <div className={s.field}>
            <label htmlFor="name">Nome</label>
            <Input type="text" id="name" placeholder="Nome completo" value={fdata.name} error={!!eData.name}
              onChange={(event) => { setFData((p) => ({ ...p, name: event.target.value })); setEData((p) => ({ ...p, name: "" })); }} />
            {eData.name && <span className={s.errorMensage}>{eData.name}</span>}
          </div>
          <div className={s.field}>
            <label htmlFor="email">E-mail</label>
            <Input type="email" id="email" placeholder="Digite seu e-mail" value={fdata.email} error={!!eData.email}
              onChange={(event) => { setFData((p) => ({ ...p, email: event.target.value })); setEData((p) => ({ ...p, email: "" })); }} />
            {eData.email && <span className={s.errorMensage}>{eData.email}</span>}
          </div>
          <div className={s.field}>
            <label htmlFor="cpf">CPF (opcional)</label>
            <Input type="text" id="cpf" placeholder="CPF" value={fdata.cpf} inputMode="numeric" maxLength={14}
              onChange={(event) => setFData((p) => ({ ...p, cpf: event.target.value }))} />
          </div>
          <div className={s.field}>
            <label htmlFor="password">Senha</label>
            <Input id="password" placeholder="8 a 16 caracteres" variant="password" value={fdata.password} error={!!eData.password}
              minLength={8} maxLength={16} autoComplete="new-password"
              onChange={(event) => { setFData((p) => ({ ...p, password: event.target.value })); setEData((p) => ({ ...p, password: "" })); }} />
            {eData.password && <span className={s.errorMensage}>{eData.password}</span>}
          </div>
          <div className={s.field}>
            <label htmlFor="confirm-password">Confirmar senha</label>
            <Input id="confirm-password" placeholder="********" variant="password" value={fdata.confirmPassword} error={!!eData.confirmPassword}
              maxLength={16} autoComplete="new-password"
              onChange={(event) => { setFData((p) => ({ ...p, confirmPassword: event.target.value })); setEData((p) => ({ ...p, confirmPassword: "" })); }} />
            {eData.confirmPassword && <span className={s.errorMensage}>{eData.confirmPassword}</span>}
          </div>
          <Button type="submit" loading={isLoading} loadingText="Criando conta...">Criar nova conta</Button>
        </form>
        <div className={s.loginTxt}><div className={s.terms}><span>Você já tem uma conta? </span><Link to="/">Faça o Login</Link></div></div>
        <div className={s.termsNotice}>
          <p>Ao continuar, você concorda com nossos</p>
          {/* TODO: páginas de termos/privacidade não são endpoints da API. */}
          <p className={s.terms}><a href="#">Termos de Serviço</a><span> e </span><a href="#">Política de Privacidade</a></p>
        </div>
      </div>
    </div>
  );
}
