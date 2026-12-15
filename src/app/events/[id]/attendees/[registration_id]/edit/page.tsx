"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";

import type { AppDispatch } from "@/store";
import { getAttendeeByRegId, updateAttendee } from "@/store/slice/attendee/actions";
import type { Attendee } from "@/store/slice/attendee";

import Button from "@/components/Button/Button";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";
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

    const hasChanges = name !== attendee.name || email !== (attendee.email ?? "");

    if (hasChanges) {
      setShowDialog(true);
    } else {
      router.push(`/events/${id}/attendees`);
    }
  }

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
