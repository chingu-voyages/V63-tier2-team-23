"use client";

import { useEffect } from "react";
import Link from "next/link";
import { notFound, useParams, usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import { logoutAction } from "@/app/actions/auth";
import { clearCurrentEvent, eventsSelector } from "@/store/slice/event";
import { getEventById } from "@/store/slice/event/action";
import { formatDate, formatTime } from "@/utils/datetime";
import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";

export default function EventDetailLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  const { id } = useParams<{ id: string }>();
  const events = useSelector(eventsSelector);
  const event = events.currentEvent;
  const status = events.fetchCurrentEventStatus;

  useEffect(() => {
    if (id) dispatch(getEventById({ id }));
    return () => {
      dispatch(clearCurrentEvent());
    };
  }, [id, dispatch]);

  if (status === "failed") notFound();

  const tabs = [
    { label: "Overview", href: `/events/${id}` },
    { label: "Attendees", href: `/events/${id}/attendees` },
    { label: "Check-in", href: `/events/${id}/check-in` },
    { label: "Promote", href: `/events/${id}/promote` },
    { label: "Results", href: `/events/${id}/results` },
  ];

  const isActive = (href: string) =>
    href === `/events/${id}` ? pathname === href : pathname.startsWith(href);

  const isEventEnded = event
    ? new Date(`${event.event_date}T${event.end_time}`) < new Date()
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
            onClick={() => void logoutAction()}
          >
            Log out
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1152px] flex-col gap-6 p-6 tablet:p-12">
        {status === "loading" || status === "idle" ? (
          <Feedback type="loading" message="Loading event..." />
        ) : event ? (
          <>
            <Link
              href="/events"
              className="inline-flex w-fit items-center gap-1 self-start rounded-small px-2 py-1 transition-colors duration-200 hover:bg-primary/10 active:bg-primary/15"
            >
              <Text type="label" className="text-primary">
                ← My events
              </Text>
            </Link>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <Text type="title" className="text-on-surface">
                  {event.title}
                </Text>
                <Text type="body" className="text-on-surface-variant">
                  {formatDate(event.event_date)} &middot; {formatTime(event.start_time)}–
                  {formatTime(event.end_time)}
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
                    isActive(tab.href)
                      ? "bg-primary/15 text-primary"
                      : "text-on-surface-variant hover:bg-primary/10 hover:text-primary"
                  }`}
                >
                  {isActive(tab.href) ? `✓ ${tab.label}` : tab.label}
                </Link>
              ))}
            </nav>
          </>
        ) : null}

        <section>{children}</section>
      </main>
    </div>
  );
}
