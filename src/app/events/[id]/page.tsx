"use client";
import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";
import { notFound } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getEventById, deleteEvent } from "@/store/slice/event/action";
import { eventsSelector, clearCurrentEvent } from "@/store/slice/event";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/store";
import { formatTime, formatDate } from "@/utils/datetime";
import { createPortal } from "react-dom";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";
import { useRouter, useParams } from "next/navigation";
import { authSelector } from "@/store/slice/auth";

export default function EventDetailPage() {
  const dispatch = useDispatch<AppDispatch>();
  const events = useSelector(eventsSelector);
  const [showDialog, setShowDialog] = useState(false);
  const router = useRouter();
  const { initialized, status } = useSelector(authSelector);
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    if (!showDialog) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showDialog]);

  useEffect(() => {
    dispatch(getEventById({ id }));

    return () => {
      dispatch(clearCurrentEvent());
    };
  }, [id, dispatch]);

  if (!initialized) {
    return null;
  }

  if (status === "unauthenticated") {
    router.replace("/login");
    return null;
  }

  if (events.fetchCurrentEventStatus === "failed") {
    notFound();
  }

  return (
    <>
      {showDialog &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-scrim">
            <ConfirmationDialog
              title="Delete this event?"
              message={`${events.currentEvent?.title} will be permanently deleted. This action cannot be undone.`}
              confirmLabel="Delete event"
              cancelLabel="Keep event"
              kind={"delete"}
              onConfirmAction={async () => {
                await dispatch(deleteEvent({ id }));
                router.replace("/events");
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
        {["idle", "loading"].includes(events.fetchCurrentEventStatus) && (
          <main className="mx-auto flex max-w-[1152px] flex-col gap-6 p-6 tablet:p-12">
            <Feedback type="loading" message="Loading event..." />
          </main>
        )}
        {events.fetchCurrentEventStatus === "succeeded" && (
          <main className="mx-auto flex max-w-[1152px] flex-col gap-6 p-6 tablet:p-12">
            <Link href="/events">
              <Text type="label" className="text-primary">
                ← My events
              </Text>
            </Link>
            <Feedback className="hidden" type="success" message="Event created." />
            <div className="flex flex-col gap-6 desktop:w-[1104px] desktop:flex-row desktop:items-center desktop:justify-between">
              <div className="flex flex-col gap-2">
                <Text type="caption" className="text-primary">
                  {events.currentEvent?.event_type === "in_person"
                    ? "IN-PERSON EVENT"
                    : "ONLINE EVENT"}
                </Text>
                <Text type="title" className="text-on-surface">
                  {events.currentEvent?.title}
                </Text>
              </div>
              <div className="flex gap-3 desktop:w-96">
                <Button
                  variant="primary"
                  className="max-w-45 flex-1 desktop:self-center"
                  onClick={() => {
                    router.push(`/events/edit/${id}`);
                  }}
                >
                  Edit event
                </Button>
                <Button
                  variant="secondary"
                  className="max-w-45 flex-1 desktop:self-center"
                  onClick={() => {
                    setShowDialog(true);
                  }}
                >
                  Delete event
                </Button>
              </div>
            </div>
            <div className="flex flex-col gap-6 desktop:w-[1104px] desktop:flex-row desktop:items-start">
              <div className="flex flex-col gap-6 rounded-large bg-surface p-6 desktop:w-[640px]">
                <Text type="headline" className="text-on-surface">
                  About this event
                </Text>
                <Text type="body" className="text-on-surface-variant">
                  {events.currentEvent?.description}
                </Text>
                <div className="flex flex-col gap-2">
                  <Text type="caption" className="text-on-surface-variant">
                    {events.currentEvent?.event_type === "in_person" ? "Location" : "Meeting Link"}
                  </Text>
                  {events.currentEvent?.event_type === "in_person" && (
                    <Text type="body" className="text-primary">
                      {events.currentEvent?.location}
                    </Text>
                  )}
                  {events.currentEvent?.event_type === "online" && (
                    // External link
                    <a href={`${events.currentEvent?.meeting_link}`} target="_blank">
                      <Text type="body" className="text-on-surface">
                        {events.currentEvent?.meeting_link}
                      </Text>
                    </a>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-6 rounded-large bg-surface p-6 desktop:flex-1">
                <Text type="headline" className="text-on-surface">
                  At a glance
                </Text>
                <div className="flex flex-col gap-2">
                  <Text type="caption" className="text-on-surface-variant">
                    Date
                  </Text>
                  <Text type="body" className="text-on-surface">
                    {formatDate(events.currentEvent!.event_date)}
                  </Text>
                </div>
                <div className="flex flex-col gap-2">
                  <Text type="caption" className="text-on-surface-variant">
                    Time
                  </Text>
                  <Text type="body" className="text-on-surface">
                    {formatTime(events.currentEvent!.start_time)}-
                    {formatTime(events.currentEvent!.end_time)}
                  </Text>
                </div>
                <div className="flex flex-col gap-2">
                  <Text type="caption" className="text-on-surface-variant">
                    Event type
                  </Text>
                  <Text type="body" className="text-on-surface">
                    {events.currentEvent?.event_type === "in_person" ? "In-person" : "Online"}
                  </Text>
                </div>
                <div className="flex flex-col gap-2">
                  <Text type="caption" className="text-on-surface-variant">
                    Capacity
                  </Text>
                  <Text type="body" className="text-on-surface">
                    {events.currentEvent?.capacity !== null
                      ? `${events.currentEvent?.capacity} People`
                      : "nil"}
                  </Text>
                </div>
              </div>
            </div>
          </main>
        )}
      </div>
    </>
  );
}
