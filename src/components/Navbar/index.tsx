import logo from "../../assets/Logo.png";
import s from "./Navbar.module.scss";
import { Heart, Home, LogOut, UserRound } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export function Navbar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <>
      <aside className={s.navbar}>
        <div className={s.logo}>
          <img src={logo} alt="Logo do MedUp" className={s.logoIcon} />
          <span>MedUp</span>
        </div>

        <nav className={s.navigation}>
          <NavLink
            to="/home"
            aria-label="Home"
            className={({ isActive }) =>
              `${s.navItem} ${isActive ? s.active : ""}`
            }
          >
            <Home />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/profile"
            aria-label="Perfil"
            className={({ isActive }) =>
              `${s.navItem} ${isActive ? s.active : ""}`
            }
          >
            <UserRound />
            <span>Perfil</span>
          </NavLink>

          <NavLink
            to="/favorites"
            aria-label="Favoritos"
            className={({ isActive }) =>
              `${s.navItem} ${isActive ? s.active : ""}`
            }
          >
            <Heart />
            <span>Favoritos</span>
          </NavLink>
        </nav>

        <button
          type="button"
          className={s.logout}
          aria-label="Sair"
          onClick={handleLogout}
        >
          <LogOut />
          <span>Sair</span>
        </button>
      </aside>
    </>
  );
}
