import {
  isProfileFieldRequired,
  type ProfileFieldKey,
} from "@/app/config/profile-fields";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * The requirement marker shown beside a field's label: a red asterisk when the
 * field is required, a quiet italic "(Optional)" when it is not.
 */
export default function RequirementHint({ field }: { field: ProfileFieldKey }) {
  if (isProfileFieldRequired(field)) {
    return <span className="ml-1 text-red-500">*</span>;
  }

  return <OptionalMarker />;
}

/** The "(Optional)" after a field's label, for fields outside REQUIRED_PROFILE_FIELDS. */
export function OptionalMarker() {
  const { t } = useTranslation();
  return (
    <span className="ml-1 text-xs italic text-muted-foreground">
      {t("profile.optional")}
    </span>
  );
}
