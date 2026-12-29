import type { Stat, StatsById } from "./types.ts";

const number = (value: number) => value.toLocaleString("en-GB");

/** 1542 becomes "1,500+". Under 100 it rounds down to the ten, so a small count never shows as "0+". */
export function roundedDown(value: number) {
  if (value < 10) return number(value);
  const step = value < 100 ? 10 : 100;
  return `${number(Math.floor(value / step) * step)}+`;
}

/** The text for a stat, or null when its GitHub number isn't known. */
export function statValue(stat: Stat, projectId: string, stats: StatsById) {
  if ("value" in stat) return stat.value;
  const repo = stats[projectId];
  const count = repo?.[stat.github];
  if (count === undefined) return null;
  return stat.github === "downloads" ? roundedDown(count) : number(count);
}

/** Fills in {downloads}. The sentence says "more than", so an exact hundred steps down one. */
export function fillDownloads(text: string, projectIds: string[], stats: StatsById) {
  const total = projectIds.reduce((sum, id) => sum + (stats[id]?.downloads ?? 0), 0);
  return text.replace("{downloads}", number(Math.max(0, Math.floor((total - 1) / 100) * 100)));
}

export const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
