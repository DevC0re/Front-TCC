import { ChevronLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import s from "./AgreementsPage.module.scss";
import { HospitalCard } from "../../components/HospitalCard";
import { HospitalCardSkeleton } from "../../components/HospitalCardSkeleton";
import { Navbar } from "../../components/Navbar";
import { useHospitals } from "../../contexts/HospitalContext";
import type { Convenio } from "../../service/userService";
import { useDelayedLoading } from "../../hooks/useDelayedLoading";

function normalizeAgreementName(name: string) {
  return name.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();
}

function readAgreementName(param: string) {
  let name = param;
  if (/%[\da-f]{2}/i.test(param)) {
    try { name = decodeURIComponent(param); } catch { return param; }
  }
  return name.replace(/[+-]/g, " ");
}

function convenioMatchesHospital(convenio: Convenio, hospitalId: string, hospitalName: string): boolean {
  const ids = convenio.hospitalIds ?? [];
  const accepted = convenio.hospitaisAceitos ?? [];
  const name = hospitalName.trim().toLocaleLowerCase("pt-BR");
  return ids.includes(hospitalId) || accepted.some((item) => item === hospitalId || item.trim().toLocaleLowerCase("pt-BR") === name);
}

export function AgreementsPage() {
  const navigate = useNavigate();
  const { name } = useParams();
  const { hospitals, convenios, loading, error } = useHospitals();

  const showSkeletons = useDelayedLoading(loading, 200, 400);
  const convenioName = readAgreementName(name ?? "");
  const normalizedName = normalizeAgreementName(convenioName);
  const convenio = convenios.find(({ name }) => normalizeAgreementName(name) === normalizedName) ?? null;
  const acceptedHospitals = hospitals.filter((hospital) =>
    hospital.convenios.some((item) => normalizeAgreementName(item.name) === normalizedName) ||
    (!!convenio && convenioMatchesHospital(convenio, hospital.id, hospital.name)));

  return (
    <div className={s.body}>
      <Navbar />
      <main className={s.main}>
        <section className={s.convenioInfo}>
          <div className={s.header}><button type="button" onClick={() => navigate("/profile")} aria-label="Voltar ao perfil"><ChevronLeft /></button><h1>Perfil do Convênio</h1></div>
          <div className={s.convenioLogo}><h2>{convenio?.name || convenioName || "Convênio"}</h2></div>
          {convenio?.cnpj && <p>CNPJ: {convenio.cnpj}</p>}
        </section>
        <section className={s.hospitalsSection}>
          <div className={s.sectionHeader}>
            <div><h2>Hospitais credenciados</h2><p>Consulte a cobertura específica do seu plano antes do atendimento.</p></div>
            <span className={s.hospitalCount}>{acceptedHospitals.length} {acceptedHospitals.length === 1 ? "hospital" : "hospitais"}</span>
          </div>
          {error && <p role="alert">{error}</p>}
          {/* TODO: API não oferece rota/trajeto nem horário/status; não inventar. */}
          {showSkeletons ? (
            <div className={s.hospitalList} role="status" aria-busy="true" aria-label="Carregando hospitais">
              {Array.from({ length: 4 }, (_, index) => <HospitalCardSkeleton key={index} variant="convenio" />)}
            </div>
          ) : !loading && acceptedHospitals.length === 0 ? (
            <div><p>Nenhum hospital encontrado</p></div>
          ) : (
            <div className={s.hospitalList}>
              {acceptedHospitals.map((hospital) => <HospitalCard key={hospital.id} {...hospital} variant="convenio" onOpen={() => navigate(`/hospital/${hospital.id}`)} />)}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
