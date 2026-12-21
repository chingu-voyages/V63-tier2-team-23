"use client";
import { Attendee, attendeeSelector } from "@/store/slice/attendee";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/store";
import { useEffect, useState, useTransition } from "react";
import { getAttendees, updateAttendee } from "@/store/slice/attendee/actions";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBan, faPenToSquare, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";
import { createPortal } from "react-dom";

export default function AttendeeListPage() {
  const { attendees, getAttendeesStatus } = useSelector(attendeeSelector);
  const dispatch = useDispatch<AppDispatch>();
  const { id: event_id } = useParams<{
    id: string;
  }>();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [selectedAttendee, setSelectedAttendee] = useState<Attendee | null>(null);
  const [isAddingAttendee, startAddingAttendee] = useTransition();

  useEffect(() => {
    dispatch(
      getAttendees({
        event_id,
      }),
    );
  }, [event_id, dispatch]);

  useEffect(() => {
    if (!showDialog) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showDialog]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAttendees =
    normalizedQuery === ""
      ? attendees
      : attendees.filter((attendee) => {
          const matchesName = attendee.name.toLowerCase().includes(normalizedQuery);
          const regId = String(attendee.registration_id).toLowerCase();
          const matchesRegId =
            regId.includes(normalizedQuery) || `reg-${regId}`.includes(normalizedQuery);
          return matchesName || matchesRegId;
        });

  return (
    <>
      {showDialog &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-scrim">
            <ConfirmationDialog
              title="Cancel registration"
              message={`${selectedAttendee!.name} will be marked Cancelled and excluded from active attendance totals. You can reinstate this registration`}
              confirmLabel="Cancel registration"
              cancelLabel="Keep registration"
              kind="delete"
              onConfirmAction={async () => {
                await dispatch(
                  updateAttendee({
                    event_id: event_id,
                    registration_id: selectedAttendee!.registration_id!,
                    status: "cancelled",
                  }),
                );
                setShowDialog(false);
                setSelectedAttendee(null);
              }}
              onCancelAction={() => {
                setShowDialog(false);
                setSelectedAttendee(null);
              }}
            />
          </div>,
          document.querySelector("#dialog")!,
        )}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
          <h2 className="text-headline text-on-surface">Attendees · {`${attendees.length}`}</h2>
          <button
            disabled={isAddingAttendee}
            className="rounded-small bg-primary p-3 text-label text-on-primary transition-colors duration-200 hover:bg-primary/90 active:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => {
              startAddingAttendee(() => {
                router.push(`/events/${event_id}/attendees/new`);
              });
            }}
          >
            {isAddingAttendee ? "Adding..." : "Add attendee"}
          </button>
        </div>
        {getAttendeesStatus == "failed" && (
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
            ◷ Loading attendees...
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
              disabled={isAddingAttendee}
              className="rounded-small bg-primary p-3 text-label text-on-primary transition-colors duration-200 hover:bg-primary/90 active:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50 tablet:self-start"
              onClick={() => {
                startAddingAttendee(() => {
                  router.push(`/events/${event_id}/attendees/new`);
                });
              }}
            >
              {isAddingAttendee ? "Adding..." : "Add first attendee"}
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
                onChange={(e) => setSearchQuery(e.target.value)}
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
              filteredAttendees.map((attendee) => (
                <div
                  key={attendee.registration_id}
                  className="flex flex-col gap-3 rounded-medium bg-surface p-6"
                >
                  <div className="flex flex-col gap-3">
                    <p className="text-subheadline text-on-surface">{attendee.name}</p>
                    <p className="text-body text-on-surface-variant">{attendee.email}</p>
                    <p className="text-caption text-on-surface-variant">
                      REG-{attendee.registration_id}
                    </p>
                    {attendee.status === "registered" ? (
                      <span className="self-start rounded-small bg-secondary p-2 text-caption text-on-secondary">
                        ○ Registered
                      </span>
                    ) : (
                      <span className="self-start rounded-small bg-surface-variant p-2 text-caption text-on-surface-variant">
                        × Cancelled
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-3">
                    <button
                      className="flex items-center justify-center gap-2 rounded-small bg-primary p-3 text-label text-on-primary tablet:min-w-50 tablet:self-start"
                      onClick={() => router.push(`attendees/${attendee.registration_id}/edit`)}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} />
                      <span>Edit</span>
                    </button>
                    <button
                      className={`flex items-center justify-center gap-2 rounded-small p-3 text-label tablet:min-w-50 tablet:self-start ${attendee.status === "registered" ? "bg-error text-on-error" : "border border-outline-variant bg-surface text-primary"}`}
                      onClick={async () => {
                        if (attendee.status === "registered") {
                          setShowDialog(true);
                          setSelectedAttendee(attendee);
                        } else {
                          await dispatch(
                            updateAttendee({
                              event_id: event_id,
                              registration_id: attendee.registration_id!,
                              status: "registered",
                            }),
                          );
                        }
                      }}
                    >
                      <FontAwesomeIcon
                        icon={attendee.status === "registered" ? faBan : faRotateRight}
                      />
                      <span>
                        {attendee.status === "registered" ? "Cancel registration" : "Reinstate"}
                      </span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </>
  );
}
