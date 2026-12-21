export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours}:${String(minutes).padStart(2, "0")}`;
}
