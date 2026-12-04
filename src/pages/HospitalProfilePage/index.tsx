import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import s from "./HospitalProfilePage.module.scss";
import { HospitalCard } from "../../components/HospitalCard";
import { Navbar } from "../../components/Navbar";
import { NotFoundPage } from "../NotFoundPage";
import { useHospitals } from "../../contexts/HospitalContext";
import { getHospitalById, hospitalRating, normalizeHospital, type Hospital } from "../../service/hospitalService";
import { commentsForHospital, createComment, deleteComment, ratingToAssessment, assessmentToRating, type Comment } from "../../service/commentService";
import { getCurrentUserId } from "../../service/tokenStorage";
import { HospitalProfileSkeleton } from "../../components/HospitalProfileSkeleton";
import { Spinner } from "../../components/Spinner";
import { useDelayedLoading } from "../../hooks/useDelayedLoading";

export function HospitalProfilePage() {
  const { id } = useParams();
  return <HospitalProfile key={id} hospitalId={id ?? ""} />;
}

function reviewRating(comment: Comment): number | null {
  const numeric = [comment.atendimento, comment.estrutura, comment.limpeza, comment.organizacao]
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 5);
  if (numeric.length > 0) return numeric.reduce((sum, value) => sum + value, 0) / numeric.length;
  return assessmentToRating(comment.assessment);
}

