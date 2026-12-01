import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import hospital from "../../assets/Hospital.jpg";
import s from "./LoginPage.module.scss";
import { useState } from "react";
import type { FormEvent } from "react";
import { data, Link, useNavigate } from "react-router-dom";
import {login, loginGoogle } from "../../service/authService"
import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";

interface LoginForm {
  email: string;
  password:string;
}
interface GoogleUser{
  userName?: string
}


export function LoginPage() {


  const [isLoading , setIsLoading] = useState(false);

  const [lForm, setLForm] = useState<LoginForm>({
    email :'',
    password :'',

  })

  const [error, setError] = useState("")
  const navigate = useNavigate()
  const handleLogin = async (event: FormEvent) => {

    event.preventDefault();


    if (!lForm.email || !lForm.password) {

      setError("Preencha todos os campos")
      return
    }


  
    try {
      setIsLoading(true)

      const response = await login({

        email: lForm.email,
        senha: lForm.password,
  
      })
      const token = response.data;
      localStorage.setItem("userName", "Usuário");
      console.log("Resposta da API:", response);
      localStorage.setItem("token", token);
      navigate("/home")

    } catch (error) {

      console.error("Erro capturado no catch:", error);
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          
          setError("E-mail ou senhas incorretos")
        }

      }


    }finally{
      setIsLoading(false)
    }

  }

  const handleSuccess = async (response: CredentialResponse) => {
  
    const cred = response.credential

    if (!cred) {
      setError("Não foi possível entrar com o Google. Tente novamente.");
      return
    }
    try {

      setError("")

      setIsLoading(true)

      const apiResponse = await loginGoogle({
        idToken : cred
  
      })
      const token = apiResponse.data;
      localStorage.setItem("token", token);

      

      const googleUser = jwtDecode<GoogleUser>(cred);
      localStorage.setItem("userName", googleUser.userName?.trim() || "Usuário");

      navigate("/home")

    } catch (error) {
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          
          setError("Não foi possivel validar a sua conta Google")
        }
          else if (error.response?.status === 403) {
          
          setError("Acesso não autorizado")
        }
          else if (error.response?.status === 500) {
          
          setError("Erro no servidor tente novamente mais tarde")
        }
      }else{
        setError("Não foi possível entrar com o Google. Tente novamente.");
      }
    }finally{
      setIsLoading(false)
    }

    
}
const handleFailure = ()=>{
  setError("Não foi possível entrar com o Google. Tente novamente.");
}

  return (
    <div className={s.registerContainer}>
      <div className={s.rightSection}>
        <img src={hospital} alt="" />
      </div>

      <div className={s.leftSection}>
        <h1 className={s.text}>Login</h1>
        <form onSubmit={handleLogin} className={s.form}>

          <div className={s.field}>
            <label htmlFor="email">E-mail</label>
            <Input
              type="email"
              id="email"
              placeholder="Digite seu e-mail"
              value={lForm.email}
              onChange={(event) => {
                setLForm((previous)=>({
                  ...previous,
                  email : event.target.value
                }))
                setError("")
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
              onChange={(event) => {
              setLForm((previous)=>({
                ...previous,
                password : event.target.value
              }))
              }
              }
              error={!!error}
            />

            <div className={s.forgotPass}>

              <a href="http://">Esqueceu sua senha?</a>
            </div>
          </div>

          {error && <p className={s.errorMensage}>{error}</p>}

          <Button type="submit" disabled= {isLoading}>
            {isLoading ?  "Conectando" : "Conecte-se"}
          </Button>

        </form >

        <div className={s.googleContainer}>
        {/* <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleFailure}
        /> */}
        </div>

        <div className={s.signInTxt}>
          
            <div className={s.terms}>
              <span>Você não tem uma conta? </span>
              <Link to="/signup">Clique aqui</Link>
            </div>
      
        </div>

      </div>
    </div>
  );
}
