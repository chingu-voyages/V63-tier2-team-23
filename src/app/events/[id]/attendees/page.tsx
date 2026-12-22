"use client";
import { Attendee, attendeeSelector } from "@/store/slice/attendee";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/store";
import { ChangeEvent, useEffect, useState, useTransition } from "react";
import { addAttendeesBulk, getAttendees, updateAttendee } from "@/store/slice/attendee/actions";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBan, faPenToSquare, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import ConfirmationDialog from "@/components/ConfirmationDialog/ConfirmationDialog";
import { createPortal } from "react-dom";
import { parseAttendeeCsv, type AttendeeCsvParseResult } from "@/utils/attendee-csv";
import Button from "@/components/Button/Button";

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
  const [attendeeStatusError, setAttendeeStatusError] = useState<string | null>(null);
  const [isAddingAttendee, startAddingAttendee] = useTransition();
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [csvPreview, setCsvPreview] = useState<AttendeeCsvParseResult | null>(null);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [csvMessage, setCsvMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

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

  async function handleCsvFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    setCsvFileName(null);
    setCsvError(null);
    setCsvMessage(null);
    setCsvPreview(null);

    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setCsvError("Choose a CSV file.");
      return;
    }

    setCsvFileName(file.name);
    try {
      const parsed = parseAttendeeCsv(await file.text(), attendees);
      setCsvPreview(parsed);
      if (parsed.rowCount === 0 || (parsed.attendees.length === 0 && parsed.errors.length === 0)) {
        setCsvError("The CSV does not contain any importable attendees.");
      }
    } catch {
      setCsvError("Could not read this file. Choose a valid CSV and try again.");
    }
  }

  async function handleImportCsv() {
    if (!csvPreview || csvPreview.attendees.length === 0) return;

    setIsImporting(true);
    setCsvError(null);
    setCsvMessage(null);
    try {
      const importedCount = csvPreview.attendees.length;
      await dispatch(addAttendeesBulk({ event_id, attendees: csvPreview.attendees })).unwrap();
      setCsvPreview(null);
      setCsvFileName(null);
      setCsvMessage(`Imported ${importedCount} attendee${importedCount === 1 ? "" : "s"}.`);

      try {
        await dispatch(getAttendees({ event_id })).unwrap();
      } catch {
        setCsvMessage(
          `Imported ${importedCount} attendee${importedCount === 1 ? "" : "s"}, but the list could not be refreshed.`,
        );
      }
    } catch (error) {
      setCsvError(
        typeof error === "object" && error !== null && "message" in error
          ? String(error.message)
          : "Could not import attendees. Check the file and try again.",
      );
    } finally {
      setIsImporting(false);
    }
  }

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
              message={
                attendeeStatusError ??
                `${selectedAttendee!.name} will be marked Cancelled and excluded from active attendance totals.${selectedAttendee!.checked_in_at ? " Their check-in will also be cleared." : ""}`
              }
              confirmLabel="Cancel registration"
              cancelLabel="Keep registration"
              kind="delete"
              onConfirmAction={async () => {
                setAttendeeStatusError(null);
                try {
                  await dispatch(
                    updateAttendee({
                      event_id,
                      registration_id: selectedAttendee!.registration_id!,
                      status: "cancelled",
                      checked_in_at: null,
                    }),
                  ).unwrap();
                  setShowDialog(false);
                  setSelectedAttendee(null);
                } catch (error) {
                  setAttendeeStatusError(
                    typeof error === "object" && error !== null && "message" in error
                      ? String(error.message)
                      : "Could not cancel this registration. Please try again.",
                  );
                }
              }}
              onCancelAction={() => {
                setShowDialog(false);
                setSelectedAttendee(null);
                setAttendeeStatusError(null);
              }}
            />
          </div>,
          document.querySelector("#dialog")!,
        )}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
          <h2 className="text-headline text-on-surface">Attendees · {`${attendees.length}`}</h2>
          <div className="flex flex-col gap-3 tablet:flex-row">
            <label
              htmlFor="attendee-csv-file"
              className={`cursor-pointer rounded-small border border-outline-variant bg-surface p-3 text-center text-label text-primary transition-colors duration-200 focus-within:outline-2 focus-within:outline-primary hover:bg-surface-variant ${getAttendeesStatus !== "succeeded" || isImporting ? "cursor-not-allowed opacity-50" : ""}`}
            >
              Import CSV
              <input
                id="attendee-csv-file"
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                disabled={getAttendeesStatus !== "succeeded" || isImporting}
                onChange={handleCsvFileChange}
              />
            </label>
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
        </div>
        {attendeeStatusError && !showDialog && (
          <p role="alert" className="rounded-small bg-error-container p-4 text-error">
            {attendeeStatusError}
          </p>
        )}
        {csvError && (
          <p role="alert" className="rounded-small bg-error-container p-4 text-error">
            {csvError}
          </p>
        )}
        {csvMessage && (
          <p role="status" className="rounded-small bg-success-container p-4 text-success">
            {csvMessage}
          </p>
        )}
        {csvPreview && (
          <section className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-4">
            <h3 className="text-subheadline text-on-surface">CSV import preview</h3>
            <p className="text-body text-on-surface-variant">
              {csvFileName}: {csvPreview.attendees.length} ready to import,{" "}
              {csvPreview.errors.length} invalid rows, {csvPreview.duplicateCount} duplicate emails
              skipped.
            </p>
            <p className="text-caption text-on-surface-variant">
              Required column: name. Optional columns: email, status, age_range, industry, location,
              referral_source, checked_in_at, checked_in, first_time_attendee.
            </p>
            {csvPreview.errors.length > 0 && (
              <ul className="list-inside list-disc text-caption text-error">
                {csvPreview.errors.slice(0, 5).map((message) => (
                  <li key={message}>{message}</li>
                ))}
                {csvPreview.errors.length > 5 && (
                  <li>{csvPreview.errors.length - 5} more invalid rows.</li>
                )}
              </ul>
            )}
            <div className="flex flex-col gap-3 tablet:flex-row">
              <button
                type="button"
                disabled={isImporting || csvPreview.attendees.length === 0}
                onClick={() => void handleImportCsv()}
                className="rounded-small bg-primary p-3 text-label text-on-primary transition-colors duration-200 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isImporting
                  ? "Importing..."
                  : `Import ${csvPreview.attendees.length} attendee${csvPreview.attendees.length === 1 ? "" : "s"}`}
              </button>
              <button
                type="button"
                disabled={isImporting}
                onClick={() => {
                  setCsvPreview(null);
                  setCsvFileName(null);
                  setCsvError(null);
                }}
                className="rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors duration-200 hover:bg-surface-variant disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear file
              </button>
            </div>
          </section>
        )}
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
                  <div className="flex flex-col gap-2 tablet:flex-row tablet:flex-wrap">
                    <Button
                      variant="secondary"
                      type="button"
                      className="flex w-full items-center justify-center gap-2 tablet:w-auto tablet:min-w-30"
                      onClick={() => router.push(`attendees/${attendee.registration_id}/edit`)}
                    >
                      <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant={attendee.status === "registered" ? "danger" : "primary"}
                      type="button"
                      className="flex w-full items-center justify-center gap-2 tablet:w-auto tablet:min-w-45"
                      onClick={async () => {
                        if (attendee.status === "registered") {
                          setAttendeeStatusError(null);
                          setShowDialog(true);
                          setSelectedAttendee(attendee);
                        } else {
                          setAttendeeStatusError(null);
                          try {
                            await dispatch(
                              updateAttendee({
                                event_id,
                                registration_id: attendee.registration_id!,
                                status: "registered",
                              }),
                            ).unwrap();
                          } catch (error) {
                            setAttendeeStatusError(
                              typeof error === "object" && error !== null && "message" in error
                                ? String(error.message)
                                : "Could not reinstate this registration. Please try again.",
                            );
                          }
                        }
                      }}
                    >
                      <FontAwesomeIcon
                        icon={attendee.status === "registered" ? faBan : faRotateRight}
                        aria-hidden="true"
                      />
                      <span>
                        {attendee.status === "registered" ? "Cancel registration" : "Reinstate"}
                      </span>
                    </Button>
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
