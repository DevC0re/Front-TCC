import s from "./AgreementsPage.module.scss";
import { HospitalCard } from "../../components/HospitalCard";
import { Navbar } from "../../components/Navbar";
import { Hospitals } from "../../data/Hospital";
import { NotFoundPage } from "../NotFoundPage";
import { ChevronLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

function normalizeAgreementName(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function readAgreementName(param: string) {
  // React Router decodes the route segment. Handle one extra encoding layer
  // when the incoming link already contained percent escapes.
  let name = param;
  if (/%[\da-f]{2}/i.test(param)) {
    try {
      name = decodeURIComponent(param);
    } catch {
      return param;
    }
  }

  return name.replace(/[+-]/g, " ");
}

export function AgreementsPage() {
  const navigate = useNavigate();
  const { name } = useParams();

  const convenioName = readAgreementName(name ?? "");
  const normalizedName = normalizeAgreementName(convenioName);

  const acceptedHospitals = Hospitals.filter(
    (hospital) =>
      hospital.type === "Convênio" &&
      hospital.agreements.some(
        (agreement) => normalizeAgreementName(agreement) === normalizedName
      )
  );

  if (acceptedHospitals.length === 0) return <NotFoundPage />;

  return (
    <div className={s.body}>
      <Navbar />
      <main className={s.main}>
        <section className={s.convenioInfo}>
          <div className={s.header}>
            <button
              type="button"
              onClick={() => navigate("/profile")}
              aria-label="Voltar ao perfil"
            >
              <ChevronLeft />
            </button>

            <h1>Perfil do Convênio</h1>
          </div>

          <div className={s.convenioLogo}>
            <h2>{convenioName || "Convênio"}</h2>
          </div>
        </section>

        <section className={s.hospitalsSection}>
          <div className={s.sectionHeader}>
            <div>
              <h2>Hospitais credenciados</h2>

              <p>
                Consulte a cobertura específica do
                seu plano antes do atendimento.
              </p>
            </div>

            <span className={s.hospitalCount}>
              {acceptedHospitals.length}
              {" "}
              {acceptedHospitals.length === 1
                ? "hospital"
                : "hospitais"}
            </span>
          </div>

          <p className={s.notice}>
            Dados demonstrativos. Cobertura e status
            de atendimento ainda não verificados.
          </p>

          <div className={s.hospitalList}>
            {acceptedHospitals.map((hospital) => (
              <HospitalCard
                key={hospital.id}
                {...hospital}
                phone={undefined}
                variant="convenio"
                onOpen={() =>
                  navigate(`/hospital/${hospital.id}`)
                }
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
