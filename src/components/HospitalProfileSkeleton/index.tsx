import { HospitalCardSkeleton } from "../HospitalCardSkeleton";
import { Skeleton } from "../Skeleton";
import s from "./HospitalProfileSkeleton.module.scss";
import profileStyles from "../../pages/HospitalProfilePage/HospitalProfilePage.module.scss";

export function HospitalProfileSkeleton() {
  return (
    <div className={`${profileStyles.main} ${s.skeletonProfile}`} role="status" aria-busy="true" aria-live="polite" aria-label="Carregando hospital">
      <HospitalCardSkeleton variant="profile" />
      <div className={profileStyles.cardWrapper}>
        <div className={profileStyles.informationsBox}><Skeleton height="24px" width="150px" /><Skeleton height="18px" width="100%" /><Skeleton height="18px" width="88%" /><Skeleton height="18px" width="76%" /></div>
        <div className={profileStyles.agreementBox}><Skeleton height="24px" width="170px" /><Skeleton height="36px" width="120px" /><Skeleton height="36px" width="150px" /><Skeleton height="36px" width="110px" /></div>
      </div>
      <div className={profileStyles.specialtyBox}><Skeleton height="24px" width="190px" /><Skeleton height="36px" width="120px" /><Skeleton height="36px" width="150px" /></div>
      <div className={profileStyles.reviewSection}>
        <div className={s.reviewForm}><Skeleton height="24px" width="160px" /><Skeleton height="32px" width="82%" /><Skeleton height="120px" width="100%" /><Skeleton height="44px" width="100%" /></div>
        <div className={profileStyles.reviewsList}><Skeleton height="24px" width="150px" /><Skeleton height="88px" width="100%" /><Skeleton height="88px" width="100%" /></div>
      </div>
    </div>
  );
}
