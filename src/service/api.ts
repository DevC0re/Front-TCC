import axios from "axios";
import { clearToken, getToken } from "./tokenStorage";

// Sem URL fixa: a base vem exclusivamente de VITE_API_URL.
const baseURL = import.meta.env.VITE_API_URL;

const PUBLIC_AUTH_PATHS = new Set([
  "/login",
  "/usuario",
  "/api/auth/google",
  "/api/auth/confirmar",
  "/api/auth/reenviar",
  "/api/auth/esqueci-senha",
  "/api/auth/validar-codigo",
  "/api/auth/redefinir-senha",
]);

function isPublicAuthRequest(url: string, method?: string): boolean {
  if (PUBLIC_AUTH_PATHS.has(url)) {
    if (url === "/usuario") return method?.toLowerCase() === "post";
    return true;
  }
  return url.startsWith("/api/auth/");
}

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const url = error.config?.url ?? "";
      const method = error.config?.method;

      // 401 em rota protegida: sessão inválida/expirada -> limpa e volta ao login.
      if (status === 401 && !isPublicAuthRequest(url, method)) {
        clearToken();
        window.location.replace("/");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