function HospitalProfile({ hospitalId }: { hospitalId: string }) {
  const { comments, convenios, favoriteIds, toggleFavorite, refreshComments, loading, error } = useHospitals();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [hospitalLoading, setHospitalLoading] = useState(true);
  const [hospitalError, setHospitalError] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const reviewSectionRef = useRef<HTMLDivElement>(null);
  const currentUserId = getCurrentUserId();
  const showSkeletons = useDelayedLoading(hospitalLoading || loading, 200, 400);

  function scrollToReview() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reviewSectionRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  useEffect(() => {
    let active = true;
    if (!hospitalId) return;

    async function loadHospital() {
      setHospitalLoading(true);
      setHospitalError("");
      try {
        const { data } = await getHospitalById(hospitalId);
        if (!active) return;
        const localComments = comments; // contexto; será recalculado abaixo com o GET /comments já carregado
        setHospital(normalizeHospital(data, localComments, convenios, favoriteIds));
      } catch {
        if (active) setHospitalError("Não foi possível carregar este hospital.");
      } finally {
        if (active) setHospitalLoading(false);
      }
    }

    void loadHospital();
    return () => { active = false; };
    // comments/convenios/favoriteIds são recalculados no render; não rebusca hospital a cada favorito.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hospitalId]);

  async function handleReviewSubmit() {
    if (!hospital || rating === 0 || reviewLoading) return;
    setReviewLoading(true);
    setReviewError("");
    try {
      await createComment({
        hospitaisId: hospital.id,
        assessment: ratingToAssessment(rating),
        comments: comment.trim().slice(0, 1000),
        // Sem UI separada para as 4 notas: repete a nota geral nas quatro.
        atendimento: rating,
        estrutura: rating,
        limpeza: rating,
        organizacao: rating,
      });
      setRating(0);
      setComment("");
      await refreshComments();
    } catch {
      setReviewError("Não foi possível publicar sua avaliação. Tente novamente.");
    } finally {
      setReviewLoading(false);
    }
  }

  async function handleDeleteReview(commentId: string) {
    setDeletingCommentId(commentId);
    setReviewError("");
    try {
      await deleteComment(commentId);
      await refreshComments();
    } catch {
      setReviewError("Não foi possível excluir sua avaliação. Tente novamente.");
    } finally {
      setDeletingCommentId(null);
    }
  }

  if (!hospitalId) return <NotFoundPage />;
  if (hospitalLoading || loading) return <div className={s.body}><Navbar />{showSkeletons ? <HospitalProfileSkeleton /> : null}</div>;
  if (hospitalError || error) return <div className={s.body}><Navbar /><p role="alert">{hospitalError || error}</p></div>;
  if (!hospital) return <NotFoundPage />;

  // Usa comentários mais recentes + hospital base para rating/convênios no render.
  const chosen = normalizeHospital(hospital, comments, convenios, favoriteIds);
  const displayedReviews = commentsForHospital(comments, hospitalId);
  const { rating: hospitalRatingValue, reviewCount } = hospitalRating(hospital.id, comments);

  return (
    <div className={s.body}>
      <Navbar />
      <div className={s.main}>
        <HospitalCard {...chosen} rating={hospitalRatingValue} reviewCount={reviewCount} variant="profile" onReviewClick={scrollToReview}
          favorite={favoriteIds.includes(chosen.id)} onToggleFavorite={() => toggleFavorite(chosen.id)} />
        <div className={s.cardWrapper}>
          <div className={s.informationsBox}>
            <h1>Informações</h1>
            {chosen.phone && <><h2>Telefone:</h2><p>{chosen.phone}</p></>}
            {chosen.cnpj && <><h2>CNPJ:</h2><p>{chosen.cnpj}</p></>}
            {chosen.email && <><h2>E-mail:</h2><p>{chosen.email}</p></>}
            {chosen.endereco && <><h2>Endereço:</h2><p>{chosen.address}</p></>}
            {/* TODO: API não fornece horário, status, site, tempo de espera ou tipo; blocos escondidos. */}
          </div>
          <div className={s.agreementBox}>
            <h1>Convênios aceitos</h1>
            {chosen.convenios.length > 0 ? chosen.convenios.map((convenio) => <p key={convenio.id}>{convenio.name}</p>) : <p>Nenhum convênio identificado.</p>}
          </div>
        </div>
        <div className={s.specialtyBox}>
          <h1>Especialidades avaliadas</h1>
          {chosen.specialties.length > 0 ? chosen.specialties.map((specialty) => <p key={specialty}>{specialty}</p>) : <p>Nenhuma especialidade informada.</p>}
        </div>

        <div ref={reviewSectionRef} className={s.reviewSection}>
          <div className={s.reviewForm}>
            <h1>Avaliar hospital</h1>
            <p className={s.reviewSubtitle}>Como foi sua experiência neste hospital?</p>
            <div className={s.stars}>
              {[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" aria-label={`${star} estrelas`} aria-pressed={star <= rating} className={s.starButton} onClick={() => setRating(star)}>{star <= rating ? "★" : "☆"}</button>)}
            </div>
            <textarea className={s.reviewTextarea} value={comment} maxLength={1000} onChange={(event) => setComment(event.target.value)} placeholder="Conte como foi sua experiência..." />
            {/* TODO: fotos em avaliações só se a etapa 0 confirmar endpoints; Swagger inacessível. */}
            {reviewError && <p role="alert">{reviewError}</p>}
            <button className={s.reviewSubmit} type="button" onClick={handleReviewSubmit} disabled={rating === 0 || reviewLoading} aria-busy={reviewLoading}>{reviewLoading && <Spinner size={14} />}{reviewLoading ? "Publicando..." : "Enviar avaliação"}</button>
          </div>
          <div className={s.reviewsList}>
            <h1>Avaliações</h1>
            {displayedReviews.length === 0 ? <div className={s.emptyReviews}><p>Ainda não existem avaliações para este hospital.</p><span>Seja o primeiro a compartilhar sua experiência.</span></div> : displayedReviews.map((review) => {
              const reviewRatingValue = reviewRating(review);
              return <div key={review.commentsId} className={s.reviewCard}>
                <div className={s.reviewHeader}>
                  <div><strong>{review.author ?? ""}</strong><div className={s.reviewStars}>{"★".repeat(Math.round(reviewRatingValue ?? 0))}{"☆".repeat(5 - Math.round(reviewRatingValue ?? 0))}</div></div>
                  <small>{new Date(review.date).toLocaleDateString("pt-BR")}</small>
                </div>
                {review.comment && <p className={s.reviewComment}>{review.comment}</p>}
                {/* reviewRating pode ser fracionário; stars usam inteiro arredondado. */}
                {currentUserId && review.usersId === currentUserId && <button type="button" disabled={deletingCommentId === review.commentsId} onClick={() => handleDeleteReview(review.commentsId)}>{deletingCommentId === review.commentsId ? "Excluindo..." : "Excluir minha avaliação"}</button>}
              </div>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
