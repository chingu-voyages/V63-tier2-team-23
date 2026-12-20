"use client";

import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";

type EventResultsData = {
  registered: number;
  checkedIn: number;
  capacity: number | null;
  aiSummary: string;
  aiInsights: string[];
  generatedAt: string;
};

// Do this Later Please (@oduntane): Replace this mock data with live event, attendee, and AI summary data from the backend/store
const MOCK_RESULTS: EventResultsData = {
  registered: 150,
  checkedIn: 128,
  capacity: 40,
  aiSummary: "128 of 150 registered attendees checked in (85%). There were 22 no-shows.",
  aiInsights: [
    "[Attendance rate] 85% of registered attendees checked in.",
    "[No-shows] 22 attendees had no check-in.",
    "[Capacity] 110 registrations were 110 above the capacity of 40.",
  ],
  generatedAt: "21 Nov 2026 · 12:04",
};

export default function EventResultsPage() {
  // Do this Later Please (@oduntane): Connect these states to real backend loading/error responses
  const hasLoadError = false;
  const hasAiError = false;

  const data: EventResultsData | null = MOCK_RESULTS;

  const registered = data?.registered ?? 0;
  const checkedIn = data?.checkedIn ?? 0;
  const noShows = Math.max(registered - checkedIn, 0);

  const attendanceRate = registered > 0 ? Math.round((checkedIn / registered) * 100) : 0;
  const noShowRate = registered > 0 ? Math.round((noShows / registered) * 100) : 0;

  const capacity = data?.capacity ?? null;
  const hasCapacity = capacity !== null && capacity > 0;
  const fillRate = hasCapacity ? Math.round((registered / capacity) * 100) : null;
  const overCapacityCount = hasCapacity ? registered - capacity : 0;

  const fillRateSubtext = !hasCapacity
    ? "Capacity not set"
    : overCapacityCount > 0
      ? `${overCapacityCount} over capacity · registered ÷ capacity`
      : "Registered ÷ capacity";

  // Do this Later Please (@oduntane): Uncomment this error fallback block when wiring backend fetch validation
  /*
  if (hasLoadError || !data) {
    return (
      <div className="flex flex-col gap-4">
        <Feedback type="error" message="Unable to load event results. Please try again." />
      </div>
    );
  }
  */
  void hasLoadError;

  return (
    <div className="flex flex-col gap-6">
      <Text type="title" className="text-on-surface">
        Event results
      </Text>

      {/* 6 Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-3">
        {/* 1. Registered */}
        <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-5">
          <Text type="caption" className="text-on-surface-variant">
            Registered
          </Text>
          <Text type="title" className="text-on-surface">
            {data ? registered : "—"}
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            Active registrations
          </Text>
        </div>

        {/* 2. Checked in */}
        <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-5">
          <Text type="caption" className="text-on-surface-variant">
            Checked in
          </Text>
          <Text type="title" className="text-on-surface">
            {data ? checkedIn : "—"}
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            Recorded check-ins
          </Text>
        </div>

        {/* 3. No-shows */}
        <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-5">
          <Text type="caption" className="text-on-surface-variant">
            No-shows
          </Text>
          <Text type="title" className="text-on-surface">
            {data ? noShows : "—"}
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            Registered - checked in
          </Text>
        </div>

        {/* 4. Attendance rate */}
        <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-5">
          <Text type="caption" className="text-on-surface-variant">
            Attendance rate
          </Text>
          <Text type="title" className="text-on-surface">
            {data ? `${attendanceRate}%` : "—"}
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            Checked in ÷ registered
          </Text>
        </div>

        {/* 5. Capacity */}
        <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-5">
          <Text type="caption" className="text-on-surface-variant">
            Capacity
          </Text>
          <Text type="title" className="text-on-surface">
            {hasCapacity ? capacity : "—"}
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            {hasCapacity ? "Event capacity" : "Not set"}
          </Text>
        </div>

        {/* 6. Fill rate */}
        <div className="flex flex-col gap-2 rounded-large border border-outline-variant bg-surface p-5">
          <Text type="caption" className="text-on-surface-variant">
            Fill rate
          </Text>
          <Text type="title" className="text-on-surface">
            {fillRate !== null ? `${fillRate}%` : "—"}
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            {fillRateSubtext}
          </Text>
        </div>
      </div>

      {/* Attendance Progress Bar Card */}
      <div className="flex flex-col gap-5 rounded-large border border-outline-variant bg-surface p-6">
        <div className="flex flex-col gap-1">
          <Text type="headline" className="text-on-surface">
            Attendance
          </Text>
          <Text type="caption" className="text-on-surface-variant">
            {registered} registered &middot; Cancelled registrations excluded
          </Text>
        </div>

        {/* Checked-in Bar */}
        <div className="flex flex-col gap-2">
          <Text type="caption" className="font-medium text-primary">
            ✓ Checked in &middot; {checkedIn} ({attendanceRate}%)
          </Text>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-variant">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${attendanceRate}%` }}
            />
          </div>
        </div>

        {/* No-shows Bar */}
        <div className="flex flex-col gap-2">
          <Text type="caption" className="text-on-surface-variant">
            ○ No-shows &middot; {noShows} ({noShowRate}%)
          </Text>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-variant">
            <div
              className="h-full rounded-full bg-outline transition-all"
              style={{ width: `${noShowRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Zero Check-ins Notice (shown automatically when backend passes checkedIn === 0) */}
      {registered > 0 && checkedIn === 0 && (
        <div className="rounded-medium border border-outline-variant bg-surface-variant p-4">
          <Text type="caption" className="text-on-surface">
            ○ No check-ins were recorded. All {registered} registered attendees are counted as
            no-shows.
          </Text>
        </div>
      )}

      {/* Do this Later Please (@oduntane): Uncomment AI error validation banner below when connecting AI summary endpoint */}
      {/*
      {hasAiError && (
        <div className="flex flex-col gap-3">
          <Feedback
            type="error"
            message="AI summary couldn't be regenerated. Metrics and chart are unchanged."
          />
          <div>
            <Button variant="secondary" type="button">
              Retry AI
            </Button>
          </div>
        </div>
      )}
      */}
      {void hasAiError}

      {/* AI Summary & Insights Card (Regenerate button intentionally omitted per Figma review) */}
      <div className="flex flex-col gap-4 rounded-large border border-outline-variant bg-surface p-6">
        <Text type="headline" className="text-on-surface">
          AI summary &amp; insights
        </Text>

        {data?.aiSummary ? (
          <>
            <Text type="body" className="text-on-surface">
              {data.aiSummary}
            </Text>

            <ul className="flex flex-col gap-1.5">
              {data.aiInsights.map((insight) => (
                <li key={insight}>
                  <Text type="body" className="text-on-surface-variant">
                    {insight}
                  </Text>
                </li>
              ))}
            </ul>

            <Text type="caption" className="text-on-surface-variant">
              Generated {data.generatedAt}
            </Text>
          </>
        ) : (
          <Text type="body" className="text-on-surface-variant">
            —
          </Text>
        )}
      </div>
    </div>
  );
}
