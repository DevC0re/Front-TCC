import { Skeleton } from "../Skeleton";
import cardStyles from "../HospitalCard/HospitalCard.module.scss";
import s from "./HospitalCardSkeleton.module.scss";

interface HospitalCardSkeletonProps { variant?: "default" | "profile" | "convenio"; }

export function HospitalCardSkeleton({ variant = "default" }: HospitalCardSkeletonProps) {
  if (variant === "convenio") {
    return (
      <article className={`${cardStyles.convenioCard} ${s.convenio}`} aria-hidden="true">
        <Skeleton className={cardStyles.convenioImage} height="100px" />
        <div className={cardStyles.convenioContent}>
          <Skeleton height="24px" width="68%" />
          <div className={cardStyles.convenioActions}>
            <Skeleton height="22px" width="72px" />
            <Skeleton height="36px" width="88px" />
            <Skeleton height="36px" width="80px" />
            <Skeleton height="24px" width="82px" />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`${variant === "profile" ? cardStyles.profileCard : cardStyles.card} ${s.card}`} aria-hidden="true">
      <Skeleton className={cardStyles.img} height={variant === "profile" ? "280px" : "200px"} />
      <div className={cardStyles.favorite}>
        <Skeleton height="22px" width="68%" />
        <Skeleton className={cardStyles.favoriteIcon} width="28px" height="28px" shape="circle" />
      </div>
      <div className={cardStyles.route}><Skeleton width="24px" height="24px" shape="circle" /><Skeleton height="18px" width="72%" /></div>
      <div className={cardStyles.infos}>
        <Skeleton height="18px" width="96px" />
        <Skeleton height="20px" width="70px" />
        <Skeleton height="20px" width="72px" />
      </div>
      {variant === "profile" && <div className={cardStyles.actions}><Skeleton height="38px" width="100%" /><Skeleton height="38px" width="100%" /><Skeleton height="38px" width="100%" /></div>}
    </article>
  );
}
