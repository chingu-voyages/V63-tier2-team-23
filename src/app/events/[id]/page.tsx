"use client";
import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";
import { useEffect, useState, useTransition } from "react";
import { deleteEvent } from "@/store/slice/event/action";
import { eventsSelector } from "@/store/slice/event";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/store";
import { formatTime, formatDate } from "@/utils/datetime";
import { createPortal } from "react-dom";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";
import { useRouter, useParams } from "next/navigation";

export default function EventDetailPage() {
  const dispatch = useDispatch<AppDispatch>();
  const events = useSelector(eventsSelector);
  const [showDialog, setShowDialog] = useState(false);
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [isNavigatingToEdit, startEditNavigation] = useTransition();

  useEffect(() => {
    if (!showDialog) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showDialog]);

  if (!events.currentEvent) {
    return null;
  }

  return (
    <>
      {showDialog &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-scrim">
            <ConfirmationDialog
              title="Delete this event?"
              message={`${events.currentEvent.title} will be permanently deleted. This action cannot be undone.`}
              confirmLabel="Delete event"
              cancelLabel="Keep event"
              kind="delete"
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

      <div className="flex flex-col gap-6">
        <Feedback className="hidden" type="success" message="Event created." />
        <div className="flex flex-col gap-6 desktop:flex-row desktop:items-center desktop:justify-between">
          <div className="flex flex-col gap-1">
            <Text type="caption" className="text-primary">
              {events.currentEvent.event_type === "in_person" ? "IN-PERSON EVENT" : "ONLINE EVENT"}
            </Text>
          </div>
          <div className="flex gap-3 desktop:w-96">
            <Button
              variant="primary"
              disabled={isNavigatingToEdit}
              className="max-w-45 flex-1 desktop:self-center"
              onClick={() => {
                startEditNavigation(() => {
                  router.push(`/events/edit/${id}`);
                });
              }}
            >
              {isNavigatingToEdit ? "Editing..." : "Edit event"}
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

        <div className="flex flex-col gap-6 desktop:flex-row desktop:items-start">
          <div className="flex flex-col gap-6 rounded-large bg-surface p-6 desktop:w-[640px]">
            <Text type="headline" className="text-on-surface">
              About this event
            </Text>
            <Text type="body" className="text-on-surface-variant">
              {events.currentEvent.description}
            </Text>
            <div className="flex flex-col gap-2">
              <Text type="caption" className="text-on-surface-variant">
                {events.currentEvent.event_type === "in_person" ? "Location" : "Meeting Link"}
              </Text>
              {events.currentEvent.event_type === "in_person" && (
                <Text type="body" className="text-primary">
                  {events.currentEvent.location}
                </Text>
              )}
              {events.currentEvent.event_type === "online" && (
                <a href={`${events.currentEvent.meeting_link}`} target="_blank" rel="noreferrer">
                  <Text type="body" className="text-on-surface">
                    {events.currentEvent.meeting_link}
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
                {formatDate(events.currentEvent.event_date)}
              </Text>
            </div>
            <div className="flex flex-col gap-2">
              <Text type="caption" className="text-on-surface-variant">
                Time
              </Text>
              <Text type="body" className="text-on-surface">
                {formatTime(events.currentEvent.start_time)}-
                {formatTime(events.currentEvent.end_time)}
              </Text>
            </div>
            <div className="flex flex-col gap-2">
              <Text type="caption" className="text-on-surface-variant">
                Event type
              </Text>
              <Text type="body" className="text-on-surface">
                {events.currentEvent.event_type === "in_person" ? "In-person" : "Online"}
              </Text>
            </div>
            <div className="flex flex-col gap-2">
              <Text type="caption" className="text-on-surface-variant">
                Capacity
              </Text>
              <Text type="body" className="text-on-surface">
                {events.currentEvent.capacity !== null ? events.currentEvent.capacity : "Unlimited"}
              </Text>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
