export type GitHubStat = "downloads" | "stars" | "releases";
export type Stat = { value: string; label: string } | { github: GitHubStat; label: string };

export interface ProjectImage {
  src: string;
  alt: string;
  crop?: string;
}

export interface GitHubSource {
  repo: string;
  downloads?: string[];
}

export interface Project {
  id: string;
  name: string;
  shortName?: string;
  icon: string;
  kind: string;
  platforms: string[];
  summary: string;
  description: string;
  colors: { background: string; accent: string };
  featured?: boolean;
  inDevelopment?: boolean;
  private?: boolean;
  github?: GitHubSource;
  stats?: Stat[];
  highlights?: { title: string; text: string }[];
  tech?: string[];
  links?: { label: string; url: string }[];
  images?: ProjectImage[];
  compactImage?: ProjectImage;
  quote?: string;
}

export interface RepoStats {
  downloads: number;
  /** Only read for projects that show it, to keep requests down. */
  stars?: number;
  releases: number;
  latest: { version: string; date: string; url: string } | null;
}

/** Repository numbers, keyed by project id. */
export type StatsById = Record<string, RepoStats>;
