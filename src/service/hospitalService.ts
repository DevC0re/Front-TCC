import { api } from "./api";
import { commentsForHospital, assessmentToRating, type Comment } from "./commentService";
import type { Convenio } from "./userService";

/** Hospital exatamente como a API devolve; sem horário/status/site inventados. */
export interface HospitalApi {
  id: string;
  name: string;
  address?: string | null;
  endereco?: {
    cep?: string | null;
    logradouro?: string | null;
    numero?: string | null;
    bairro?: string | null;
    cidade?: string | null;
    estado?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    [key: string]: unknown;
  } | null;
  phone?: string | null;
  cnpj?: string | null;
  email?: string | null;
  photo?: string | null;
  especialidadesAvaliadas?: string[] | null;
}

/** Modelo de UI: apenas campos existentes + derivados de comentários/convênios. */
export interface Hospital extends HospitalApi {
  image: string;
  address: string;
  specialties: string[];
  rating?: number;
  reviewCount: number;
  convenios: Convenio[];
  favorite: boolean;
}

export const DEFAULT_HOSPITAL_IMAGE = "/Logo.png";

export function getHospitals() {
  return api.get<HospitalApi[]>("/hospitais");
}

export function getHospitalById(id: string) {
  return api.get<HospitalApi>(`/hospitais/${encodeURIComponent(id)}`);
}

function hospitalAddress(hospital: HospitalApi): string {
  const e = hospital.endereco;
  const parts = [
    e?.logradouro ?? hospital.address,
    e?.numero,
    e?.bairro,
    e?.cidade,
    e?.estado,
  ].filter((part): part is string => typeof part === "string" && part.trim() !== "");

  return parts.join(", ");
}

export function hospitalConvenios(hospitalId: string, convenios: Convenio[], hospitalName?: string): Convenio[] {
  const name = hospitalName?.trim().toLocaleLowerCase("pt-BR");
  return convenios.filter((convenio) => {
    const ids = convenio.hospitalIds ?? [];
    const accepted = convenio.hospitaisAceitos ?? [];
    return ids.includes(hospitalId) ||
      accepted.some((item) =>
        item === hospitalId ||
        (!!name && item.trim().toLocaleLowerCase("pt-BR") === name));
  });
}

export function hospitalRating(hospitalId: string, comments: Comment[]): { rating?: number; reviewCount: number } {
  const approved = commentsForHospital(comments, hospitalId);
  const notes: number[] = [];

  for (const comment of approved) {
    const numeric = [comment.atendimento, comment.estrutura, comment.limpeza, comment.organizacao]
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 5);

    if (numeric.length > 0) {
      notes.push(...numeric);
    } else {
      const fallback = assessmentToRating(comment.assessment);
      if (fallback !== null) notes.push(fallback);
    }
  }

  const rating = notes.length > 0
    ? notes.reduce((sum, value) => sum + value, 0) / notes.length
    : undefined;

  return { rating, reviewCount: approved.length };
}

export function normalizeHospital(
  hospital: HospitalApi,
  comments: Comment[],
  convenios: Convenio[],
  favoriteIds: string[],
): Hospital {
  const { rating, reviewCount } = hospitalRating(hospital.id, comments);
  return {
    ...hospital,
    image: hospital.photo?.trim() || DEFAULT_HOSPITAL_IMAGE,
    address: hospitalAddress(hospital),
    specialties: hospital.especialidadesAvaliadas ?? [],
    rating,
    reviewCount,
    convenios: hospitalConvenios(hospital.id, convenios, hospital.name),
    favorite: favoriteIds.includes(hospital.id),
  };
}
