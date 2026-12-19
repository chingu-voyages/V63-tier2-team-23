"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";

import type { AppDispatch } from "@/store";
import type { Enums } from "@/types/database.types";
import { getAttendeeByRegId, updateAttendee } from "@/store/slice/attendee/actions";
import type { Attendee } from "@/store/slice/attendee";

import Button from "@/components/Button/Button";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";
import Feedback from "@/components/Feedback/Feedback";
import Field from "@/components/Field/Field";
import Text from "@/components/Text/Text";

type EditFieldErrors = {
  name: string;
  email: string;
  referral_source: string;
  age_range: string;
  industry: string;
  location: string;
};

const AGE_RANGE_OPTIONS: { value: Enums<"attendee_age_range">; label: string }[] = [
  { value: "18_24", label: "18–24" },
  { value: "25_34", label: "25–34" },
  { value: "35_44", label: "35–44" },
  { value: "45_54", label: "45–54" },
  { value: "55_plus", label: "55+" },
];

const INDUSTRY_OPTIONS: { value: Enums<"attendee_industry">; label: string }[] = [
  { value: "technology", label: "Technology" },
  { value: "finance", label: "Finance" },
  { value: "healthcare", label: "Healthcare" },
  { value: "education", label: "Education" },
  { value: "media_marketing", label: "Media & Marketing" },
  { value: "retail", label: "Retail" },
  { value: "public_nonprofit", label: "Public & Nonprofit" },
  { value: "other", label: "Other" },
];

const REFERRAL_SOURCE_OPTIONS: { value: Enums<"attendee_referral_source">; label: string }[] = [
  { value: "email", label: "Email" },
  { value: "social_media", label: "Social media" },
  { value: "referral", label: "Referral" },
  { value: "website", label: "Website" },
  { value: "other", label: "Other" },
];

