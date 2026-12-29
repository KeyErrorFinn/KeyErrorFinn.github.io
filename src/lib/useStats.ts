import { useEffect, useState } from "react";
import { builtStats, projects } from "./content.ts";
import { fetchRepoStats, withGitHub } from "./github.ts";
import type { StatsById } from "./types.ts";

const KEY = "portfolio-stats-1";
// GitHub allows 60 anonymous requests an hour, so a visitor reuses their numbers for ten minutes.
const FRESH_FOR = 10 * 60 * 1000;

function readCache(): { time: number; stats: StatsById } | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

function writeCache(stats: StatsById) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ time: Date.now(), stats }));
  } catch {
    // Storage can be turned off. The numbers still show, they just aren't kept.
  }
}

/** Starts with the numbers from the build, then swaps in live ones from GitHub. */
export function useStats() {
  const [stats, setStats] = useState(builtStats);

  useEffect(() => {
    let active = true;
    const cache = readCache();
    if (cache && Date.now() - cache.time < FRESH_FOR) {
      setStats({ ...builtStats, ...cache.stats });
      return;
    }
    const sources = withGitHub(projects);
    Promise.allSettled(sources.map((project) => fetchRepoStats(project))).then((results) => {
      const live: StatsById = {};
      results.forEach((result, i) => {
        if (result.status === "fulfilled") live[sources[i]!.id] = result.value;
      });
      // Also kept when GitHub refuses, so the next page doesn't ask again straight away.
      writeCache(live);
      if (active) setStats({ ...builtStats, ...live });
    });
    return () => {
      active = false;
    };
  }, []);

  return stats;
}
