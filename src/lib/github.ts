import type { GitHubSource, Project, RepoStats } from "./types.ts";

interface Release {
  tag_name: string;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  assets: { name: string; download_count: number }[];
}

const escape = (text: string) => text.replace(/[.+?^${}()|[\]\\]/g, "\\$&");

/** Turns a pattern such as "*.exe" into a check on a whole file name. */
export function fileMatcher(patterns: string[]) {
  const tests = patterns.map((pattern) => new RegExp(`^${pattern.split("*").map(escape).join(".*")}$`));
  return (name: string) => tests.some((test) => test.test(name));
}

export function summarise(releases: Release[], stars: number | undefined, patterns: string[] = []): RepoStats {
  const published = releases.filter((release) => !release.draft);
  const counts = fileMatcher(patterns);
  const newest = published.filter((release) => !release.prerelease).sort((a, b) => b.published_at.localeCompare(a.published_at))[0];
  return {
    stars,
    releases: published.length,
    downloads: published
      .flatMap((release) => release.assets)
      .filter((asset) => counts(asset.name))
      .reduce((total, asset) => total + asset.download_count, 0),
    latest: newest
      ? { version: newest.tag_name.match(/^v?\d+(\.\d+)*/)?.[0] ?? newest.tag_name, date: newest.published_at, url: newest.html_url }
      : null,
  };
}

async function get<T>(path: string, headers: Record<string, string>): Promise<T> {
  const response = await fetch(`https://api.github.com/repos/${path}`, {
    headers: { Accept: "application/vnd.github+json", ...headers },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

/** Used by the visitor's browser and by the build, so both count the same way. */
export async function fetchRepoStats(
  { github: source, stats = [] }: Project & { github: GitHubSource },
  headers: Record<string, string> = {},
): Promise<RepoStats> {
  const allReleases = async () => {
    const releases: Release[] = [];
    for (let page = 1; ; page++) {
      const batch = await get<Release[]>(`${source.repo}/releases?per_page=100&page=${page}`, headers);
      releases.push(...batch);
      if (batch.length < 100) return releases;
    }
  };
  const showsStars = stats.some((stat) => "github" in stat && stat.github === "stars");
  const [releases, repo] = await Promise.all([
    allReleases(),
    showsStars ? get<{ stargazers_count: number }>(source.repo, headers) : undefined,
  ]);
  return summarise(releases, repo?.stargazers_count, source.downloads);
}

export const withGitHub = (projects: Project[]) =>
  projects.filter((project): project is Project & { github: GitHubSource } => project.github !== undefined);
