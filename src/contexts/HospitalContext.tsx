import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { PageLoader } from "../components/PageLoader";
import { useDelayedLoading } from "../hooks/useDelayedLoading";
import { getComments, type Comment } from "../service/commentService";
import { getHospitals, hospitalRating, normalizeHospital, type Hospital } from "../service/hospitalService";
import {
  getConvenios,
  getPreferences,
  setFavorite,
  updateCurrentUserConvenio,
  clearCurrentUserConvenio,
  type Convenio,
  type Preferencias,
} from "../service/userService";

const EMPTY_PREFERENCES: Preferencias = { favoritos: [], convenioId: null };

export interface HospitalContextValue {
  hospitals: Hospital[];
  comments: Comment[];
  convenios: Convenio[];
  preferences: Preferencias;
  favoriteIds: string[];
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  refreshComments: () => Promise<void>;
  toggleFavorite: (hospitalId: string) => Promise<void>;
  setConvenio: (convenioId: string) => Promise<void>;
  clearConvenio: () => Promise<void>;
}

const HospitalContext = createContext<HospitalContextValue | undefined>(undefined);

export function HospitalProvider({ children }: { children?: ReactNode }) {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [convenios, setConvenios] = useState<Convenio[]>([]);
  const [preferences, setPreferences] = useState<Preferencias>(EMPTY_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshComments = useCallback(async () => {
    const { data } = await getComments();
    setComments(data);
    setHospitals((current) => current.map((hospital) => ({
      ...hospital,
      ...hospitalRating(hospital.id, data),
    })));
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Em paralelo ao entrar na área logada; nenhum dado mock.
      const [hospitalResult, commentsResult, convenioResult, preferencesResult] = await Promise.all([
        getHospitals(),
        getComments(),
        getConvenios(),
        getPreferences(),
      ]);

      const prefs = preferencesResult.data;
      setPreferences(prefs);
      setComments(commentsResult.data);
      setConvenios(convenioResult.data);
      setHospitals(hospitalResult.data.map((hospital) =>
        normalizeHospital(hospital, commentsResult.data, convenioResult.data, prefs.favoritos)));
    } catch {
      setError("Não foi possível carregar hospitais, avaliações, convênios e preferências.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [hospitalResult, commentsResult, convenioResult, preferencesResult] = await Promise.all([
          getHospitals(),
          getComments(),
          getConvenios(),
          getPreferences(),
        ]);
        if (!active) return;

        const prefs = preferencesResult.data;
        setPreferences(prefs);
        setComments(commentsResult.data);
        setConvenios(convenioResult.data);
        setHospitals(hospitalResult.data.map((hospital) =>
          normalizeHospital(hospital, commentsResult.data, convenioResult.data, prefs.favoritos)));
      } catch {
        if (active) setError("Não foi possível carregar hospitais, avaliações, convênios e preferências.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, []);

  const toggleFavorite = useCallback(async (hospitalId: string) => {
    const previous = preferences;
    const currentlyFavorite = previous.favoritos.includes(hospitalId);
    const optimisticFavorites = currentlyFavorite
      ? previous.favoritos.filter((id) => id !== hospitalId)
      : [...previous.favoritos, hospitalId];
    const optimistic = { ...previous, favoritos: optimisticFavorites };

    setPreferences(optimistic);
    setHospitals((current) => current.map((hospital) => ({ ...hospital, favorite: optimisticFavorites.includes(hospital.id) })));

    try {
      const { data } = await setFavorite(hospitalId, !currentlyFavorite);
      setPreferences(data);
      setHospitals((current) => current.map((hospital) => ({ ...hospital, favorite: data.favoritos.includes(hospital.id) })));
    } catch {
      // Rollback otimista.
      setPreferences(previous);
      setHospitals((current) => current.map((hospital) => ({ ...hospital, favorite: previous.favoritos.includes(hospital.id) })));
      setError("Não foi possível atualizar favoritos. A alteração foi desfeita.");
    }
  }, [preferences]);

  const applyPreferences = useCallback((data: Preferencias) => setPreferences(data), []);

  const setConvenio = useCallback(async (convenioId: string) => {
    const previous = preferences;
    try {
      const { data } = await updateCurrentUserConvenio(convenioId);
      applyPreferences(data);
    } catch {
      setPreferences(previous);
      setError("Não foi possível atualizar o convênio.");
      throw new Error("Não foi possível atualizar o convênio.");
    }
  }, [applyPreferences, preferences]);

  const clearConvenio = useCallback(async () => {
    const previous = preferences;
    try {
      const { data } = await clearCurrentUserConvenio();
      applyPreferences(data);
    } catch {
      setPreferences(previous);
      setError("Não foi possível remover o convênio.");
      throw new Error("Não foi possível remover o convênio.");
    }
  }, [applyPreferences, preferences]);

  const showLoading = useDelayedLoading(loading, 200, 400);

  const value = useMemo<HospitalContextValue>(() => ({
    hospitals,
    comments,
    convenios,
    preferences,
    favoriteIds: preferences.favoritos,
    loading,
    error,
    refresh,
    refreshComments,
    toggleFavorite,
    setConvenio,
    clearConvenio,
  }), [hospitals, comments, convenios, preferences, loading, error, refresh, refreshComments, toggleFavorite, setConvenio, clearConvenio]);

  return (
    <HospitalContext.Provider value={value}>
      {loading ? (showLoading ? <PageLoader message="Carregando hospitais..." onRetry={refresh} /> : null) : (children ?? <Outlet />)}
    </HospitalContext.Provider>
  );
}

export function useHospitals(): HospitalContextValue {
  const context = useContext(HospitalContext);
  if (context === undefined) throw new Error("useHospitals deve ser usado dentro de HospitalProvider.");
  return context;
}
