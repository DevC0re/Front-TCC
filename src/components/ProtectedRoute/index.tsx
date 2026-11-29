import { Navigate, Outlet } from "react-router-dom";
import { isTokenValid } from "../../style/utils/utils";
import { useState } from "react";

export interface FavoritesContext {
  favoriteIds: number[];
  toggleFavorite: (id: number) => void;
}

export function ProtectRoute() {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  function toggleFavorite(id: number) {
    setFavoriteIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }

  const token = localStorage.getItem("token");

  if (!token || !isTokenValid(token)) {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");

    return <Navigate to="/" replace />;
  }

 return (
  <Outlet
    context={{ favoriteIds, toggleFavorite }}
  />
);
}
