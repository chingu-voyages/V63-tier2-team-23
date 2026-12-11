"use client";
import { type FormEvent, Suspense, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import { attendeeSelector } from "@/store/slice/attendee";
import { addAttendee } from "@/store/slice/attendee/actions";
import Button from "@/components/Button/Button";
import Field from "@/components/Field/Field";
import Feedback from "@/components/Feedback/Feedback";
import Text from "@/components/Text/Text";

type FieldErrors = {
  name: string | null;
  email: string | null;
};

function AddAttendeeContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { addAttendeeStatus } = useSelector(attendeeSelector);

  const [errors, setErrors] = useState<FieldErrors>({
    name: null,
    email: null,
  });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const name = (formData.get("name") as string)?.trim() ?? "";
    const email = (formData.get("email") as string)?.trim() ?? "";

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
        }),
      ).unwrap();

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
        className="flex flex-col gap-6 rounded-large border border-outline-variant bg-surface p-6 tablet:p-8"
      >
        <div className="flex flex-col gap-2">
          <Field
            id="name"
            name="name"
            type="text"
            label="Name"
            placeholder="Sam Okafor"
            className="w-full"
            error={Boolean(errors.name)}
            required
          />
          {errors.name && (
            <Text type="caption" className="text-error">
              {errors.name}
            </Text>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Field
            id="email"
            name="email"
            type="email"
            label="Email (optional)"
            placeholder="sam@example.com"
            className="w-full"
            required={false}
            error={Boolean(errors.email)}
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

export default function AddAttendeePage() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <Feedback type="loading" message="Loading form..." />
        </div>
      }
    >
      <AddAttendeeContent />
    </Suspense>
  );
}
