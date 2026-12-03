import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  clearToken,
  decodeToken,
  getToken,
  isTokenValid,
  setToken,
  setUserName,
} from "../service/tokenStorage";
import * as authService from "../service/authService";
import { getCurrentUser, type UserProfile } from "../service/userService";

export interface AuthUser {
  id: string | null;
  email: string | null;
  name?: string | null;
  roles: string[];
  photo?: string | null;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, senha: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => void;
  /** Re-lê o token armazenado e atualiza o estado. */
  restoreSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function userFromToken(token: string | null): AuthUser | null {
  if (!token || !isTokenValid(token)) return null;
  const payload = decodeToken(token);
  return {
    id: payload?.id ?? null,
    email: payload?.sub ?? null,
    roles: payload?.roles ?? [],
  };
}

function fromProfile(profile: UserProfile): AuthUser {
  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    roles: profile.roles ?? [],
    photo: profile.photo,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => userFromToken(getToken()));
  const [isLoading, setIsLoading] = useState(() => {
    const token = getToken();
    return !!token && isTokenValid(token);
  });

  const applyToken = useCallback(async (token: string) => {
    clearToken();
    setToken(token);

    const base = userFromToken(token);
    setUser(base);

    // JWT só fornece id/sub; nome/perfil vem de GET /usuario/{id}.
    if (base?.id) {
      try {
        const profile = await getCurrentUser();
        const authUser = fromProfile(profile);
        setUser(authUser);
        if (authUser.name?.trim()) setUserName(authUser.name.trim());
      } catch {
        // Sessão JWT local continua; perfil completo pode falhar sem invalidar token.
      }
    }
  }, []);

  const restoreSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = getToken();
      const base = userFromToken(token);
      setUser(base);
      if (base?.id) {
        try {
          const profile = await getCurrentUser();
          setUser(fromProfile(profile));
        } catch {
          // Mantém identidade JWT local se GET /usuario/{id} falhar.
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    setIsLoading(true);
    try {
      const response = await authService.login({ email, senha });
      await applyToken(response.data);
    } finally {
      setIsLoading(false);
    }
  }, [applyToken]);

  const loginWithGoogle = useCallback(async (idToken: string) => {
    setIsLoading(true);
    try {
      const response = await authService.loginGoogle({ idToken });
      await applyToken(response.data);
    } finally {
      setIsLoading(false);
    }
  }, [applyToken]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void restoreSession(); }, 0);
    const onStorage = (event: StorageEvent) => {
      if (event.key === "token" || event.key === null) {
        window.setTimeout(() => { void restoreSession(); }, 0);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, [restoreSession]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: user !== null,
    isLoading,
    login,
    loginWithGoogle,
    logout,
    restoreSession,
  }), [user, isLoading, login, loginWithGoogle, logout, restoreSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
