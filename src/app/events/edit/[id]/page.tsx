"use client";
import { AppDispatch } from "@/store";
import { authSelector } from "@/store/slice/auth";
import { eventsSelector, UpdateEvent } from "@/store/slice/event";
import { getEventById, updateEvent } from "@/store/slice/event/action";
import { type FormEvent, Suspense, useRef, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useRouter } from "next/navigation";
import { createPortal } from "react-dom";

import Button from "@/components/Button/Button";
import Field from "@/components/Field/Field";
import Text from "@/components/Text/Text";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";

type ErrorState = {
  title: string | null;
  description: string | null;
  date: string | null;
  start_time: string | null;
  end_time: string | null;
  linkOrLocation: string | null;
  capacity: string | null;
};

type EventFormSnapshot = {
  title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  event_type: string;
  linkOrLocation: string;
  capacity: string;
};

function EditEventContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const appDispatch = useDispatch<AppDispatch>();
  const { initialized, status } = useSelector(authSelector);
  const { currentEvent, fetchCurrentEventStatus, updateEventStatus } = useSelector(eventsSelector);

  const [selectedEventType, setSelectedEventType] = useState<string | null>(null);
  const [descriptionInput, setDescriptionInput] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const initialValuesRef = useRef<EventFormSnapshot | null>(null);
  const [errors, setErrors] = useState<ErrorState>({
    capacity: null,
    date: null,
    description: null,
    end_time: null,
    linkOrLocation: null,
    start_time: null,
    title: null,
  });
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    if (initialized && status === "unauthenticated") {
      router.replace("/login");
    }
  }, [initialized, status, router]);

  useEffect(() => {
    if (initialized && status === "authenticated" && id) {
      appDispatch(getEventById({ id }));
    }
  }, [initialized, status, id, appDispatch]);

  useEffect(() => {
    if (currentEvent && currentEvent.id === id) {
      const initialType = currentEvent.event_type === "online" ? "Online" : "In-person";
      initialValuesRef.current = {
        title: currentEvent.title,
        description: currentEvent.description ?? "",
        event_date: currentEvent.event_date,
        start_time: currentEvent.start_time.slice(0, 5),
        end_time: currentEvent.end_time.slice(0, 5),
        event_type: initialType,
        linkOrLocation:
          currentEvent.event_type === "online"
            ? (currentEvent.meeting_link ?? "")
            : (currentEvent.location ?? ""),
        capacity: currentEvent.capacity !== null ? String(currentEvent.capacity) : "",
      };
    }
  }, [currentEvent, id]);

  useEffect(() => {
    if (!showDialog) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showDialog]);

  if (!initialized || status === "unauthenticated") {
    return null;
  }

  const isEventLoaded = currentEvent !== null && currentEvent.id === id;
  const eventType =
    selectedEventType ?? (currentEvent?.event_type === "online" ? "Online" : "In-person");

  const descriptionValue = descriptionInput ?? currentEvent?.description ?? "";

  function handleCancel() {
    if (!formRef.current || !initialValuesRef.current) {
      router.push(`/events/${id}`);
      return;
    }

    const formData = new FormData(formRef.current);
    const currentType = (formData.get("event_type") as string) ?? "";
    const currentLinkOrLocation =
      currentType === "Online"
        ? ((formData.get("link") as string) ?? "")
        : ((formData.get("location") as string) ?? "");

    const initial = initialValuesRef.current;
    const hasChanges =
      ((formData.get("title") as string) ?? "") !== initial.title ||
      ((formData.get("description") as string) ?? "") !== initial.description ||
      ((formData.get("event_date") as string) ?? "") !== initial.event_date ||
      ((formData.get("start_time") as string) ?? "").slice(0, 5) !== initial.start_time ||
      ((formData.get("end_time") as string) ?? "").slice(0, 5) !== initial.end_time ||
      currentType !== initial.event_type ||
      currentLinkOrLocation !== initial.linkOrLocation ||
      ((formData.get("capacity") as string) ?? "") !== initial.capacity;

    if (hasChanges) {
      setShowDialog(true);
    } else {
      router.push(`/events/${id}`);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const keys = Array.from(form.keys());

    let errorExist = false;
    const keysToError = keys.reduce((aggregate, key) => {
      switch (key) {
        case "title":
          if (form.get(key)!.toString().trim().length < 1) {
            errorExist = true;
            return { ...aggregate, title: "Enter an event title." };
          }
          return { ...aggregate, title: null };

        case "description":
          if (form.get(key)!.toString().trim().length < 1) {
            errorExist = true;
            return { ...aggregate, description: "Enter a description." };
          }
          return { ...aggregate, description: null };

        case "event_date":
          if (form.get(key)!.toString().length < 1) {
            errorExist = true;
            return { ...aggregate, date: "Choose a date." };
          }
          return { ...aggregate, date: null };

        case "start_time":
          if (form.get(key)!.toString().length < 1) {
            errorExist = true;
            return { ...aggregate, start_time: "Enter a start time." };
          }
          return { ...aggregate, start_time: null };

        case "end_time": {
          const startTime = form.get("start_time");
          const endTime = form.get("end_time");

          if (typeof endTime !== "string" || endTime.length === 0) {
            errorExist = true;
            return { ...aggregate, end_time: "Enter an end time." };
          }
          if (typeof startTime === "string" && startTime.length > 0 && endTime <= startTime) {
            errorExist = true;
            return { ...aggregate, end_time: "End time must be after start time." };
          }
          return { ...aggregate, end_time: null };
        }

        case "location":
        case "link": {
          const value = form.get(key)!.toString().trim();
          if (
            key === "link" &&
            !/^https?:\/\/(?:[\w-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#][^\s]*)?$/i.test(value)
          ) {
            errorExist = true;
            return {
              ...aggregate,
              linkOrLocation: "Enter a valid URL, including http:// or https://.",
            };
          }
          if (value.length < 1) {
            errorExist = true;
            return {
              ...aggregate,
              linkOrLocation: `Enter a ${key === "link" ? "meeting link" : "location"}.`,
            };
          }
          return { ...aggregate, linkOrLocation: null };
        }

        case "capacity": {
          const capacity = form.get(key)!.toString().trim();
          if (capacity !== "" && (!Number.isInteger(Number(capacity)) || Number(capacity) < 1)) {
            errorExist = true;
            return { ...aggregate, capacity: "Enter a positive whole number." };
          }
          return { ...aggregate, capacity: null };
        }

        default:
          return { ...aggregate };
      }
    }, {} as ErrorState);

    setErrors(keysToError);
    if (errorExist) return;

    const isOnline = form.get("event_type") === "Online";
    const capacityRaw = form.get("capacity") as string;

    const payload: UpdateEvent = {
      id,
      title: (form.get("title") as string).trim(),
      description: (form.get("description") as string).trim(),
      event_date: form.get("event_date") as string,
      event_type: isOnline ? "online" : "in_person",
      start_time: form.get("start_time") as string,
      end_time: form.get("end_time") as string,
      meeting_link: isOnline ? (form.get("link") as string).trim() : null,
      location: !isOnline ? (form.get("location") as string).trim() : null,
      capacity: capacityRaw.trim().length !== 0 ? Number(capacityRaw) : null,
    };

    try {
      await appDispatch(updateEvent(payload)).unwrap();
      router.push(`/events/${id}`);
    } catch (error) {
      console.error("Failed to update event:", error);
    }
  }
  return (
    <>
      {showDialog &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-scrim">
            <ConfirmationDialog
              title="Discard unsaved changes?"
              message="Your changes have not been saved. Discard them and return to the event?"
              confirmLabel="Discard changes"
              cancelLabel="Keep editing"
              kind="edit"
              onConfirmAction={() => {
                router.push(`/events/${id}`);
              }}
              onCancelAction={() => {
                setShowDialog(false);
              }}
            />
          </div>,
          document.querySelector("#dialog")!,
        )}
      <div className="min-h-screen bg-background">
        <header className="flex h-22.5 items-center justify-between border border-outline-variant bg-surface p-5">
          <Text type="subheadline" className="text-primary">
            event planner
          </Text>
          <div className="flex gap-2">
            <Button
              variant="text"
              type="button"
              className="text-on-surface-variant"
              onClick={() => router.push("/events")}
            >
              My events
            </Button>
            <Button variant="text" type="button" className="text-on-surface-variant">
              log out
            </Button>
          </div>
        </header>

        <main className="flex max-w-6xl flex-col gap-6 p-5 tablet:p-12 desktop:m-auto">
          <div className="flex flex-col gap-2">
            <Text type="caption" className="text-primary">
              UPDATE YOUR GATHERING
            </Text>
            <Text type="title" className="text-on-surface">
              Edit event
            </Text>
            <Text type="body" className="text-on-surface-variant">
              All fields are required unless marked optional.
            </Text>
          </div>
          {!isEventLoaded && fetchCurrentEventStatus === "loading" ? (
            <div className="rounded-large border border-outline-variant bg-surface p-8">
              <Text className="text-on-surface-variant" type="body">
                Loading event...
              </Text>
            </div>
          ) : !isEventLoaded ? (
            <div className="rounded-large border border-outline-variant bg-surface p-8">
              <Text className="text-error" type="body">
                Event not found.
              </Text>
            </div>
          ) : (
            <form
              ref={formRef}
              key={currentEvent.id}
              noValidate={true}
              onSubmit={handleSubmit}
              className="flex flex-col gap-6 tablet:rounded-large tablet:border tablet:border-outline-variant tablet:bg-surface tablet:p-8"
            >
              <fieldset className="flex flex-col items-stretch gap-6">
                <legend className="mb-6">
                  <Text type="subheadline" className="text-on-surface">
                    The basics
                  </Text>
                </legend>
                <div className="flex flex-col gap-2">
                  <Field
                    label="Title"
                    placeholder="Design & coffee"
                    name="title"
                    defaultValue={currentEvent.title}
                    error={Boolean(errors.title)}
                  />
                  {errors.title && (
                    <Text type="caption" className="text-error">
                      {errors.title}
                    </Text>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Field
                    id="description"
                    name="description"
                    label="Description"
                    type="textarea"
                    placeholder="A relaxed morning of design conversation and good coffee."
                    value={descriptionValue}
                    onChange={(e) => {
                      setDescriptionInput(e.currentTarget.value);
                    }}
                    error={Boolean(errors.description)}
                  />
                  {errors.description && (
                    <Text type="caption" className="text-error">
                      {errors.description}
                    </Text>
                  )}
                </div>
              </fieldset>
              <fieldset className="flex flex-col items-stretch gap-6">
                <legend className="mb-6">
                  <Text type="subheadline" className="text-on-surface">
                    When &amp; where
                  </Text>
                </legend>
                <div className="flex flex-col gap-6 tablet:flex-row">
                  <div className="flex flex-col gap-2 tablet:flex-1">
                    <Field
                      label="Date"
                      type="date"
                      id="event_date"
                      name="event_date"
                      defaultValue={currentEvent.event_date}
                      error={Boolean(errors.date)}
                    />
                    {errors.date && (
                      <Text type="caption" className="text-error">
                        {errors.date}
                      </Text>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 tablet:flex-1">
                    <Field
                      label="Start time"
                      type="time"
                      id="start_time"
                      name="start_time"
                      defaultValue={currentEvent.start_time.slice(0, 5)}
                      error={Boolean(errors.start_time)}
                    />
                    {errors.start_time && (
                      <Text type="caption" className="text-error">
                        {errors.start_time}
                      </Text>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 tablet:flex-1">
                    <Field
                      label="End time"
                      type="time"
                      id="end_time"
                      name="end_time"
                      defaultValue={currentEvent.end_time.slice(0, 5)}
                      error={Boolean(errors.end_time)}
                    />
                    {errors.end_time && (
                      <Text type="caption" className="text-error">
                        {errors.end_time}
                      </Text>
                    )}
                  </div>
                </div>
                <Field
                  value={eventType}
                  onChange={(e) => {
                    setSelectedEventType(e.currentTarget.value);
                  }}
                  label="Event type"
                  type="select"
                  id="event_type"
                  name="event_type"
                  options={["Online", "In-person"]}
                />
                <div className="flex flex-col gap-2">
                  <Field
                    label={eventType === "Online" ? "Meeting link" : "Location"}
                    id={eventType === "Online" ? "line" : "location"}
                    name={eventType === "Online" ? "link" : "location"}
                    defaultValue={
                      eventType === "Online"
                        ? (currentEvent.meeting_link ?? "")
                        : (currentEvent.location ?? "")
                    }
                    error={Boolean(errors.linkOrLocation)}
                  />
                  {errors.linkOrLocation && (
                    <Text type="caption" className="text-error">
                      {errors.linkOrLocation}
                    </Text>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Field
                    label="Capacity"
                    required={false}
                    type="number"
                    min="0"
                    id="capacity"
                    name="capacity"
                    defaultValue={currentEvent.capacity ?? ""}
                    error={Boolean(errors.capacity)}
                  />
                  {errors.capacity && (
                    <Text type="caption" className="text-error">
                      {errors.capacity}
                    </Text>
                  )}
                  <Text type="caption" className="text-on-surface-variant">
                    Leave blank if not set.
                  </Text>
                </div>
                <div className="flex flex-col justify-end gap-6 tablet:flex-row">
                  <Button
                    variant="primary"
                    type="submit"
                    className="tablet:w-45"
                    disabled={updateEventStatus === "loading"}
                  >
                    {updateEventStatus === "loading" ? "Saving..." : "Save changes"}
                  </Button>
                  <Button
                    variant="secondary"
                    className={`${updateEventStatus === "loading" ? "hidden" : ""} tablet:w-45`}
                    onClick={handleCancel}
                    type="button"
                  >
                    Cancel
                  </Button>
                </div>
              </fieldset>
            </form>
          )}
        </main>
      </div>
    </>
  );
}
export default function EditEventPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-6">
          <Text type="body" className="text-on-surface-variant">
            Loading event...
          </Text>
        </div>
      }
    >
      <EditEventContent />
    </Suspense>
  );
}
