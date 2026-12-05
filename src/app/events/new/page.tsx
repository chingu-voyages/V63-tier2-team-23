"use client";
import { AppDispatch } from "@/store";
import { authSelector } from "@/store/slice/auth";
import { eventsSelector, CreateEvent } from "@/store/slice/event";
import { createEvent } from "@/store/slice/event/action";
import { SubmitEvent, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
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

export default function CreateEventPage() {
  const events = useSelector(eventsSelector);
  const { initialized, status } = useSelector(authSelector);
  const appDispatch = useDispatch<AppDispatch>();
  const [eventType, setEventType] = useState("Online");
  const [errors, setErrors] = useState<ErrorState>({
    capacity: null,
    date: null,
    description: null,
    end_time: null,
    linkOrLocation: null,
    start_time: null,
    title: null,
  });
  const router = useRouter();
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    if (!showDialog) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showDialog]);

  if (!initialized) {
    return null;
  }

  if (status === "unauthenticated") {
    router.replace("/login");
    return null;
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const keys = Array.from(form.keys());

    let errorExist = false;
    const keysToError = keys.reduce((aggregate, key) => {
      switch (key) {
        case "title":
          if (form.get(key)!.toString().length < 1) {
            errorExist = true;
            return {
              ...aggregate,
              title: "Enter an event title.",
            };
          } else {
            return {
              ...aggregate,
              title: null,
            };
          }
        case "description":
          if (form.get(key)!.toString().length < 1) {
            errorExist = true;
            return {
              ...aggregate,
              description: "Enter a description.",
            };
          } else {
            return {
              ...aggregate,
              description: null,
            };
          }
        case "event_date":
          if (form.get(key)!.toString().length < 1) {
            errorExist = true;
            return {
              ...aggregate,
              date: "Choose a date.",
            };
          } else {
            return {
              ...aggregate,
              date: null,
            };
          }
        case "start_time":
          if (form.get(key)!.toString().length < 1) {
            errorExist = true;
            return {
              ...aggregate,
              start_time: "Enter a start time.",
            };
          } else {
            return {
              ...aggregate,
              start_time: null,
            };
          }
        case "end_time":
          const startTime = form.get("start_time");
          const endTime = form.get("end_time");

          if (typeof endTime !== "string" || endTime.length === 0) {
            errorExist = true;
            return { ...aggregate, end_time: "Enter an end time." };
          } else if (
            typeof startTime === "string" &&
            startTime.length > 0 &&
            endTime <= startTime
          ) {
            errorExist = true;
            return { ...aggregate, end_time: "End time must be after start time." };
          }
        case "location":
        case "link":
          if (
            key === "link" &&
            !/^https?:\/\/(?:[\w-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#][^\s]*)?$/i.test(
              form.get(key)!.toString(),
            )
          ) {
            errorExist = true;
            return {
              ...aggregate,
              linkOrLocation: "Enter a valid URL, including http:// or https://.",
            };
          } else if (form.get(key)!.toString().length < 1) {
            errorExist = true;
            return {
              ...aggregate,
              linkOrLocation: `Enter a ${key === "link" ? "location" : "meeting link"}.`,
            };
          } else {
            return {
              ...aggregate,
              linkOrLocation: null,
            };
          }
        case "capacity":
          const capacity = form.get(key)!;
          if (capacity !== "" && Number(capacity) < 1) {
            errorExist = true;
            return {
              ...aggregate,
              capacity: "Enter a positive whole number.",
            };
          } else {
            return {
              ...aggregate,
              capacity: null,
            };
          }
        default:
          return { ...aggregate };
      }
    }, {} as ErrorState);
    setErrors(keysToError);
    if (errorExist) return;
    const payload: CreateEvent = {
      title: form.get("title")! as string,
      description: form.get("description")! as string,
      event_date: form.get("event_date")! as string,
      event_type: form.get("event_type")! === "Online" ? "online" : "in_person",
      start_time: form.get("start_time")! as string,
      end_time: form.get("end_time")! as string,
      meeting_link: form.get("link") as string | null,
      location: form.get("location") as string | null,
      capacity:
        (form.get("capacity") as string).length !== 0 ? Number(form.get("capacity")!) : null,
    };

    try {
      const createdEvent = await appDispatch(createEvent(payload)).unwrap();
      router.push(`/events/${createdEvent.id}`);
    } catch (error) {
      console.error("Failed to create event:", error);
    }
  }

  return (
    <>
      {showDialog &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-scrim">
            <ConfirmationDialog
              title="Discard unsaved changes"
              message="Your event has not been saved. Discard it and return to My events?"
              confirmLabel="Discard changes"
              cancelLabel="Keep editing"
              kind={"create"}
              onConfirmAction={() => {
                router.push("/events");
              }}
              onCancelAction={() => {
                setShowDialog(false);
              }}
            />
          </div>,
          document.querySelector("#dialog")!,
        )}
      <div className="min-h-screen bg-background">
        <header className="flex h-[90px] items-center justify-between border border-outline-variant bg-surface p-5">
          <Text type="subheadline" className="text-primary">
            event planner
          </Text>
          <div className="flex gap-2">
            <Button variant="text" className="text-on-surface-variant">
              My events
            </Button>
            <Button variant="text" className="text-on-surface-variant">
              Log out
            </Button>
          </div>
        </header>
        <main className="flex max-w-[1152px] flex-col gap-6 p-5 tablet:p-12 desktop:m-auto">
          <div className="flex flex-col gap-2">
            <Text type="caption" className="text-primary">
              MAKE IT HAPPEN
            </Text>
            <Text type="title" className="text-on-surface">
              Create event
            </Text>
            <Text type="body" className="text-on-surface-variant">
              All fields are required unless marked optional.
            </Text>
          </div>
          <form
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
                  placeholder="ex. Voyage demo night"
                  id={"title"}
                  name={"title"}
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
                  placeholder="Enter Description for AI Promo"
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
                  When & where
                </Text>
              </legend>
              <div className="flex flex-col gap-6 tablet:flex-row">
                <div className="flex flex-col gap-2 tablet:flex-1">
                  <Field label="Date" type="date" id="event_date" name="event_date" />
                  {errors.date && (
                    <Text type="caption" className="text-error">
                      {errors.date}
                    </Text>
                  )}
                </div>
                <div className="flex flex-col gap-2 tablet:flex-1">
                  <Field label="Start time" type="time" id="start_time" name="start_time" />
                  {errors.start_time && (
                    <Text type="caption" className="text-error">
                      {errors.start_time}
                    </Text>
                  )}
                </div>
                <div className="flex flex-col gap-2 tablet:flex-1">
                  <Field label="End time" type="time" id="end_time" name="end_time" />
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
                  setEventType(e.currentTarget.value);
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
                  id={eventType === "Online" ? "link" : "location"}
                  name={eventType === "Online" ? "link" : "location"}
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
                  className="tablet:w-45"
                  disabled={events.createEventStatus === "loading"}
                >
                  {events.createEventStatus === "loading" ? "Saving..." : "Create event"}
                </Button>
                <Button
                  variant="secondary"
                  className={`${events.createEventStatus === "loading" ? "hidden" : ""} tablet:w-45`}
                  onClick={() => setShowDialog(!showDialog)}
                  type="button"
                >
                  Cancel
                </Button>
              </div>
            </fieldset>
          </form>
        </main>
      </div>
    </>
  );
}
