"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";

import type { AppDispatch } from "@/store";
import { getAttendeeByRegId, updateAttendee } from "@/store/slice/attendee/actions";
import type { Attendee } from "@/store/slice/attendee";

import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";
import Field from "@/components/Field/Field";
import Text from "@/components/Text/Text";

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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [nameError, setNameError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaveError("");
    setNameError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setNameError("Name is required.");
      return;
    }

    setSaving(true);

    try {
      await dispatch(
        updateAttendee({
          event_id: id,
          registration_id,
          name: trimmedName,
          email: trimmedEmail || null,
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

        <div>
          <Button
            variant="text"
            type="button"
            onClick={() => router.push(`/events/${id}/attendees`)}
          >
            Back to attendees
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="text"
          type="button"
          className="w-fit p-0!"
          onClick={() => router.push(`/events/${id}/attendees`)}
        >
          Back to attendees
        </Button>

        <Text type="headline">Edit attendee</Text>

        <Text type="body" className="text-on-surface-variant">
          Update the attendee&apos;s details below.
        </Text>
      </div>

      {saveError && <Feedback type="error" message={saveError} role="alert" />}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="registration_id">
            <Text type="label" className="text-on-surface">
              Registration ID
            </Text>
          </label>

          <input
            id="registration_id"
            name="registration_id"
            type="text"
            value={attendee.registration_id ?? registration_id}
            readOnly
            aria-readonly="true"
            className="w-full rounded-small border border-outline bg-surface-variant p-3 text-body text-on-surface-variant"
          />
        </div>

        <Field
          id="attendee-name"
          label="Name"
          name="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNameError("");
          }}
          error={Boolean(nameError)}
          required
        />

        {nameError && (
          <Text type="caption" className="text-error">
            {nameError}
          </Text>
        )}

        <Field
          id="attendee-email"
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required={false}
        />

        <div className="flex flex-wrap gap-3">
          <Button variant="primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>

          <Button
            variant="secondary"
            type="button"
            disabled={saving}
            onClick={() => router.push(`/events/${id}/attendees`)}
          >
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
