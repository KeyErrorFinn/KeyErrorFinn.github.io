import { useState } from "react";
import { projectImage, projects, site, sizeOf } from "../lib/content.ts";
import type { Project } from "../lib/types.ts";
import { useStats } from "../lib/useStats.ts";
import { AboutText, Buttons, Highlights, Icon, Intro, PrivateBadge, Skills, Stats, Tech, Tools, colours } from "./common.tsx";
import { Lightbox, type Enlarged } from "./Lightbox.tsx";
import { Media, type Enlarge } from "./Media.tsx";

const released = projects.filter((project) => !project.inDevelopment);
const featured = released.filter((project) => project.featured);
const others = released.filter((project) => !project.featured);
const inDevelopment = projects.filter((project) => project.inDevelopment);

function Tile({ project, enlarge }: { project: Project; enlarge: Enlarge }) {
  return (
    <article className="card tile" id={project.id} style={colours(project)}>
      <div className="text">
        <div className="title">
          <h3>
            <Icon src={project.icon} size={46} />
            {project.name}
          </h3>
          <PrivateBadge project={project} />
        </div>
        <p>
          <strong>{project.summary}</strong> {project.description}
        </p>
      </div>
      <Media project={project} compact enlarge={enlarge} />
      <div className="tile-foot">
        <Tech project={project} />
        <Buttons project={project} />
      </div>
    </article>
  );
}

export function Compact() {
  const stats = useStats();
  const [enlarged, setEnlarged] = useState<Enlarged | null>(null);
  const enlarge: Enlarge = (project, image) => setEnlarged({ project, image });

  return (
    <>
      <header className="wrap">
        <a className="brand" href="/">
          <b>~/</b>
          {site.name.toLowerCase()}
        </a>
        <nav>
          <a className="wide-only" href="#work">
            Projects
          </a>
          <a href="#about">About</a>
          <a href={site.links.github}>GitHub</a>
          <a href={site.links.linkedin}>LinkedIn</a>
        </nav>
      </header>
      <main className="wrap">
        <div className="hero">
          <div>
            <p className="prompt">
              <b>$</b> whoami
            </p>
            <h1>{site.headline}</h1>
            <p className="intro">
              I’m {site.name}, based in {site.location}. <Intro stats={stats} />
            </p>
            <div className="buttons">
              <a className="button primary" href="#work">
                View projects
              </a>
              <a className="button" href={site.links.linkedin}>
                Message me on LinkedIn
              </a>
            </div>
          </div>
          <div className="collage">
            {site.compactCollage.map((src) => (
              <img key={src} src={projectImage(src)} {...sizeOf(src)} alt="" />
            ))}
          </div>
        </div>

        <section id="work">
          <h2>Projects</h2>
          {featured.map((project) => (
            <article key={project.id} className="card row" id={project.id} style={colours(project)}>
              <div className="text">
                <div className="title">
                  <h3>
                    <Icon src={project.icon} size={54} />
                    {project.name}
                  </h3>
                  <PrivateBadge project={project} />
                </div>
                <p>{project.description}</p>
                <Stats project={project} stats={stats} />
                <Tech project={project} />
                <Buttons project={project} />
              </div>
              <Media project={project} compact enlarge={enlarge} />
              <Highlights project={project} heading="h4" />
            </article>
          ))}
          <div className="tiles">
            {others.map((project) => (
              <Tile key={project.id} project={project} enlarge={enlarge} />
            ))}
          </div>
        </section>
        {inDevelopment.length > 0 && (
          <section>
            <h2>In development</h2>
            <div className="tiles">
              {inDevelopment.map((project) => (
                <Tile key={project.id} project={project} enlarge={enlarge} />
              ))}
            </div>
          </section>
        )}
        <section>
          <h2>Smaller tools and mods</h2>
          <Tools />
        </section>
        <section id="about">
          <div className="about">
            <div>
              <h2>About me</h2>
              <AboutText />
            </div>
            <Skills />
          </div>
        </section>
      </main>
      <footer className="wrap">
        {site.footnote} <a href="/">See the interactive version</a>
      </footer>
      <Lightbox open={enlarged} onChange={setEnlarged} />
    </>
  );
}
