import type { CSSProperties } from "react";
import { site } from "../lib/content.ts";
import { fillDownloads, longDate, statValue } from "../lib/format.ts";
import type { Project, StatsById } from "../lib/types.ts";

export const colours = (project: Project) =>
  ({ "--ground": project.colors.background, "--accent": project.colors.accent }) as CSSProperties;

export function Icon({ src, size }: { src: string; size: number }) {
  return <img className="icon" src={`/assets/icons/${src}`} width={size} height={size} alt="" />;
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
