import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import s from "./FavoritePage.module.scss";
import { Navbar } from "../../components/Navbar";
import { Input } from "../../components/Input";
import { HospitalCard } from "../../components/HospitalCard";
import { HospitalCardSkeleton } from "../../components/HospitalCardSkeleton";
import { useHospitals } from "../../contexts/HospitalContext";
import { useDelayedLoading } from "../../hooks/useDelayedLoading";

export function FavoritesPage() {
  const navigate = useNavigate();
  const { hospitals, favoriteIds, toggleFavorite, loading, error } = useHospitals();
  const [search, setSearch] = useState("");
  const showSkeletons = useDelayedLoading(loading, 200, 400);

  const favoriteHospitals = hospitals.filter((hospital) => favoriteIds.includes(hospital.id));
  const filteredHospitals = favoriteHospitals.filter((hospital) => hospital.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className={s.body}>
      <Navbar />
      <main className={s.main}>
        <div className={s.searchBar}>
          <Input type="text" id="searchFavorites" variant="search" placeholder="Busque nos favoritos" aria-label="Buscar hospitais favoritos" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <section className={s.content}>
          <div className={s.header}><h1>Favoritos</h1><p>Seus hospitais salvos para acessar mais rápido</p></div>
          {error && <p role="alert">{error}</p>}
          <div className={s.hospitalContainer} aria-busy={showSkeletons}>
            {showSkeletons ? (
              <div className={s.hospitalList} role="status" aria-label="Carregando favoritos">
                {Array.from({ length: 4 }, (_, index) => <HospitalCardSkeleton key={index} />)}
              </div>
            ) : filteredHospitals.length > 0 ? (
              <div className={s.hospitalList}>
                {filteredHospitals.map((hospital) => (
                  <HospitalCard key={hospital.id} {...hospital} favorite={true} onToggleFavorite={() => toggleFavorite(hospital.id)} onOpen={() => navigate(`/hospital/${hospital.id}`)} />
                ))}
              </div>
            ) : (
              <div className={s.emptyState}>
                <Heart size={48} />
                <h2>{favoriteHospitals.length === 0 ? "Nenhum hospital salvo" : "Nenhum resultado encontrado"}</h2>
                <p>{favoriteHospitals.length === 0 ? "Seus hospitais favoritos aparecerão aqui." : "Experimente pesquisar outro nome."}</p>
              </div>
            )}
          </div>
        </section>
        <footer className={s.footer}><span className={s.favoriteCount} aria-live="polite">{favoriteHospitals.length} {favoriteHospitals.length === 1 ? "hospital salvo" : "hospitais salvos"}</span></footer>
      </main>
    </div>
  );
}
