"use client";
import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  return (
    <>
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
        <main className="flex max-w-[1152px] flex-col gap-6 p-6 tablet:mx-auto tablet:p-12">
          <Text type="label" className="text-primary">
            ← My events
          </Text>
          <div className="flex flex-col gap-6 rounded-large bg-surface p-6 tablet:p-12">
            <Text type="caption" className="text-primary">
              404 / EVENT NOT FOUND
            </Text>
            <Text type="title" className="text-on-surface">
              This event isn&apos;t here.
            </Text>
            <Text type="body" className="text-on-surface-variant">
              It may have been deleted or the link is incorrect.
            </Text>
            <Button
              className="tablet:w-45"
              variant="primary"
              onClick={() => router.replace("/events")}
            >
              Back to my events
            </Button>
          </div>
        </main>
      </div>
    </>
  );
}
