import { Navigate } from "react-router-dom";
import { clearToken, getToken, isTokenValid } from "../../service/tokenStorage";
import { HospitalProvider } from "../../contexts/HospitalContext";
import { useAuth } from "../../hooks/useAuth";
import { PageLoader } from "../PageLoader";

/** Compatibilidade: favoritos agora vivem no HospitalProvider. */
export interface FavoritesContext {
  favoriteIds: string[];
  toggleFavorite: (id: string) => Promise<void>;
}

export function ProtectRoute() {
  const { isLoading, restoreSession } = useAuth();

  if (isLoading) {
    return <PageLoader message="Restaurando sessão..." onRetry={restoreSession} />;
  }

  const token = getToken();

  if (!token || !isTokenValid(token)) {
    clearToken();
    return <Navigate to="/" replace />;
  }

  return <HospitalProvider />;
}
