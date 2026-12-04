import { Skeleton } from "../Skeleton";
import profileStyles from "../../pages/UserProfilePage/UserProfilePage.module.scss";
import s from "./UserProfileSkeleton.module.scss";

interface UserProfileSkeletonProps { sections?: boolean; }

export function UserProfileSkeleton({ sections = true }: UserProfileSkeletonProps) {
  return (
    <div className={s.skeletonWrap} role="status" aria-busy="true" aria-live="polite" aria-label="Carregando perfil">
      <div className={profileStyles.userCard}>
        <Skeleton className={s.avatar} width="72px" height="72px" shape="circle" />
        <div className={profileStyles.userInfos}><Skeleton height="24px" width="42%" /><Skeleton height="18px" width="64%" /></div>
      </div>
      <div className={profileStyles.editInfo}>
        <Skeleton height="22px" width="180px" />
        <div className={`${profileStyles.inputWrapper} ${s.fields}`}><Skeleton height="46px" /><Skeleton height="46px" /><Skeleton height="46px" /><Skeleton height="46px" /></div>
      </div>
      {sections && <>
        <div className={profileStyles.addressInfo}><Skeleton height="22px" width="160px" /><Skeleton height="88px" width="100%" /></div>
        <div className={profileStyles.agreementInfo}><Skeleton height="22px" width="150px" /><Skeleton height="42px" width="100%" /></div>
      </>}
    </div>
  );
}
