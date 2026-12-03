import s from "./HospitalCard.module.scss";
import { Heart, MapPin, Star, Phone } from "lucide-react";

interface Data {
  onOpen?: () => void;
  image: string;
  name: string;
  address: string;
  /** Ausente quando não há notas numéricas/assessment; não inventar rating. */
  rating?: number;
  reviewCount?: number;
  favorite: boolean;
  variant?: "default" | "profile" | "convenio";
  onReviewClick?: () => void;
  phone?: string | null;
  onToggleFavorite?: () => void;
}

function Rating({ rating, reviewCount }: { rating?: number; reviewCount?: number }) {
  return (
    <div className={s.rating}>
      <Star className={s.ratingStar} fill="currentColor" />
      {rating === undefined ? <p>Sem avaliações</p> : <p>{rating.toFixed(1)}</p>}
      {reviewCount !== undefined && <small>{reviewCount}</small>}
    </div>
  );
}

function callPhone(phone?: string | null) {
  if (phone) window.location.href = `tel:${phone.replace(/\D/g, "")}`;
}

export function HospitalCard({
  onReviewClick,
  onOpen,
  image,
  name,
  address,
  rating,
  reviewCount,
  favorite,
  variant,
  phone,
  onToggleFavorite,
}: Data) {
  if (variant === "convenio") {
    return (
      <article className={s.convenioCard}>
        <img src={image} alt={name} className={s.convenioImage} />
        <div className={s.convenioContent}>
          <h2>{onOpen ? <button type="button" className={s.convenioTitle} onClick={onOpen}>{name}</button> : name}</h2>
          <div className={s.convenioActions}>
            <Rating rating={rating} reviewCount={reviewCount} />
            <button type="button" className={s.callButton} disabled={!phone} onClick={() => callPhone(phone)}><Phone size={18} />Ligar</button>
            {/* TODO: API não oferece rota/trajeto nem ação própria de avaliação neste card. */}
            {onReviewClick && <button type="button" onClick={onReviewClick}><Star size={18} />Avaliar</button>}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div
      className={`${variant === "profile" ? s.profileCard : s.card} ${onOpen ? s.clickable : ""}`}
      onClick={onOpen}
      tabIndex={onOpen ? 0 : undefined}
      role={onOpen ? "button" : undefined}
      onKeyDown={onOpen ? (event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onOpen();
        }
      } : undefined}
    >
      <img src={image} alt={name} className={s.img} />
      <div className={s.favorite}>
        <h1 className={s.favoriteText}>{name}</h1>
        <button type="button" aria-label={favorite ? `Remover ${name} dos favoritos` : `Favoritar ${name}`} aria-pressed={favorite}
          disabled={!onToggleFavorite} onClick={(event) => { event.stopPropagation(); onToggleFavorite?.(); }} className={s.favoriteIcon}>
          <Heart fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className={s.route}><MapPin className={s.mapPin} fill="red" /><p>{address}</p></div>
      <div className={s.infos}><Rating rating={rating} reviewCount={reviewCount} /></div>
      {variant === "profile" && (
        <div className={s.actions}>
          <button type="button" disabled={!phone} onClick={(event) => { event.stopPropagation(); callPhone(phone); }}>Ligar</button>
          {/* TODO: API não fornece horário/status/site/tempo de espera; blocos escondidos. */}
          {onReviewClick && <button type="button" onClick={(event) => { event.stopPropagation(); onReviewClick(); }}>Avaliar</button>}
        </div>
      )}
    </div>
  );
}