export default function EditAttendeePage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const { id, registration_id } = useParams<{
    id: string;
    registration_id: string;
  }>();

  const [attendee, setAttendee] = useState<Attendee | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [ageRange, setAgeRange] = useState<Enums<"attendee_age_range"> | "">("");
  const [industry, setIndustry] = useState<Enums<"attendee_industry"> | "">("");
  const [referralSource, setReferralSource] = useState<Enums<"attendee_referral_source"> | "">("");
  const [firstTimeAttendee, setFirstTimeAttendee] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<EditFieldErrors>({
    name: "",
    email: "",
    referral_source: "",
    age_range: "",
    industry: "",
    location: "",
  });
  const [retryCount, setRetryCount] = useState(0);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    let cancelled = false;

    dispatch(
      getAttendeeByRegId({
        event_id: id,
        registration_id,
      }),
    )
      .unwrap()
      .then((result) => {
        if (cancelled) return;

        setAttendee(result);
        setName(result.name);
        setEmail(result.email ?? "");
        setLocation(result.location ?? "");
        setAgeRange(result.age_range ?? "");
        setIndustry(result.industry ?? "");
        setReferralSource(result.referral_source ?? "");
        setFirstTimeAttendee(Boolean(result.first_time_attendee));
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setLoadError(error instanceof Error ? error.message : "Unable to load attendee details.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, id, registration_id, retryCount]);

  useEffect(() => {
    if (!showDialog) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showDialog]);

  function handleCancel() {
    if (!attendee) {
      router.push(`/events/${id}/attendees`);
      return;
    }

    const hasChanges =
      name !== attendee.name ||
      email !== (attendee.email ?? "") ||
      location !== (attendee.location ?? "") ||
      ageRange !== (attendee.age_range ?? "") ||
      industry !== (attendee.industry ?? "") ||
      referralSource !== (attendee.referral_source ?? "") ||
      firstTimeAttendee !== Boolean(attendee.first_time_attendee);

    if (hasChanges) {
      setShowDialog(true);
    } else {
      router.push(`/events/${id}/attendees`);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaveError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedLocation = location.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    const nextErrors: EditFieldErrors = {
      name: !trimmedName ? "Name is required." : "",
      email: !trimmedEmail
        ? "Email is required."
        : !emailRegex.test(trimmedEmail)
          ? "Enter a valid email address."
          : "",
      referral_source: !referralSource ? "Referral source is required." : "",
      age_range: !ageRange ? "Age range is required." : "",
      industry: !industry ? "Industry is required." : "",
      location: !trimmedLocation ? "Location is required." : "",
    };

    setFieldErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setSaving(true);

    try {
      await dispatch(
        updateAttendee({
          event_id: id,
          registration_id,
          name: trimmedName,
          email: trimmedEmail,
          location: trimmedLocation,
          age_range: ageRange as Enums<"attendee_age_range">,
          industry: industry as Enums<"attendee_industry">,
          referral_source: referralSource as Enums<"attendee_referral_source">,
          first_time_attendee: firstTimeAttendee,
        }),
      ).unwrap();

      router.push(`/events/${id}/attendees`);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save attendee changes.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Feedback type="loading" message="Loading attendee details..." />;
  }

  if (loadError || !attendee) {
    return (
      <section className="flex flex-col gap-4">
        <Feedback type="error" message={loadError || "Attendee could not be found."} role="alert" />

        <div>
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError("");
              setRetryCount((count) => count + 1);
            }}
          >
            Try again
          </Button>
        </div>
      </section>
    );
  }

  const rawRegistrationId = attendee.registration_id ?? registration_id;

  const formattedRegistrationId = rawRegistrationId.startsWith("REG-")
    ? rawRegistrationId
    : `REG-${rawRegistrationId}`;

  return (
    <>
      {showDialog &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-scrim">
            <ConfirmationDialog
              title="Discard unsaved changes?"
              message="Your changes have not been saved. Discard them and return to the attendees list?"
              confirmLabel="Discard changes"
              cancelLabel="Keep editing"
              kind="edit"
              onConfirmAction={() => {
                router.push(`/events/${id}/attendees`);
              }}
              onCancelAction={() => {
                setShowDialog(false);
              }}
            />
          </div>,
          document.querySelector("#dialog")!,
        )}

      <section className="flex w-full flex-col gap-6 desktop:max-w-[748px]">
        <Text type="headline">Edit attendee</Text>

        {saveError && <Feedback type="error" message={saveError} role="alert" />}

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 tablet:rounded-large tablet:border tablet:border-outline-variant tablet:bg-surface tablet:p-8"
        >
          <Field
            id="attendee-name"
            label="Name"
            name="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setFieldErrors((prev) => ({ ...prev, name: "" }));
            }}
            error={Boolean(fieldErrors.name)}
            required
          />

          {fieldErrors.name && (
            <Text type="caption" className="text-error">
              {fieldErrors.name}
            </Text>
          )}

          <Field
            id="attendee-email"
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((prev) => ({ ...prev, email: "" }));
            }}
            error={Boolean(fieldErrors.email)}
            required
          />

          {fieldErrors.email && (
            <Text type="caption" className="text-error">
              {fieldErrors.email}
            </Text>
          )}

          <div className="grid grid-cols-1 gap-5 tablet:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="attendee-referral-source"
                className="text-sm font-medium text-on-surface"
              >
                How did you hear about us? <span className="text-error">*</span>
              </label>
              <select
                id="attendee-referral-source"
                name="referral_source"
                value={referralSource}
                onChange={(event) => {
                  setReferralSource(event.target.value as Enums<"attendee_referral_source"> | "");
                  setFieldErrors((prev) => ({ ...prev, referral_source: "" }));
                }}
                required
                className={`w-full rounded-medium border bg-surface px-3.5 py-2.5 text-on-surface focus:outline-2 focus:outline-outline ${
                  fieldErrors.referral_source ? "border-error" : "border-outline-variant"
                }`}
              >
                <option value="">Select a source</option>
                {REFERRAL_SOURCE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldErrors.referral_source && (
                <Text type="caption" className="text-error">
                  {fieldErrors.referral_source}
                </Text>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="attendee-age-range" className="text-sm font-medium text-on-surface">
                Age range <span className="text-error">*</span>
              </label>
              <select
                id="attendee-age-range"
                name="age_range"
                value={ageRange}
                onChange={(event) => {
                  setAgeRange(event.target.value as Enums<"attendee_age_range"> | "");
                  setFieldErrors((prev) => ({ ...prev, age_range: "" }));
                }}
                required
                className={`w-full rounded-medium border bg-surface px-3.5 py-2.5 text-on-surface focus:outline-2 focus:outline-outline ${
                  fieldErrors.age_range ? "border-error" : "border-outline-variant"
                }`}
              >
                <option value="">Select age range</option>
                {AGE_RANGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldErrors.age_range && (
                <Text type="caption" className="text-error">
                  {fieldErrors.age_range}
                </Text>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="attendee-industry" className="text-sm font-medium text-on-surface">
                Industry <span className="text-error">*</span>
              </label>
              <select
                id="attendee-industry"
                name="industry"
                value={industry}
                onChange={(event) => {
                  setIndustry(event.target.value as Enums<"attendee_industry"> | "");
                  setFieldErrors((prev) => ({ ...prev, industry: "" }));
                }}
                required
                className={`w-full rounded-medium border bg-surface px-3.5 py-2.5 text-on-surface focus:outline-2 focus:outline-outline ${
                  fieldErrors.industry ? "border-error" : "border-outline-variant"
                }`}
              >
                <option value="">Select industry</option>
                {INDUSTRY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldErrors.industry && (
                <Text type="caption" className="text-error">
                  {fieldErrors.industry}
                </Text>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="attendee-location" className="text-sm font-medium text-on-surface">
                Location <span className="text-error">*</span>
              </label>
              <input
                id="attendee-location"
                name="location"
                type="text"
                placeholder="e.g. Lagos, Nigeria"
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, location: "" }));
                }}
                required
                className={`w-full rounded-medium border bg-surface px-3.5 py-2.5 text-on-surface placeholder:text-on-surface-variant focus:outline-2 focus:outline-outline ${
                  fieldErrors.location ? "border-error" : "border-outline-variant"
                }`}
              />
              {fieldErrors.location && (
                <Text type="caption" className="text-error">
                  {fieldErrors.location}
                </Text>
              )}
            </div>
          </div>

          <label
            htmlFor="attendee-first-time"
            className="text-sm flex items-center gap-2.5 font-medium text-on-surface"
          >
            <input
              id="attendee-first-time"
              name="first_time_attendee"
              type="checkbox"
              checked={firstTimeAttendee}
              onChange={(event) => setFirstTimeAttendee(event.target.checked)}
              className="h-4 w-4 rounded-small border border-outline-variant accent-primary"
            />
            First-time attendee
          </label>

          <Text type="caption" className="text-on-surface-variant">
            Registration ID: {formattedRegistrationId}
          </Text>

          <div className="flex flex-col gap-3 tablet:flex-row">
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </Button>

            <Button variant="secondary" type="button" disabled={saving} onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </section>
    </>
  );
}
