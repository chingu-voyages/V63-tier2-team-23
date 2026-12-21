"use client";
import Feedback from "@/components/Feedback/Feedback";

export default function ErrorBoundary() {
  return (
    <div className="flex flex-col gap-4">
      <Feedback type="error" message="Unable to load event results. Please try again." />
    </div>
  );
}
