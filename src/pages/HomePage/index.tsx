import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../../components/Input";
import { HospitalCard } from "../../components/HospitalCard";
import { HospitalCardSkeleton } from "../../components/HospitalCardSkeleton";
import { Navbar } from "../../components/Navbar";
import { useHospitals } from "../../contexts/HospitalContext";
import { getUserName } from "../../service/tokenStorage";
import { useDelayedLoading } from "../../hooks/useDelayedLoading";
import s from "./Home.module.scss";

export function HomePage() {
  const { hospitals, favoriteIds, toggleFavorite, loading, error } = useHospitals();
  const userName = getUserName()?.trim() ?? "";
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const showSkeletons = useDelayedLoading(loading, 200, 400);
  const filteredHospitals = hospitals.filter((hospital) => hospital.name.toLowerCase().includes(search.toLowerCase()));
  // TODO: API não tem endpoint de distância; “próximos” não é filtrado inventando localização.
  const nearbyHospitals = filteredHospitals;

  return (
    <div className={s.body}>
      <Navbar />
      <main className={s.main}>
        <div className={s.searchBar}>
          <Input className={s.searchInput} type="text" id="search" placeholder="Busque Hospitais" variant="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {error && <p role="alert">{error}</p>}
        <div className={s.box}>
          <div className={s.text}>
            <h1>Bem vindo{userName ? `, ${userName}` : ""}</h1>
            <p>Encontre os melhores serviços da sua região</p>
          </div>
          <div className={s.boxHighlight}>
            <div className={s.carousel} aria-busy={showSkeletons} role={showSkeletons ? "status" : undefined} aria-label={showSkeletons ? "Carregando hospitais" : undefined}>
              {showSkeletons ? Array.from({ length: 4 }, (_, index) => <HospitalCardSkeleton key={index} />) : filteredHospitals.length > 0 ? filteredHospitals.map((hospital) => (
                <HospitalCard key={hospital.id} onOpen={() => navigate(`/hospital/${hospital.id}`)} image={hospital.image} name={hospital.name}
                  address={hospital.address} rating={hospital.rating} reviewCount={hospital.reviewCount} favorite={favoriteIds.includes(hospital.id)}
                  onToggleFavorite={() => toggleFavorite(hospital.id)} />
              )) : <p>{hospitals.length === 0 ? "Nenhum hospital encontrado" : "Não encontramos hospitais para essa busca"}</p>}
            </div>
          </div>
        </div>
        <div className={s.box}>
          <div className={s.text}><h1>Mais próximos de você</h1><p>Serviços de saúde (sem filtro de proximidade da API)</p></div>
          <div className={s.boxNearby}>
            <div className={s.carousel} aria-busy={showSkeletons} role={showSkeletons ? "status" : undefined}>
              {showSkeletons ? Array.from({ length: 4 }, (_, index) => <HospitalCardSkeleton key={index} />) : nearbyHospitals.map((hospital) => (
                <HospitalCard key={hospital.id} onOpen={() => navigate(`/hospital/${hospital.id}`)} image={hospital.image} name={hospital.name}
                  address={hospital.address} rating={hospital.rating} reviewCount={hospital.reviewCount} favorite={favoriteIds.includes(hospital.id)}
                  onToggleFavorite={() => toggleFavorite(hospital.id)} />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
