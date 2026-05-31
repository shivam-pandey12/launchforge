import type { AnalyticsRange } from "./types";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function getUtcDayKey(date = new Date()) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function getUtcMonthKey(date = new Date()) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

export function dayKeyToTime(dayKey: string) {
  const time = Date.parse(`${dayKey}T00:00:00.000Z`);
  return Number.isFinite(time) ? time : 0;
}

export function getRangeStartDay(range: AnalyticsRange, now = new Date()) {
  if (range === "all") return "";
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return getUtcDayKey(start);
}

export function isDayInRange(dayKey: string, range: AnalyticsRange) {
  const start = getRangeStartDay(range);
  return !start || dayKey >= start;
}

export function sortDayKeysAsc(keys: string[]) {
  return [...keys].sort((a, b) => dayKeyToTime(a) - dayKeyToTime(b));
}
