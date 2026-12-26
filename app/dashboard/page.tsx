import { useEffect, useMemo, useState } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { Checkbox } from "@/src/shared/ui/coss/checkbox";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/ui/coss/select";
import { Separator } from "@/src/shared/ui/coss/separator";
import {
  ArrowSquareOutIcon,
  FloppyDiskIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import { PatchProfileRequestSchema } from "@/app/schemas/api/auth/profile/patch";
import { toaster } from "@/src/shared/ui/toaster";
import { apiFetch } from "@/src/shared/api/api-client";
import {
  orttoTopicLabels,
  submitOrttoProfile,
} from "@/src/shared/lib/analytics/ortto";
import { parseAuthMe } from "@/app/lib/auth-me";
import type { ProfileConfig } from "@/app/schemas/api/profile/config";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import useAuthStore from "@/app/store/authStore";
import SettingsShell from "@/app/components/SettingsShell";
import { isProfileFieldRequired } from "@/app/config/profile-fields";
import { getSettingsFormSchema } from "@/app/dashboard/schema";
import RequirementHint from "@/app/components/RequirementHint";
import { TopicPills, toggleTopic } from "@/src/shared/ui/TopicPills";
import { ACCOUNT_DELETION_URL } from "@/app/dashboard/account-deletion";
import { followPreferredLocale, useTranslation } from "@/src/shared/lib/i18n";

/**
 * Every sector's "Other:" role. Choosing it relabels Job title as "Your role",
 * so the free text lands in job_title (the profile has no field of its own).
 */
const OTHER_ROLE = "other";

type ProfileFormState = {
  firstName: string;
  lastName: string;
  email: string;
  sector: string;
  role: string;
  jobTitle: string;
  company: string;
  country: string;
  expertise: string;
  preferredLanguage: string;
  topics: string[];
  receiveNewsEmails: boolean;
  helpTestFeatures: boolean;
};

export default function UserProfilePage() {
  const { t } = useTranslation();
  const isReady = useAuthGuard();
  const fieldRequired = isProfileFieldRequired;
  const schema = useMemo(() => getSettingsFormSchema(), []);
  const [config, setConfig] = useState<ProfileConfig | null>(null);
  const [form, setForm] = useState<ProfileFormState>({
    firstName: "",
    lastName: "",
    email: "",
    sector: "",
    role: "",
    jobTitle: "",
    company: "",
    country: "",
    expertise: "",
    preferredLanguage: "",
    topics: [],
    receiveNewsEmails: false,
    helpTestFeatures: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const isValid = useMemo(() => schema.safeParse(form).success, [schema, form]);

  useEffect(() => {
    const load = async () => {
      try {
        const [meRes, cfgRes] = await Promise.all([
          apiFetch("/api/auth/me", { cache: "no-store" }),
          apiFetch("/api/profile/config", { cache: "no-store" }),
        ]);
        if (cfgRes.ok) {
          const cfg: ProfileConfig = await cfgRes.json();
          setConfig(cfg);
        }
        if (meRes.ok) {
          const user = await meRes.json();
          setForm((p) => ({
            ...p,
            firstName: user?.firstName ?? p.firstName,
            lastName: user?.lastName ?? p.lastName,
            email: user?.email ?? p.email,
            sector: user?.sectorCode ?? p.sector,
            role: user?.roleCode ?? p.role,
            jobTitle: user?.jobTitle ?? p.jobTitle,
            company: user?.companyOrganization ?? p.company,
            country: user?.countryCode ?? p.country,
            expertise: user?.gisExpertiseLevel ?? p.expertise,
            preferredLanguage:
              p.preferredLanguage || (user?.preferredLanguageCode ?? ""),
            topics: Array.isArray(user?.topics) ? user.topics : p.topics,
            receiveNewsEmails: Boolean(
              user?.receiveNewsEmails ?? p.receiveNewsEmails
            ),
            helpTestFeatures: Boolean(
              user?.helpTestFeatures ?? p.helpTestFeatures
            ),
          }));
        }
      } catch {
        // ignore
      }
    };
    load();
  }, []);

  const sectors = useMemo(
    () =>
      config
        ? Object.entries(config.sectors).map(([value, label]) => ({
            label,
            value,
          }))
        : [],
    [config]
  );

  const roles = useMemo(() => {
    const roleMap = config?.sector_roles?.[form.sector] || {};
    return Object.entries(roleMap).map(([value, label]) => ({
      label,
      value,
    }));
  }, [config, form.sector]);

  // Clear role if not valid for current sector
  useEffect(() => {
    const valid = roles.some((i) => i.value === form.role);
    if (!valid && form.role) {
      setForm((p) => ({ ...p, role: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roles]);

  const expertises = useMemo(
    () =>
      config
        ? Object.entries(config.gis_expertise_levels).map(([value, label]) => ({
            label,
            value,
          }))
        : [],
    [config]
  );

  const countries = useMemo(
    () =>
      config
        ? Object.entries(config.countries).map(([value, label]) => ({
            label,
            value,
          }))
        : [],
    [config]
  );

  const languages = useMemo(
    () => [
      { label: "English", value: "en" },
      { label: "Français", value: "fr" },
      { label: "Español", value: "es" },
      { label: "Português", value: "pt" },
      { label: "Bahasa Indonesia", value: "id" },
    ],
    []
  );

  const handleSave = async () => {
    if (!isValid || isSaving) return;
    setIsSaving(true);
    try {
      // Validated against REQUIRED_PROFILE_FIELDS
      const validated = schema.parse(form);
      const payload = PatchProfileRequestSchema.parse({
        first_name: validated.firstName,
        last_name: validated.lastName,
        profile_description: undefined,
        sector_code: validated.sector || null,
        role_code: validated.role || null,
        job_title: validated.jobTitle || null,
        company_organization: validated.company || null,
        country_code: validated.country || null,
        preferred_language_code: validated.preferredLanguage || null,
        gis_expertise_level: validated.expertise || null,
        // Only send when there are selections; omit the key to avoid clearing inadvertently
        topics: validated.topics?.length ? validated.topics : undefined,
        receive_news_emails: form.receiveNewsEmails,
        help_test_features: form.helpTestFeatures,
        has_profile: true,
      });

      const previousLanguage = useAuthStore.getState().preferredLanguageCode;
      const res = await apiFetch(`/api/auth/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(`Failed to save profile (${res.status})`);
      }
      // This page is where "Complete your profile" leads, so the reminder
      // (menu item, in-chat asks) must stop without a reload.
      const { status } = parseAuthMe(await res.json());
      if (status) {
        useAuthStore.getState().setAuthStatus(status);
        followPreferredLocale(previousLanguage, status.preferredLanguageCode);
      }

      // Submit to Ortto directly from client (no secrets needed)
      await submitOrttoProfile({
        email: form.email,
        firstName: form.firstName,
        lastName: form.lastName,
        sector: form.sector,
        jobTitle: form.jobTitle,
        companyOrganization: form.company,
        countryCode: form.country,
        Topics: orttoTopicLabels(form.topics, config?.topics),
        receiveNewsEmails: form.receiveNewsEmails,
      });

      toaster.create({
        title: t("profile.saved.title"),
        description: t("profile.saved.description"),
        type: "success",
        duration: 3000,
      });
    } catch (err) {
      console.error(err);
      toaster.create({
        title: t("profile.saveFailed.title"),
        description: t("profile.saveFailed.description"),
        type: "error",
        duration: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isReady) return null;

  return (
    <SettingsShell activePath="/dashboard">
      <div className="mx-auto w-full max-w-4xl px-4 flex flex-col py-16">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8 flex-wrap">
          <div className="flex items-center gap-2 text-muted-foreground">
            <UserCircleIcon size={24} />
            <h1 className="text-2xl font-normal text-foreground">
              {t("account.profile")}
            </h1>
          </div>
          <Button
            className="mt-4 md:mt-0"
            size="sm"
            onClick={handleSave}
            loading={isSaving}
            disabled={!isValid || isSaving}
          >
            <FloppyDiskIcon />
            {t("profile.save")}
          </Button>
        </div>

        <p className="text-muted-foreground text-xs mb-6">
          <span className="text-red-500">*</span> {t("profile.required")}
        </p>

        {/* Form Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* First Name */}
          <div>
            <Field>
              <FieldLabel htmlFor="first-name">
                {t("profile.firstName")}
                <RequirementHint field="firstName" />
              </FieldLabel>
              <Input
                id="first-name"
                type="text"
                required={fieldRequired("firstName")}
                className="w-[320px]"
                value={form.firstName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, firstName: e.target.value }))
                }
              />
            </Field>
          </div>

          {/* Last Name */}
          <div>
            <Field>
              <FieldLabel htmlFor="last-name">
                {t("profile.lastName")}
                <RequirementHint field="lastName" />
              </FieldLabel>
              <Input
                id="last-name"
                type="text"
                required={fieldRequired("lastName")}
                className="w-[320px]"
                value={form.lastName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lastName: e.target.value }))
                }
              />
            </Field>
          </div>

          {/* Email Address */}
          <div>
            <Field>
              <FieldLabel htmlFor="email">
                {t("profile.email")}
                <RequirementHint field="email" />
              </FieldLabel>
              <Input
                id="email"
                type="email"
                required={fieldRequired("email")}
                className="w-[320px] read-only:bg-muted/40 read-only:text-muted-foreground read-only:cursor-not-allowed"
                value={form.email}
                readOnly
              />
            </Field>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Second Section of the Form */}
        <h2 className="text-xs text-muted-foreground font-normal mb-4">
          {t("profile.additional")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sector */}
          <div>
            <Field>
              <FieldLabel htmlFor="sector">
                {t("profile.sector")}
                <RequirementHint field="sector" />
              </FieldLabel>
              <Select
                value={form.sector || null}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, sector: v ?? "" }))
                }
              >
                <SelectTrigger id="sector" size="sm" className="w-[320px]">
                  <SelectValue placeholder={t("profile.sector.placeholder")}>
                    {(val) =>
                      sectors.find((s) => s.value === val)?.label ??
                      t("profile.sector.placeholder")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup>
                  {sectors.map((sector) => (
                    <SelectItem value={sector.value} key={sector.value}>
                      {sector.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
          </div>

          {/* Role */}
          <div>
            <Field>
              <FieldLabel htmlFor="role">
                {t("profile.role")}
                <RequirementHint field="role" />
              </FieldLabel>
              <Select
                disabled={!form.sector}
                value={form.role || null}
                onValueChange={(v) => setForm((p) => ({ ...p, role: v ?? "" }))}
              >
                <SelectTrigger
                  id="role"
                  size="sm"
                  className="w-[320px] data-disabled:bg-muted/40"
                >
                  <SelectValue placeholder={t("profile.role.placeholder")}>
                    {(val) =>
                      roles.find((r) => r.value === val)?.label ??
                      t("profile.role.placeholder")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup>
                  {roles.map((role) => (
                    <SelectItem value={role.value} key={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
          </div>

          {/* Job Title: asked as "Your role" when the role is Other */}
          <div>
            <Field>
              <FieldLabel htmlFor="job-title">
                {form.role === OTHER_ROLE
                  ? t("profile.yourRole")
                  : t("profile.jobTitle")}
                <RequirementHint field="jobTitle" />
              </FieldLabel>
              <Input
                id="job-title"
                type="text"
                required={fieldRequired("jobTitle")}
                className="w-[320px]"
                placeholder={
                  form.role === OTHER_ROLE
                    ? t("profile.yourRole.placeholder")
                    : undefined
                }
                value={form.jobTitle}
                onChange={(e) =>
                  setForm((p) => ({ ...p, jobTitle: e.target.value }))
                }
              />
            </Field>
          </div>

          {/* Company / Organization */}
          <div>
            <Field>
              <FieldLabel htmlFor="company">
                {t("profile.company")}
                <RequirementHint field="company" />
              </FieldLabel>
              <Input
                id="company"
                type="text"
                required={fieldRequired("company")}
                className="w-[320px]"
                value={form.company}
                onChange={(e) =>
                  setForm((p) => ({ ...p, company: e.target.value }))
                }
              />
            </Field>
          </div>

          {/* Country */}
          <div>
            <Field>
              <FieldLabel htmlFor="country">
                {t("profile.country")}
                <RequirementHint field="country" />
              </FieldLabel>
              <Select
                value={form.country || null}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, country: v ?? "" }))
                }
              >
                <SelectTrigger id="country" size="sm" className="w-[320px]">
                  <SelectValue placeholder={t("profile.country.placeholder")}>
                    {(val) =>
                      countries.find((c) => c.value === val)?.label ??
                      t("profile.country.placeholder")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup>
                  {countries.map((country) => (
                    <SelectItem value={country.value} key={country.value}>
                      {country.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
          </div>

          {/* Level of technical expertise */}
          <div>
            <Field>
              <FieldLabel htmlFor="expertise">
                {t("profile.expertise")}
                <RequirementHint field="expertise" />
              </FieldLabel>
              <Select
                value={form.expertise || null}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, expertise: v ?? "" }))
                }
              >
                <SelectTrigger id="expertise" size="sm" className="w-[320px]">
                  <SelectValue placeholder={t("profile.expertise.placeholder")}>
                    {(val) =>
                      expertises.find((e) => e.value === val)?.label ??
                      t("profile.expertise.placeholder")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup>
                  {expertises.map((expertise) => (
                    <SelectItem value={expertise.value} key={expertise.value}>
                      {expertise.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
          </div>

          {/* Preferred Language */}
          <div>
            <Field>
              <FieldLabel htmlFor="preferred-language">
                {t("profile.language")}
                <RequirementHint field="preferredLanguage" />
              </FieldLabel>
              <Select
                value={form.preferredLanguage || null}
                onValueChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    preferredLanguage: v ?? "",
                  }))
                }
              >
                <SelectTrigger
                  id="preferred-language"
                  size="sm"
                  className="w-[320px]"
                >
                  <SelectValue placeholder={t("profile.language.placeholder")}>
                    {(val) =>
                      languages.find((l) => l.value === val)?.label ??
                      t("profile.language.placeholder")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup>
                  {languages.map((lang) => (
                    <SelectItem value={lang.value} key={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
              <FieldDescription className="text-muted-foreground text-xs mt-1">
                {t("profile.language.note")}
              </FieldDescription>
            </Field>
          </div>

          {/* Topics (from profile) */}
          <div className="col-span-1 md:col-span-2">
            <Field>
              <FieldLabel>
                {t("profile.topics")}
                <RequirementHint field="topics" />
              </FieldLabel>
              <TopicPills
                className="pt-2"
                topics={config?.topics}
                selected={form.topics}
                onToggle={(code) =>
                  setForm((p) => ({
                    ...p,
                    topics: toggleTopic(p.topics, code),
                  }))
                }
              />
            </Field>
          </div>

          {/* Opt-in Checkboxes */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex flex-col gap-2 pt-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="receive-news"
                  checked={form.receiveNewsEmails}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({
                      ...p,
                      receiveNewsEmails: Boolean(checked),
                    }))
                  }
                />
                <label htmlFor="receive-news" className="text-sm">
                  {t("profile.news")}
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="help-test"
                  checked={form.helpTestFeatures}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({
                      ...p,
                      helpTestFeatures: Boolean(checked),
                    }))
                  }
                />
                <label htmlFor="help-test" className="text-sm">
                  {t("profile.testing")}
                </label>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Account deletion: a help-centre request, handled by the team */}
        <div className="flex flex-col gap-3 items-start">
          <h2 className="text-base font-semibold">
            {t("profile.delete.title")}
          </h2>
          <p className="text-muted-foreground text-sm max-w-[60ch]">
            {t("profile.delete.body")}
          </p>
          <Button
            size="sm"
            variant="destructive-outline"
            render={
              <a
                href={ACCOUNT_DELETION_URL}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <ArrowSquareOutIcon />
            {t("profile.delete.action")}
          </Button>
        </div>
      </div>
    </SettingsShell>
  );
}
