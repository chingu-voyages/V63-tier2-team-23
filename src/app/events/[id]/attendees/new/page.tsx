"use client";
import { type FormEvent, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import type { Enums } from "@/types/database.types";
import { attendeeSelector } from "@/store/slice/attendee";
import { addAttendee } from "@/store/slice/attendee/actions";
import Button from "@/components/Button/Button";
import Text from "@/components/Text/Text";

type FieldErrors = {
  name: string | null;
  email: string | null;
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

export default function AddAttendeePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { addAttendeeStatus } = useSelector(attendeeSelector);
  const formRef = useRef<HTMLFormElement>(null);

  const [errors, setErrors] = useState<FieldErrors>({
    name: null,
    email: null,
  });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const name = (formData.get("name") as string)?.trim() ?? "";
    const email = (formData.get("email") as string)?.trim() ?? "";
    const location = (formData.get("location") as string)?.trim() ?? "";
    const ageRange = (formData.get("age_range") as string) ?? "";
    const industry = (formData.get("industry") as string) ?? "";
    const referralSource = (formData.get("referral_source") as string) ?? "";
    const firstTimeAttendee = formData.get("first_time_attendee") === "on";

    const nextErrors: FieldErrors = {
      name: null,
      email: null,
    };

    if (name.length === 0) {
      nextErrors.name = "Enter the attendee's name.";
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (email.length > 0 && !emailRegex.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email) {
      return;
    }

    try {
      await dispatch(
        addAttendee({
          event_id: id,
          name,
          email: email.length > 0 ? email : null,
          location: location.length > 0 ? location : null,
          age_range: ageRange ? (ageRange as Enums<"attendee_age_range">) : null,
          industry: industry ? (industry as Enums<"attendee_industry">) : null,
          referral_source: referralSource
            ? (referralSource as Enums<"attendee_referral_source">)
            : null,
          first_time_attendee: firstTimeAttendee,
        }),
      ).unwrap();

      formRef.current?.reset();
      router.push(`/events/${id}/attendees`);
    } catch (error) {
      console.error("Failed to add attendee:", error);
    }
  }

  return (
    <div className="flex max-w-190 flex-col gap-6">
      <Text type="title" className="text-on-surface">
        Add attendee
      </Text>

      <form
        noValidate
        onSubmit={handleSubmit}
        ref={formRef}
        className="flex flex-col gap-6 rounded-large border border-outline-variant bg-surface p-6 tablet:p-8"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="text-sm font-medium text-on-surface">
            Name <span className="text-error">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Sam Okafor"
            required
            className={`w-full rounded-medium border bg-surface px-3.5 py-2.5 text-on-surface placeholder:text-on-surface-variant focus:outline-2 focus:outline-outline ${
              errors.name ? "border-error" : "border-outline-variant"
            }`}
          />
          {errors.name && (
            <Text type="caption" className="text-error">
              {errors.name}
            </Text>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium text-on-surface">
            Email (optional)
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="sam@example.com"
            className={`w-full rounded-medium border bg-surface px-3.5 py-2.5 text-on-surface placeholder:text-on-surface-variant focus:outline-2 focus:outline-outline ${
              errors.email ? "border-error" : "border-outline-variant"
            }`}
          />
          {errors.email && (
            <Text type="caption" className="text-error">
              {errors.email}
            </Text>
          )}
          <Text type="caption" className="text-on-surface-variant">
            Registration ID is assigned when saved.
          </Text>
        </div>

        <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="referral_source" className="text-sm font-medium text-on-surface">
              How did you hear about us? (optional)
            </label>
            <select
              id="referral_source"
              name="referral_source"
              defaultValue=""
              className="w-full rounded-medium border border-outline-variant bg-surface px-3.5 py-2.5 text-on-surface focus:outline-2 focus:outline-outline"
            >
              <option value="">Select a source</option>
              {REFERRAL_SOURCE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="age_range" className="text-sm font-medium text-on-surface">
              Age range (optional)
            </label>
            <select
              id="age_range"
              name="age_range"
              defaultValue=""
              className="w-full rounded-medium border border-outline-variant bg-surface px-3.5 py-2.5 text-on-surface focus:outline-2 focus:outline-outline"
            >
              <option value="">Select age range</option>
              {AGE_RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="industry" className="text-sm font-medium text-on-surface">
              Industry (optional)
            </label>
            <select
              id="industry"
              name="industry"
              defaultValue=""
              className="w-full rounded-medium border border-outline-variant bg-surface px-3.5 py-2.5 text-on-surface focus:outline-2 focus:outline-outline"
            >
              <option value="">Select industry</option>
              {INDUSTRY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="location" className="text-sm font-medium text-on-surface">
              Location (optional)
            </label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="e.g. Lagos, Nigeria"
              className="w-full rounded-medium border border-outline-variant bg-surface px-3.5 py-2.5 text-on-surface placeholder:text-on-surface-variant focus:outline-2 focus:outline-outline"
            />
          </div>
        </div>

        <label
          htmlFor="first_time_attendee"
          className="text-sm flex cursor-pointer items-center gap-2.5 font-medium text-on-surface"
        >
          <input
            id="first_time_attendee"
            name="first_time_attendee"
            type="checkbox"
            className="h-4 w-4 rounded-small border border-outline-variant accent-primary"
          />
          First-time attendee
        </label>

        <div className="flex items-center gap-4">
          <Button variant="primary" type="submit" disabled={addAttendeeStatus === "loading"}>
            {addAttendeeStatus === "loading" ? "Saving..." : "Save attendee"}
          </Button>
          <Button
            variant="secondary"
            type="button"
            disabled={addAttendeeStatus === "loading"}
            onClick={() => router.push(`/events/${id}/attendees`)}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
