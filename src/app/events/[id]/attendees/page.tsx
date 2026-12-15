"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useRouter } from "next/navigation";

import { AppDispatch } from "@/store";
import { attendeeSelector } from "@/store/slice/attendee";
import { authSelector } from "@/store/slice/auth";
import { getAttendees, updateAttendee } from "@/store/slice/attendee/actions";

import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";

export default function AttendeeListPage() {
  const { attendees, getAttendeesStatus } = useSelector(attendeeSelector);
  const { initialized, status } = useSelector(authSelector);

  const dispatch = useDispatch<AppDispatch>();
  const { id: event_id } = useParams<{ id: string }>();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAttendee, setSelectedAttendee] = useState<(typeof attendees)[number] | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingRegistrationId, setPendingRegistrationId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    dispatch(
      getAttendees({
        event_id,
      }),
    );
  }, [event_id, dispatch]);

  if (!initialized || status === "unauthenticated") {
    return null;
  }

  const dialogRoot = typeof document === "undefined" ? null : document.getElementById("dialog");

  async function handleStatusChange(
    attendee: (typeof attendees)[number],
    nextStatus: "registered" | "cancelled",
  ) {
    const registrationId = attendee.registration_id;

    if (!registrationId || pendingRegistrationId) {
      return;
    }

    setActionError("");
    setPendingRegistrationId(registrationId);

    try {
      await dispatch(
        updateAttendee({
          event_id,
          registration_id: registrationId,
          status: nextStatus,
        }),
      ).unwrap();

      setShowDialog(false);
      setSelectedAttendee(null);

      dispatch(getAttendees({ event_id }));
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update the registration. Please try again.",
      );
    } finally {
      setPendingRegistrationId(null);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredAttendees =
    normalizedQuery === ""
      ? attendees
      : attendees.filter((attendee) => {
          const matchesName = attendee.name.toLowerCase().includes(normalizedQuery);

          const registrationId = String(attendee.registration_id).toLowerCase();

          const matchesRegId =
            registrationId.includes(normalizedQuery) ||
            `reg-${registrationId}`.includes(normalizedQuery);

          return matchesName || matchesRegId;
        });

  return (
    <>
      {showDialog && selectedAttendee && dialogRoot
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6">
              <ConfirmationDialog
                title="Cancel registration?"
                message={`${selectedAttendee.name} will be marked Cancelled and excluded from active attendance totals. You can reinstate this registration.`}
                confirmLabel="Cancel registration"
                cancelLabel="Keep registration"
                kind="delete"
                onConfirmAction={() => void handleStatusChange(selectedAttendee, "cancelled")}
                onCancelAction={() => {
                  if (pendingRegistrationId) {
                    return;
                  }

                  setShowDialog(false);
                  setSelectedAttendee(null);
                }}
              />
            </div>,
            dialogRoot,
          )
        : null}

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
          <h2 className="text-headline text-on-surface">Attendees · {attendees.length}</h2>

          <button
            className="rounded-small bg-primary p-3 text-label text-on-primary"
            onClick={() => router.push(`/events/${event_id}/attendees/new`)}
          >
            Add attendee
          </button>
        </div>

        {actionError && (
          <p role="alert" className="rounded-small bg-error-container p-4 text-error">
            {actionError}
          </p>
        )}

        {getAttendeesStatus === "failed" && (
          <>
            <p className="rounded-small bg-error-container p-4 text-error">
              I Couldn&apos;t load attendees. Please try again.
            </p>
            <button className="rounded-small border border-outline-variant bg-surface p-3 text-label text-primary tablet:self-start">
              Retry
            </button>
          </>
        )}

        {getAttendeesStatus === "loading" && (
          <p className="rounded-small bg-surface-variant p-4 text-label text-on-surface-variant">
            • Loading attendees...
          </p>
        )}

        {getAttendeesStatus === "succeeded" && attendees.length < 1 && (
          <>
            <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card">
              <p className="text-subheadline text-on-surface">No attendees yet</p>
              <p className="text-body text-on-surface-variant">
                Add your first attendee to start your list.
              </p>
              <p className="text-caption text-on-surface-variant">
                Registration IDs are created automatically
              </p>
            </div>

            <button
              className="rounded-small bg-primary p-3 text-label text-on-primary tablet:self-start"
              onClick={() => router.push(`/events/${event_id}/attendees/new`)}
            >
              Add first attendee
            </button>
          </>
        )}

        {getAttendeesStatus === "succeeded" && attendees.length > 0 && (
          <>
            <div className="flex flex-col gap-2">
              <label htmlFor="attendee-search" className="text-label text-on-surface">
                Search attendees
              </label>

              <input
                id="attendee-search"
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Name or registration ID"
                className="rounded-small border border-outline bg-surface p-3 text-body text-on-surface placeholder:text-body placeholder:text-on-surface-variant focus-within:outline-2 focus-within:outline-primary"
              />
            </div>

            {filteredAttendees.length === 0 ? (
              <div className="flex flex-col gap-2 rounded-medium border border-outline-variant bg-surface p-6 shadow-card">
                <p className="text-subheadline text-on-surface">No attendees found</p>
                <p className="text-body text-on-surface-variant">
                  No attendees match &ldquo;{searchQuery.trim()}&rdquo;.
                </p>
              </div>
            ) : (
              filteredAttendees.map((attendee) => {
                const isRegistered = attendee.status === "registered";
                const isPending = pendingRegistrationId === attendee.registration_id;
                const isMenuOpen = openMenuId === attendee.registration_id;

                return (
                  <div key={attendee.registration_id} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card tablet:flex-row tablet:items-center tablet:justify-between">
                      <div className="flex flex-col gap-3">
                        <p className="text-subheadline text-on-surface">{attendee.name}</p>

                        <p className="text-body text-on-surface-variant">{attendee.email || "—"}</p>

                        <p className="text-caption text-on-surface-variant">
                          REG-{attendee.registration_id}
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 tablet:flex-row tablet:items-center">
                        {isRegistered ? (
                          <span className="self-start rounded-small bg-secondary p-2 text-caption text-on-secondary">
                            ○ Registered
                          </span>
                        ) : (
                          <span className="self-start rounded-small bg-surface-variant p-2 text-caption text-on-surface-variant">
                            × Cancelled
                          </span>
                        )}

                        {isRegistered ? (
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            disabled={Boolean(pendingRegistrationId)}
                            className="self-start p-3 text-label text-on-surface-variant disabled:cursor-not-allowed disabled:opacity-60"
                            onClick={() =>
                              setOpenMenuId(isMenuOpen ? null : attendee.registration_id)
                            }
                          >
                            Actions <span aria-hidden="true">▾</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={Boolean(pendingRegistrationId)}
                            className="self-start p-3 text-label text-on-surface-variant disabled:cursor-not-allowed disabled:opacity-60"
                            onClick={() => void handleStatusChange(attendee, "registered")}
                          >
                            {isPending ? "Updating..." : "Reinstate"}
                          </button>
                        )}
                      </div>
                    </div>

                    {isRegistered && isMenuOpen && (
                      <div
                        role="menu"
                        className="flex flex-col items-center gap-4 rounded-medium border border-outline bg-surface p-6 tablet:w-1/3"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className="w-full p-3 text-label text-on-surface-variant"
                          onClick={() => {
                            setOpenMenuId(null);
                            router.push(`attendees/${attendee.registration_id}/edit`);
                          }}
                        >
                          Edit attendee
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          className="w-full p-3 text-label text-on-surface-variant"
                          onClick={() => {
                            setActionError("");
                            setOpenMenuId(null);
                            setSelectedAttendee(attendee);
                            setShowDialog(true);
                          }}
                        >
                          Cancel registration
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          className="w-full p-3 text-label text-on-surface-variant"
                          onClick={() => setOpenMenuId(null)}
                        >
                          Close menu
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}
      </div>
    </>
  );
}
