import { api } from "./api";
import { getCurrentUserId } from "./tokenStorage";
import type { AddressResponse } from "./addressService";

export interface Convenio {
  id: string;
  name: string;
  cnpj: string;
  hospitaisAceitos: string[];
  hospitalIds: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  cpf?: string | null;
  roles: string[];
  photo?: string | null;
}

/** Contrato retornado por preferências, convênio e favoritos. */
export interface Preferencias {
  favoritos: string[];
  convenioId: string | null;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  /** 8 a 16 caracteres */
  password: string;
  cpf?: string;
}

export function createUser(data: CreateUserRequest) {
  return api.post<string>("/usuario", data);
}

/** NÃO existe GET /usuario/me: usa `id` (UUID) do JWT. */
export async function getUserById(id: string) {
  const response = await api.get<UserProfile>(`/usuario/${encodeURIComponent(id)}`);
  return response.data;
}

export async function getCurrentUser(): Promise<UserProfile> {
  const id = getCurrentUserId();
  if (!id) throw new Error("ID do usuário ausente no JWT.");
  return getUserById(id);
}

/** PATCH /usuario/me/nome. Não existe PUT /usuario/me. */
export function updateUserName(name: string) {
  return api.patch<UserProfile>("/usuario/me/nome", { name });
}

/** PUT /usuario/me/foto — multipart `file`, JPEG/PNG até 5MB. */
export function updateUserPhoto(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return api.put<UserProfile>("/usuario/me/foto", formData);
}

export function deleteUserPhoto() {
  return api.delete<UserProfile>("/usuario/me/foto");
}

export function getConvenios() {
  return api.get<Convenio[]>("/convenio");
}

export function getPreferences() {
  return api.get<Preferencias>("/usuario/me/preferencias");
}

export function updateCurrentUserConvenio(convenioId: string) {
  return api.put<Preferencias>(`/usuario/me/convenio/${encodeURIComponent(convenioId)}`);
}

export function clearCurrentUserConvenio() {
  return api.delete<Preferencias>("/usuario/me/convenio");
}

export function setFavorite(hospitalId: string, favorite: boolean) {
  const url = `/usuario/me/favoritos/${encodeURIComponent(hospitalId)}`;
  return favorite ? api.put<Preferencias>(url) : api.delete<Preferencias>(url);
}

/** GET /usuario/me/enderecos retorna ARRAY. */
export function getCurrentAdress() {
  return api.get<AddressResponse[]>("/usuario/me/enderecos");
}
