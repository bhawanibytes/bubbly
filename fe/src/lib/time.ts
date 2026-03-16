// the server sends dates as text
type DateLike = Date | string;

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export const timeLabel = (date: DateLike) =>
    new Date(date).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
    });

export function dayLabel(date: DateLike) {
    const day = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (isSameDay(day, today)) return "Today";
    if (isSameDay(day, yesterday)) return "Yesterday";
    return day.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: day.getFullYear() === today.getFullYear() ? undefined : "numeric",
    });
}

// today: the time, before that: the day
export const shortLabel = (date: DateLike) =>
    isSameDay(new Date(date), new Date()) ? timeLabel(date) : dayLabel(date);
