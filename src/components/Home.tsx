import { useCallback, useEffect, useRef, useState, type PointerEvent, type TouchEvent } from "react";
import { projects, site } from "../lib/content.ts";
import { useStats } from "../lib/useStats.ts";
import { AboutText, Buttons, Highlights, Icon, Intro, LatestRelease, Skills, Stats, Tools, colours } from "./common.tsx";
import { Lightbox, type Enlarged } from "./Lightbox.tsx";
import { Media } from "./Media.tsx";

const MOVING_POINTER_HOLD = 5000;
const wrap = (index: number) => (index + projects.length) % projects.length;
const fromHash = () => projects.findIndex((project) => `#${project.id}` === location.hash);

export function Home() {
  const stats = useStats();
  const [index, setIndex] = useState(0);
  const [backwards, setBackwards] = useState(false);
  const [enlarged, setEnlarged] = useState<Enlarged | null>(null);

  // Switching by itself: on until the visitor picks something, and on hold while they're busy.
  const [canPlay, setCanPlay] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [away, setAway] = useState(false);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const busyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onHold = away || busy || focused || enlarged !== null;

  const picker = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const touch = useRef({ x: 0, y: 0 });
  const current = projects[index]!;

  const pick = useCallback(
    (next: number, options: { focus?: boolean } = {}) => {
      setPlaying(false);
      setBackwards(wrap(next) < index);
      setIndex(wrap(next));
      history.replaceState(null, "", `#${projects[wrap(next)]!.id}`);
      if (options.focus) picker.current?.querySelectorAll("button")[wrap(next)]?.focus({ preventScroll: true });
    },
    [index],
  );

  useEffect(() => {
    const openLinked = () => {
      const linked = fromHash();
      if (linked < 0) return false;
      setPlaying(false);
      setIndex(linked);
      return true;
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCanPlay(!calm);
    if (!openLinked()) setPlaying(!calm);
    addEventListener("hashchange", openLinked);
    return () => removeEventListener("hashchange", openLinked);
  }, []);

  useEffect(() => {
    let onScreen = true;
    const update = () => setAway(document.hidden || !onScreen);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry?.isIntersecting ?? true;
        update();
      },
      { threshold: 0.5 },
    );
    observer.observe(picker.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || hero.current!.getBoundingClientRect().bottom < 200) return;
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      pick(index + step, { focus: picker.current!.contains(document.activeElement) });
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [index, pick]);

  // Keeps the chosen icon in view when the row is too long for the screen.
  useEffect(() => {
    const row = picker.current!;
    const button = row.querySelectorAll("button")[index]!;
    row.scrollTo({ left: button.offsetLeft - row.clientWidth / 2 + button.offsetWidth / 2 });
  }, [index]);

  const onPointer = (event: PointerEvent) => {
    clearTimeout(busyTimer.current);
    setBusy(true);
    // Never swap the page from under a pointer that is resting on a link.
    if (event.pointerType === "mouse" && (event.target as Element).closest("a, button")) return;
    busyTimer.current = setTimeout(() => setBusy(false), MOVING_POINTER_HOLD);
  };
  const onPointerLeave = () => {
    clearTimeout(busyTimer.current);
    setBusy(false);
  };
  const onTouchEnd = (event: TouchEvent) => {
    const end = event.changedTouches[0]!;
    const x = end.clientX - touch.current.x;
    if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(end.clientY - touch.current.y)) pick(index + (x < 0 ? 1 : -1));
  };

  return (
    <>
      <main>
        <div className="home" ref={hero} style={colours(current)}>
          <header className="wrap">
            <img className="photo" src="/assets/finnley.webp" width="56" height="56" alt="" />
            <h1>
              <strong>{site.name}</strong>
              <span>
                {site.role}, {site.location}
              </span>
            </h1>
            <a className="available" href="#about">
              {site.availability}
            </a>
            <nav>
              <a href="#about">About</a>
              <a href={site.links.github}>GitHub</a>
              <a href={site.links.linkedin}>LinkedIn</a>
            </nav>
          </header>

          <div className="wrap">
            <div className="chooser">
              <div className="picker" ref={picker} role="group" aria-label="Pick a project">
                {projects.map((project, i) => (
                  <button key={project.id} type="button" aria-pressed={i === index} aria-label={project.name} onClick={() => pick(i)}>
                    <Icon src={project.icon} size={136} />
                    <span className="label" aria-hidden="true">
                      {project.shortName ?? project.name}
                    </span>
                    {i === index && playing && (
                      <span className="progress">
                        <span
                          style={{ animationDuration: `${site.secondsPerProject}s`, animationPlayState: onHold ? "paused" : "running" }}
                          onAnimationEnd={() => {
                            setBackwards(false);
                            setIndex(wrap(index + 1));
                          }}
                        />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="controls">
                <button type="button" className="round" aria-label="Previous project" onClick={() => pick(index - 1)}>
                  ←
                </button>
                {canPlay && (
                  <button
                    type="button"
                    className="round"
                    aria-label={playing ? "Stop switching projects automatically" : "Switch projects automatically"}
                    title={playing ? "Stop automatic switching" : "Switch automatically"}
                    onClick={() => setPlaying(!playing)}
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
                      {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
                    </svg>
                  </button>
                )}
                <button type="button" className="round" aria-label="Next project" onClick={() => pick(index + 1)}>
                  →
                </button>
              </div>
            </div>

            <div
              className={backwards ? "stage backwards" : "stage"}
              onPointerMove={onPointer}
              onPointerDown={onPointer}
              onPointerLeave={onPointerLeave}
              onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
              onBlur={() => setFocused(false)}
              onTouchStart={(event) => {
                touch.current = { x: event.touches[0]!.clientX, y: event.touches[0]!.clientY };
              }}
              onTouchEnd={onTouchEnd}
            >
              {projects.map((project, i) => (
                <article key={project.id} className="panel" style={colours(project)} hidden={i !== index}>
                  <div className="text">
                    <h2>{project.name}</h2>
                    <p className="meta">
                      <span>{project.kind}</span>
                      <span>{project.platforms.join(", ")}</span>
                      {project.inDevelopment && <span>In development</span>}
                    </p>
                    <p className="lead">{project.description}</p>
                    <Stats project={project} stats={stats} />
                    <Buttons project={project} />
                    <LatestRelease project={project} stats={stats} />
                  </div>
                  <Media project={project} enlarge={(p, image) => setEnlarged({ project: p, image })} />
                  <Highlights project={project} heading="h3" />
                </article>
              ))}
            </div>
            <p className="all">
              <a href="/compact/">See every project on one page</a>
            </p>
          </div>
        </div>

        <div className="wrap lower">
          <section id="about">
            <h2>About me</h2>
            <p>
              <Intro stats={stats} />
            </p>
            <AboutText />
          </section>
          <section>
            <h2>What I work with</h2>
            <Skills />
          </section>
          <section className="full">
            <h2>Smaller tools and mods</h2>
            <Tools />
          </section>
        </div>
      </main>
      <footer className="wrap">{site.footnote}</footer>
      <Lightbox open={enlarged} onChange={setEnlarged} />
    </>
  );
}
