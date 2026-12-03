import { api } from "./api";

/** POST /login — login usa `senha`, cadastro usa `password`. */
export interface loginRequest {
  email: string;
  senha: string;
}

/** JWT emitido pelo MedUp como string pura. */
export type JwtString = string;

export interface GoogleLoginRequest {
  /** ID token do Google; não é o JWT do MedUp. */
  idToken: string;
}

export interface ConfirmEmailRequest {
  email: string;
  /** código de 6 dígitos */
  codigo: string;
}

export interface ResendCodeRequest {
  email: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ValidateResetCodeRequest {
  email: string;
  codigo: string;
}

export interface ValidateResetCodeResponse {
  /** token temporário de uso único */
  resetToken: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  /** 8 a 16 caracteres */
  novaSenha: string;
}

export function login(data: loginRequest) {
  return api.post<JwtString>("/login", data);
}

/** POST /api/auth/google — `idToken` do Google, retorna JWT MedUp em texto puro. */
export function loginGoogle(data: GoogleLoginRequest) {
  return api.post<JwtString>("/api/auth/google", data);
}

/** POST /api/auth/confirmar — confirma e-mail após o cadastro. */
export function confirmEmail(data: ConfirmEmailRequest) {
  return api.post<string>("/api/auth/confirmar", data);
}

/** POST /api/auth/reenviar — reenvia código. */
export function resendConfirmationCode(data: ResendCodeRequest) {
  return api.post<string>("/api/auth/reenviar", data);
}

/** POST /api/auth/esqueci-senha — sempre mensagem genérica. */
export function forgotPassword(data: ForgotPasswordRequest) {
  return api.post<string>("/api/auth/esqueci-senha", data);
}

/** POST /api/auth/validar-codigo — etapa 2; retorna `{ resetToken }`. */
export function validateResetCode(data: ValidateResetCodeRequest) {
  return api.post<ValidateResetCodeResponse>("/api/auth/validar-codigo", data);
}

/** POST /api/auth/redefinir-senha — etapa 3. */
export function resetPassword(data: ResetPasswordRequest) {
  return api.post<string>("/api/auth/redefinir-senha", data);
}
