// "2:31 AM"
export function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// "Today", or "Friday, December 18"
export function formatDay(date) {
  const day = new Date(date).toDateString();
  const today = new Date().toDateString();
  if (day === today) return "Today";
  return new Date(date).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
}

// "Last seen Dec 18, 2:31 AM"
export function formatLastSeen(date) {
  if (!date) return "Offline";
  const text = new Date(date).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return `Last seen ${text}`;
}
