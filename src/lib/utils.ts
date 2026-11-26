import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SubscriptionTier } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isProTier(tier: SubscriptionTier) {
  return tier === "pro" || tier === "elite";
}

export function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

export function titleCase(value: string) {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function startOfTodayIso() {
  return toLocalIsoDate(new Date());
}

export function toLocalIsoDate(date: Date) {
  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000;

  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 10);
}

// `loggedAtIso` is a UTC timestamp from `new Date().toISOString()`; `localDateIso`
// is the viewer's own local date (e.g. `startOfTodayIso()`). Returns true when
// the two name the same calendar day in the viewer's timezone. Comparing
// `loggedAt.startsWith(localDate)` is wrong east of UTC: a meal logged at 3 AM
// IST has a UTC `loggedAt` on the previous day and never matches local today.
export function loggedOnLocalDate(loggedAtIso: string, localDateIso: string) {
  const parsed = new Date(loggedAtIso);
  if (Number.isNaN(parsed.getTime())) return false;
  return toLocalIsoDate(parsed) === localDateIso;
}

// Returns the viewer-local calendar day for a UTC log timestamp; the inverse
// of pairing a log with a day the viewer sees.
export function localDateForLoggedAt(loggedAtIso: string) {
  const parsed = new Date(loggedAtIso);
  if (Number.isNaN(parsed.getTime())) return loggedAtIso.slice(0, 10);
  return toLocalIsoDate(parsed);
}

export function sum(numbers: number[]) {
  return numbers.reduce((total, current) => total + current, 0);
}
