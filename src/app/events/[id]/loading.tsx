import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";
// import { useSelector } from "react-redux";
// import { eventsSelector } from "@/store/slice/event";

export default function LoadingEventDetail() {
  return (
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

      <main className="mx-auto flex max-w-[1152px] flex-col gap-6 p-6 tablet:p-12">
        <Feedback type="loading" message="Loading event..." />
      </main>
    </div>
  );
}
