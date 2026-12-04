"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import Button from "@/components/Button/Button";
import Text from "@/components/Text/Text";
import EventCard from "@/components/EventCard/EventCard";
import type { AppDispatch } from "@/store";
import { authSelector } from "@/store/slice/auth";
import { logOut } from "@/store/slice/auth/actions";
import { eventsSelector } from "@/store/slice/event";
import { getEvents } from "@/store/slice/event/action";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export default function EventListPage() {
  const router = useRouter();
  const { status, initialized, user } = useSelector(authSelector);
  const { list, fetchEventsStatus } = useSelector(eventsSelector);
  const appDispatch = useDispatch<AppDispatch>();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isAuthenticated = status === "authenticated" || (status === "loading" && user !== null);

  useEffect(() => {
    if (initialized && status === "unauthenticated" && !isLoggingOut) {
      router.replace("/login");
    }
  }, [initialized, isLoggingOut, router, status]);

  useEffect(() => {
    if (initialized && status === "authenticated") {
      void appDispatch(getEvents());
    }
  }, [appDispatch, initialized, status]);

  if (!initialized || !isAuthenticated) {
    return null;
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await appDispatch(logOut()).unwrap();
      router.replace("/");
    } catch {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-outline-variant bg-surface">
        <div className="flex min-h-22 w-full flex-wrap items-center justify-between gap-3 pr-8 pl-5">
          <Text type="subheadline" className="shrink-0 text-primary">
            event planner
          </Text>

          <nav aria-label="Main navigation" className="flex items-center gap-8">
            <Link href="/events" aria-current="page" className="text-label text-on-surface-variant">
              My events
            </Link>

            <Button
              variant="text"
              type="button"
              onClick={handleLogout}
              disabled={status === "loading" || isLoggingOut}
              className="bg-transparent p-0! text-on-surface-variant disabled:opacity-60"
            >
              {isLoggingOut ? "Logging out..." : "Log out"}
            </Button>
          </nav>
        </div>
      </header>

      <main className="w-full px-6 pt-6 pb-12 tablet:px-12 tablet:pt-12 desktop:px-22">
        <section aria-labelledby="events-heading">
          <div className="flex flex-col gap-6 tablet:flex-row tablet:items-center tablet:justify-between">
            <div>
              <Text type="label" className="mb-2 block tracking-wide text-primary uppercase">
                Your workspace
              </Text>

              <h1 id="events-heading">
                <Text type="title" className="block text-on-background">
                  My events
                </Text>
              </h1>

              <Text type="body" className="mt-1 block text-on-surface-variant">
                Your gatherings, all in one place.
              </Text>
            </div>

            {fetchEventsStatus !== "loading" &&
              fetchEventsStatus !== "failed" &&
              list.length > 0 && (
                <Button
                  variant="primary"
                  type="button"
                  className="h-13 w-full px-6 tablet:w-[198px]"
                  onClick={() => router.push("/events/new")}
                >
                  Create event
                </Button>
              )}
          </div>

          {fetchEventsStatus === "loading" ? (
            <div role="status" className="mt-6 rounded-medium bg-surface-variant px-4 py-4">
              <Text type="body" className="text-on-surface-variant">
                Loading your events...
              </Text>
            </div>
          ) : fetchEventsStatus === "failed" ? (
            <div
              role="alert"
              className="mt-6 rounded-large border border-outline-variant bg-surface p-6 tablet:p-12"
            >
              <Text type="headline" className="block text-on-surface">
                We couldn&apos;t load your events.
              </Text>

              <Text type="body" className="mt-3 block text-on-surface-variant">
                Please check your connection and try again.
              </Text>

              <Button
                variant="primary"
                type="button"
                className="mt-4"
                onClick={() => void appDispatch(getEvents())}
              >
                Try again
              </Button>
            </div>
          ) : list.length === 0 ? (
            <div className="mt-6 rounded-large border border-outline-variant bg-surface p-6 tablet:p-12">
              <h2>
                <Text type="headline" className="block text-on-surface">
                  Your first event starts here.
                </Text>
              </h2>

              <Text type="body" className="mt-4 block text-on-surface-variant">
                You haven&rsquo;t created any events yet.
              </Text>

              <Button
                variant="primary"
                type="button"
                className="mt-4 h-12 w-full px-3.5 tablet:w-auto"
                onClick={() => router.push("/events/new")}
              >
                Create your first event
              </Button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 tablet:grid-cols-2">
              {list.map((event) => (
                <EventCard
                  key={event.id}
                  type={event.event_type === "online" ? "online" : "in-person"}
                  title={event.title}
                  date={formatDate(event.event_date)}
                  start={formatTime(event.start_time)}
                  end={formatTime(event.end_time)}
                  location={
                    event.event_type === "online" ? "Online meeting" : (event.location ?? undefined)
                  }
                  to={`/events/${event.id}`}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
