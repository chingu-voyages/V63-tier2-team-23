"use client";
import { Suspense, useEffect } from "react";
import Link from "next/link";
import { notFound, useParams, usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import { authSelector } from "@/store/slice/auth";
import { logOut } from "@/store/slice/auth/actions";
import { clearCurrentEvent, eventsSelector } from "@/store/slice/event";
import { getEventById } from "@/store/slice/event/action";
import { formatDate, formatTime } from "@/utils/datetime";
import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";

function EventDetailLayoutContent({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  const { id } = useParams<{ id: string }>();
  const { initialized, status } = useSelector(authSelector);
  const events = useSelector(eventsSelector);

  useEffect(() => {
    if (initialized && status === "unauthenticated") {
      router.replace("/login");
    }
  }, [initialized, status, router]);

  useEffect(() => {
    if (initialized && status === "authenticated" && id) {
      dispatch(getEventById({ id }));
    }

    return () => {
      dispatch(clearCurrentEvent());
    };
  }, [id, initialized, status, dispatch]);

  if (!initialized || status === "unauthenticated") {
    return null;
  }

  if (events.fetchCurrentEventStatus === "failed") {
    notFound();
  }

  const tabs = [
    { label: "Overview", href: `/events/${id}`, isActive: pathname === `/events/${id}` },
    {
      label: "Attendees",
      href: `/events/${id}/attendees`,
      isActive: pathname.startsWith(`/events/${id}/attendees`),
    },
    {
      label: "Check-in",
      href: `/events/${id}/check-in`,
      isActive: pathname.startsWith(`/events/${id}/check-in`),
    },
    {
      label: "Promote",
      href: `/events/${id}/promote`,
      isActive: pathname.startsWith(`/events/${id}/promote`),
    },
    {
      label: "Results",
      href: `/events/${id}/results`,
      isActive: pathname.startsWith(`/events/${id}/results`),
    },
  ];

  const isEventEnded = events.currentEvent
    ? new Date(`${events.currentEvent.event_date}T${events.currentEvent.end_time}`) < new Date()
    : false;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-[90px] items-center justify-between border border-outline-variant bg-surface p-5">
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
          <Button
            variant="text"
            type="button"
            className="text-on-surface-variant"
            onClick={() => dispatch(logOut())}
          >
            Log out
          </Button>
        </div>
      </header>

      {["idle", "loading"].includes(events.fetchCurrentEventStatus) && (
        <main className="mx-auto flex max-w-[1152px] flex-col gap-6 p-6 tablet:p-12">
          <Feedback type="loading" message="Loading event..." />
        </main>
      )}

      {events.fetchCurrentEventStatus === "succeeded" && events.currentEvent && (
        <main className="mx-auto flex max-w-[1152px] flex-col gap-6 p-6 tablet:p-12">
          {["idle", "loading"].includes(events.fetchCurrentEventStatus) && (
            <Feedback type="loading" message="Loading event..." />
          )}

          {events.fetchCurrentEventStatus === "succeeded" && events.currentEvent && (
            <>
              <Link href="/events">
                <Text type="label" className="text-primary">
                  ← My events
                </Text>
              </Link>

              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <Text type="title" className="text-on-surface">
                    {events.currentEvent.title}
                  </Text>
                  <Text type="body" className="text-on-surface-variant">
                    {formatDate(events.currentEvent.event_date)} &middot;{" "}
                    {formatTime(events.currentEvent.start_time)}–
                    {formatTime(events.currentEvent.end_time)}
                  </Text>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-medium border border-outline-variant bg-surface px-3 py-1">
                  <Text type="caption" className="text-on-surface-variant">
                    {isEventEnded ? "✓ Ended" : "Upcoming"}
                  </Text>
                </span>
              </div>

              <nav
                aria-label="Event sections"
                className="flex h-14 scrollbar-none items-center gap-2 overflow-x-scroll rounded-large bg-surface"
              >
                {tabs.map((tab) => (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`flex items-center self-stretch rounded-medium px-4 py-2 text-label text-nowrap transition-colors ${
                      tab.isActive
                        ? "bg-primary/15 text-primary"
                        : "text-on-surface-variant hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    {tab.isActive ? `✓ ${tab.label}` : tab.label}
                  </Link>
                ))}
              </nav>
            </>
          )}

          <section>{children}</section>
        </main>
      )}
    </div>
  );
}

export default function EventDetailLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-6">
          <Feedback type="loading" message="Loading event..." />
        </div>
      }
    >
      <EventDetailLayoutContent>{children}</EventDetailLayoutContent>
    </Suspense>
  );
}
