"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import { eventsSelector } from "@/store/slice/event";
import { attendeeSelector, type Attendee } from "@/store/slice/attendee";
import { getAttendees, updateAttendee } from "@/store/slice/attendee/actions";
import { formatTime } from "@/utils/datetime";
import Button from "@/components/Button/Button";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";
import Feedback from "@/components/Feedback/Feedback";
import Text from "@/components/Text/Text";

type BannerState = {
  type: "success" | "error";
  message: string;
} | null;

function formatCheckInTime(isoString: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return formatTime(isoString);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

export default function CheckInPage() {
  const { id: eventId } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { currentEvent } = useSelector(eventsSelector);
  const { attendees, getAttendeesStatus } = useSelector(attendeeSelector);

  const [searchQuery, setSearchQuery] = useState("");
  const [banner, setBanner] = useState<BannerState>(null);
  const [failedRegId, setFailedRegId] = useState<string | null>(null);
  const [pendingRegId, setPendingRegId] = useState<string | null>(null);
  const [undoTarget, setUndoTarget] = useState<Attendee | null>(null);

  useEffect(() => {
    if (eventId) {
      dispatch(getAttendees({ event_id: eventId }));
    }
  }, [eventId, dispatch]);

  useEffect(() => {
    if (!undoTarget) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [undoTarget]);

  const isEventEnded = currentEvent
    ? new Date(`${currentEvent.event_date}T${currentEvent.end_time}`) < new Date()
    : false;

  const activeAttendees = attendees.filter((a) => a.status !== "cancelled");
  const checkedInCount = activeAttendees.filter((a) => Boolean(a.checked_in_at)).length;
  const totalRegistered = activeAttendees.length;
  const percentage =
    totalRegistered > 0 ? Math.round((checkedInCount / totalRegistered) * 100) : null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAttendees =
    normalizedQuery === ""
      ? attendees
      : attendees.filter((attendee) => {
          const matchesName = attendee.name.toLowerCase().includes(normalizedQuery);
          const regId = String(attendee.registration_id ?? "").toLowerCase();
          const matchesRegId =
            regId.includes(normalizedQuery) || `reg-${regId}`.includes(normalizedQuery);
          return matchesName || matchesRegId;
        });

  async function handleCheckIn(attendee: Attendee) {
    if (!attendee.registration_id || isEventEnded) return;

    if (attendee.checked_in_at) {
      setBanner({
        type: "success",
        message: `Already checked in at ${formatCheckInTime(attendee.checked_in_at)}. No second check-in was added.`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    setPendingRegId(attendee.registration_id);
    setFailedRegId(null);

    try {
      await dispatch(
        updateAttendee({
          event_id: eventId,
          registration_id: attendee.registration_id,
          status: "registered",
          checked_in_at: nowIso,
        }),
      ).unwrap();

      setBanner({
        type: "success",
        message: `${attendee.name} checked in at ${formatCheckInTime(nowIso)}.`,
      });
    } catch {
      setFailedRegId(attendee.registration_id);
      setBanner({
        type: "error",
        message: "Check-in wasn't saved. The counter is unchanged. Try again.",
      });
    } finally {
      setPendingRegId(null);
    }
  }

  async function handleConfirmUndo() {
    if (!undoTarget?.registration_id) return;

    const targetRegId = undoTarget.registration_id;
    setUndoTarget(null);
    setPendingRegId(targetRegId);
    setFailedRegId(null);

    try {
      await dispatch(
        updateAttendee({
          event_id: eventId,
          registration_id: targetRegId,
          status: "registered",
          checked_in_at: null,
        }),
      ).unwrap();

      setBanner(null);
    } catch {
      setBanner({
        type: "error",
        message: "Undo wasn't saved. The counter is unchanged. Try again.",
      });
    } finally {
      setPendingRegId(null);
    }
  }

  return (
    <>
      {undoTarget &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-scrim">
            <ConfirmationDialog
              title="Undo this check-in?"
              message={`${undoTarget.name} will return to Not checked in. The check-in counter will decrease by one.`}
              confirmLabel="Undo check-in"
              cancelLabel="Keep checked in"
              kind="delete"
              onConfirmAction={handleConfirmUndo}
              onCancelAction={() => setUndoTarget(null)}
            />
          </div>,
          document.querySelector("#dialog")!,
        )}

      <div className="flex flex-col gap-5">
        <Text type="title" className="text-on-surface">
          Check-in
        </Text>

        {/* Event Ended Read-Only Banner */}
        {isEventEnded && (
          <div className="flex flex-col gap-3">
            <Feedback type="success" message="This event has ended. Check-in is read-only." />
            <div>
              <Button
                variant="primary"
                type="button"
                onClick={() => router.push(`/events/${eventId}/results`)}
              >
                View results
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1 rounded-large border border-outline-variant bg-primary/15 p-5">
          <Text type="subheadline" className="text-primary">
            {totalRegistered > 0
              ? `${checkedInCount} of ${totalRegistered} registered · ${percentage}%`
              : "0 of 0 registered · —"}
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            {currentEvent?.capacity !== null && currentEvent?.capacity !== undefined
              ? `Capacity · ${currentEvent.capacity} people`
              : "Capacity · Not set"}
          </Text>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="checkin-search" className="text-sm font-medium text-on-surface">
            Search by name or registration ID
          </label>
          <input
            id="checkin-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Name or registration ID"
            className="w-full rounded-medium border border-outline bg-surface p-3 text-body text-on-surface placeholder:text-on-surface-variant focus:outline-2 focus:outline-primary"
          />
          {searchQuery.trim().length > 0 && (
            <div>
              <Button variant="secondary" type="button" onClick={() => setSearchQuery("")}>
                Clear search
              </Button>
            </div>
          )}
        </div>

        {/* Status / Error Feedback Banner */}
        {banner && <Feedback type={banner.type} message={banner.message} />}

        {/* Loading State */}
        {getAttendeesStatus === "loading" && (
          <Feedback type="loading" message="Loading attendees..." />
        )}

        {/* Load Error State */}
        {getAttendeesStatus === "failed" && (
          <div className="flex flex-col gap-3">
            <Feedback type="error" message="Couldn't load attendees. Please try again." />
            <div>
              <Button
                variant="secondary"
                type="button"
                onClick={() => dispatch(getAttendees({ event_id: eventId }))}
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {getAttendeesStatus === "succeeded" && attendees.length === 0 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-6">
              <Text type="subheadline" className="text-on-surface">
                No attendees to check in
              </Text>
              <Text type="body" className="text-on-surface-variant">
                Add attendees from the Attendees tab first.
              </Text>
              <Text type="caption" className="text-on-surface-variant">
                0 registered
              </Text>
            </div>
            <div>
              <Button
                variant="primary"
                type="button"
                onClick={() => router.push(`/events/${eventId}/attendees`)}
              >
                Go to attendees
              </Button>
            </div>
          </div>
        )}
        {/* No Search Matches State */}
        {getAttendeesStatus === "succeeded" &&
          attendees.length > 0 &&
          filteredAttendees.length === 0 && (
            <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-6">
              <Text type="subheadline" className="text-on-surface">
                No attendees found
              </Text>
              <Text type="body" className="text-on-surface-variant">
                No matches for &ldquo;{searchQuery.trim()}&rdquo;. Try a name or registration ID.
              </Text>
              <Text type="caption" className="text-on-surface-variant">
                0 results
              </Text>
            </div>
          )}

        {getAttendeesStatus === "succeeded" &&
          filteredAttendees.map((attendee) => {
            const isCancelled = attendee.status === "cancelled";
            const isCheckedIn = !isCancelled && Boolean(attendee.checked_in_at);
            const isRowPending = pendingRegId === attendee.registration_id;
            const isRowFailed = failedRegId === attendee.registration_id;

            return (
              <div
                key={attendee.registration_id}
                className="flex flex-col justify-between gap-4 rounded-large border border-outline-variant bg-surface p-6 tablet:flex-row tablet:items-center"
              >
                <div className="flex flex-col gap-2">
                  <Text type="subheadline" className="text-on-surface">
                    {attendee.name}
                  </Text>
                  <Text type="caption" className="text-on-surface-variant">
                    REG-{attendee.registration_id}
                  </Text>
                  {isCancelled ? (
                    <span className="self-start rounded-small bg-surface-variant px-2.5 py-1 text-caption text-on-surface-variant">
                      × Cancelled · Check-in unavailable
                    </span>
                  ) : isCheckedIn ? (
                    <span className="self-start rounded-small bg-primary/15 px-2.5 py-1 text-caption text-primary">
                      ✓ Checked in {formatCheckInTime(attendee.checked_in_at)}
                    </span>
                  ) : (
                    <span className="self-start rounded-small bg-surface-variant px-2.5 py-1 text-caption text-on-surface-variant">
                      ○ Not checked in
                    </span>
                  )}
                </div>

                {!isCancelled && !isEventEnded && (
                  <div className="flex items-center gap-3">
                    {isCheckedIn ? (
                      <Button
                        variant="secondary"
                        type="button"
                        disabled={isRowPending}
                        onClick={() => setUndoTarget(attendee)}
                      >
                        {isRowPending ? "Updating..." : "Undo"}
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        type="button"
                        className="tablet:min-w-44"
                        disabled={isRowPending}
                        onClick={() => handleCheckIn(attendee)}
                      >
                        {isRowPending
                          ? "Checking in..."
                          : isRowFailed
                            ? "Retry check-in"
                            : "Check in"}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </>
  );
}
