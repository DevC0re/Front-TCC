import { Navigate } from "react-router-dom";
import { clearToken, getToken, isTokenValid } from "../../service/tokenStorage";
import { HospitalProvider } from "../../contexts/HospitalContext";

/** Compatibilidade: favoritos agora vivem no HospitalProvider. */
export interface FavoritesContext {
  favoriteIds: string[];
  toggleFavorite: (id: string) => Promise<void>;
}

export function ProtectRoute() {
  const token = getToken();

  if (!token || !isTokenValid(token)) {
    clearToken();
    return <Navigate to="/" replace />;
  }

  return <HospitalProvider />;
}
