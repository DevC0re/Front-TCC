const TOKEN_KEY = "token";
const USER_NAME_KEY = "userName";

export interface JwtPayload {
    sub?: string;        // e-mail do usuário
    id?: string;         // UUID do usuário
    name?: string;
    sv?: number;         // session version
    iat?: number;
    exp?: number;
    iss?: string;
    aud?: string | string[];
    roles?: string[];
    [claim: string]: unknown;
}

export interface JwtIdentity {
    id: string | null;
    email: string | null;
    exp: number | null;
}

/** Decodifica o payload do JWT sem validar a assinatura (a validação é do back-end). */
export function decodeToken(token: string): JwtPayload | null {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;

        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
        const json = decodeURIComponent(
            atob(padded)
                .split("")
                .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
                .join(""),
        );
        return JSON.parse(json) as JwtPayload;
    } catch {
        return null;
    }
}

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_NAME_KEY);
}

export function getTokenPayload(): JwtPayload | null {
    const token = getToken();
    return token ? decodeToken(token) : null;
}

/** UUID do usuário autenticado, extraído da claim `id` do JWT. */
export function getCurrentUserId(): string | null {
    return getTokenPayload()?.id ?? null;
}

/** E-mail do usuário autenticado, extraído do `sub` do JWT. */
export function getCurrentUserEmail(): string | null {
    return getTokenPayload()?.sub ?? null;
}

/** Identidade decodificada localmente; NÃO valida assinatura no frontend. */
export function getJwtIdentity(token: string): JwtIdentity | null {
    const payload = decodeToken(token);
    if (!payload) return null;
    return {
        id: payload.id ?? null,
        email: payload.sub ?? null,
        exp: payload.exp ?? null,
    };
}

export function getUserName(): string | null {
    return localStorage.getItem(USER_NAME_KEY);
}

export function setUserName(name: string): void {
    localStorage.setItem(USER_NAME_KEY, name);
}

/** Verifica estrutura e expiração local do JWT (a validação de assinatura é do back-end). */
export function isTokenValid(token: string): boolean {
    const payload = decodeToken(token);
    if (!payload?.sub) return false;
    if (payload.exp && payload.exp * 1000 < Date.now()) return false;
    return true;
}
