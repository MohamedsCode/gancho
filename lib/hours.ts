export type HoursRecord = {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string | null;
  closeTime: string | null;
  secondOpenTime: string | null;
  secondCloseTime: string | null;
  note: string | null;
  displayOrder: number;
};

type ScheduleFields = Pick<HoursRecord, "isOpen" | "openTime" | "closeTime" | "secondOpenTime" | "secondCloseTime" | "note">;
export type SpecialHoursRecord = Omit<ScheduleFields, "isOpen"> & { date: Date; isClosed: boolean };

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function formatTime(value: string | null) {
  if (!value) return "";
  const [hour, minute] = value.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function formatPeriods(hours?: ScheduleFields | null) {
  if (!hours || !hours.isOpen) return "Closed";
  const first = hours.openTime && hours.closeTime ? `${formatTime(hours.openTime)} – ${formatTime(hours.closeTime)}` : "Hours not set";
  const second = hours.secondOpenTime && hours.secondCloseTime ? `, ${formatTime(hours.secondOpenTime)} – ${formatTime(hours.secondCloseTime)}` : "";
  return `${first}${second}`;
}

function zonedParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { weekday, dateKey: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function timeMinutes(value: string | null) {
  if (!value) return null;
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

export function hoursStatus(hours: HoursRecord[], specials: SpecialHoursRecord[], timezone: string, now = new Date()) {
  const current = zonedParts(now, timezone);
  const previous = zonedParts(new Date(now.getTime() - 24 * 60 * 60 * 1000), timezone);
  const special = specials.find((entry) => entry.date.toISOString().slice(0, 10) === current.dateKey);
  const previousSpecial = specials.find((entry) => entry.date.toISOString().slice(0, 10) === previous.dateKey);
  const regular = hours.find((entry) => entry.dayOfWeek === current.weekday);
  const previousRegular = hours.find((entry) => entry.dayOfWeek === previous.weekday);
  const selected: ScheduleFields | undefined = special ? { ...special, isOpen: !special.isClosed } : regular;
  const previousSelected: ScheduleFields | undefined = previousSpecial ? { ...previousSpecial, isOpen: !previousSpecial.isClosed } : previousRegular;
  const isCurrentPeriodOpen = Boolean(selected?.isOpen && [[selected.openTime, selected.closeTime], [selected.secondOpenTime, selected.secondCloseTime]].some(([start, end]) => {
    const startMinutes = timeMinutes(start);
    const endMinutes = timeMinutes(end);
    if (startMinutes === null || endMinutes === null) return false;
    return endMinutes > startMinutes ? current.minutes >= startMinutes && current.minutes < endMinutes : current.minutes >= startMinutes;
  }));
  const isPreviousOvernightOpen = Boolean(previousSelected?.isOpen && [[previousSelected.openTime, previousSelected.closeTime], [previousSelected.secondOpenTime, previousSelected.secondCloseTime]].some(([start, end]) => {
    const startMinutes = timeMinutes(start);
    const endMinutes = timeMinutes(end);
    return startMinutes !== null && endMinutes !== null && endMinutes <= startMinutes && current.minutes < endMinutes;
  }));
  const isOpen = isCurrentPeriodOpen || isPreviousOvernightOpen;
  return { isOpen, label: isOpen ? "Open now" : selected?.isOpen ? "Closed now" : "Closed", today: formatPeriods(selected), note: selected?.note ?? null };
}

export function groupedWeeklyHours(hours: HoursRecord[]) {
  const ordered = [...hours].sort((a, b) => a.displayOrder - b.displayOrder);
  return ordered.map((entry) => ({ day: dayNames[entry.dayOfWeek], hours: formatPeriods(entry), note: entry.note }));
}
