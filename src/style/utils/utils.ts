// Reexporta a validação/decodificação local; não verifica assinatura criptográfica.
export {
  decodeToken,
  getCurrentUserEmail,
  getCurrentUserId,
  getJwtIdentity,
  isTokenValid,
} from "../../service/tokenStorage";

export type { JwtIdentity, JwtPayload } from "../../service/tokenStorage";
