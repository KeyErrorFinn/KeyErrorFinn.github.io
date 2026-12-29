import type { CSSProperties } from "react";
import { site } from "../lib/content.ts";
import { fillDownloads, longDate, statValue } from "../lib/format.ts";
import type { Project, StatsById } from "../lib/types.ts";

export const colours = (project: Project) =>
  ({ "--ground": project.colors.background, "--accent": project.colors.accent }) as CSSProperties;

export function Icon({ src, size }: { src: string; size: number }) {
  return <img className="icon" src={`/assets/icons/${src}`} width={size} height={size} alt="" />;
}

const logos = {
  GitHub:
    "M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58l-.02-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.82 1.1.82 2.22l-.02 3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .3Z",
  LinkedIn:
    "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45Z",
};

/** A word on wide screens and the logo on phones. */
export function ProfileLink({ name, url }: { name: keyof typeof logos; url: string }) {
  return (
    <a className="profile" href={url} aria-label={name}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
        <path d={logos[name]} />
      </svg>
      <span>{name}</span>
    </a>
  );
}

/** Sits beside the title. The note opens on hover, keyboard focus or tap. */
export function PrivateBadge({ project }: { project: Project }) {
  if (!project.private) return null;
  const note = `${project.id}-private`;
  return (
    <button
      type="button"
      className="private"
      aria-describedby={note}
      onKeyDown={(event) => event.key === "Escape" && event.currentTarget.blur()}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor">
        <path d="M12 2a5 5 0 0 0-5 5v3H6.5A2.5 2.5 0 0 0 4 12.5v7A2.5 2.5 0 0 0 6.5 22h11a2.5 2.5 0 0 0 2.5-2.5v-7a2.5 2.5 0 0 0-2.5-2.5H17V7a5 5 0 0 0-5-5Zm-2.8 5a2.8 2.8 0 0 1 5.6 0v3H9.2Z" />
      </svg>
      Private
      <span className="private-note" role="tooltip" id={note}>
        {site.privateNote}
      </span>
    </button>
  );
}

export function Stats({ project, stats }: { project: Project; stats: StatsById }) {
  const shown = (project.stats ?? []).flatMap((stat) => {
    const value = statValue(stat, project.id, stats);
    return value === null ? [] : [{ value, label: stat.label }];
  });
  if (!shown.length) return null;
  return (
    <dl className="stats">
      {shown.map(({ value, label }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LatestRelease({ project, stats }: { project: Project; stats: StatsById }) {
  const latest = stats[project.id]?.latest;
  if (!latest) return null;
  return (
    <p className="release">
      Latest release <a href={latest.url}>{latest.version}</a>, {longDate(latest.date)}
    </p>
  );
}

export function Buttons({ project }: { project: Project }) {
  if (!project.links?.length) return null;
  return (
    <div className="buttons">
      {project.links.map(({ label, url }, i) => (
        <a key={url} className={i ? "button" : "button primary"} href={url}>
          {label}
        </a>
      ))}
    </div>
  );
}

export function Highlights({ project, heading: Heading }: { project: Project; heading: "h3" | "h4" }) {
  if (!project.highlights?.length) return null;
  return (
    <div className="highlights">
      {project.highlights.map(({ title, text }) => (
        <div key={title}>
          <Heading>{title}</Heading>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

export function Tech({ project }: { project: Project }) {
  if (!project.tech?.length) return null;
  return (
    <ul className="tech">
      {project.tech.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}

export const Intro = ({ stats }: { stats: StatsById }) => <>{fillDownloads(site.intro, site.downloadsFrom, stats)}</>;

export function AboutText() {
  return (
    <>
      {site.about.map((text) => (
        <p key={text}>{text}</p>
      ))}
      <p>{site.openTo}</p>
      <div className="buttons">
        <a className="button primary" href={site.links.linkedin}>
          Message me on LinkedIn
        </a>
        <a className="button" href={site.links.github}>
          GitHub
        </a>
      </div>
    </>
  );
}

export function Skills() {
  return (
    <dl className="skills">
      {site.skills.map(({ name, items }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Tools() {
  return (
    <div className="tools">
      {site.tools.map((tool) => (
        <a key={tool.url} href={tool.url}>
          <Icon src={tool.icon} size={52} />
          <span>
            <strong>{tool.name}</strong>
            {tool.description}
          </span>
        </a>
      ))}
    </div>
  );
}
