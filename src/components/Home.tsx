import { useCallback, useEffect, useRef, useState, type PointerEvent, type TouchEvent } from "react";
import { projects, site } from "../lib/content.ts";
import { useStats } from "../lib/useStats.ts";
import {
  AboutText,
  Buttons,
  Highlights,
  Icon,
  Intro,
  LatestRelease,
  PrivateBadge,
  ProfileLink,
  Skills,
  Stats,
  Tools,
  colours,
} from "./common.tsx";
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

  // Switching by itself: on until the visitor picks something. The countdown stops while the projects
  // are out of sight, and once it's full it waits for a visitor who is busy with the current one.
  const [playing, setPlaying] = useState(true);
  const [due, setDue] = useState(false);
  const [away, setAway] = useState(false);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const busyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stopped = away || enlarged !== null;
  const waiting = stopped || busy || focused;

  const picker = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const touch = useRef({ x: 0, y: 0 });
  const current = projects[index]!;

  const pick = useCallback(
    (next: number, options: { focus?: boolean } = {}) => {
      setPlaying(false);
      setDue(false);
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
      setDue(false);
      setIndex(linked);
      return true;
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!openLinked() && calm) setPlaying(false);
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

  useEffect(() => {
    if (!due || waiting) return;
    setDue(false);
    setBackwards(false);
    setIndex(wrap(index + 1));
  }, [due, waiting, index]);

  // Keeps the chosen icon in view when the row is too long for the screen.
  useEffect(() => {
    const row = picker.current!;
    const button = row.querySelectorAll("button")[index]!;
    row.scrollTo({ left: button.offsetLeft - row.clientWidth / 2 + button.offsetWidth / 2 });
  }, [index]);

  // Phones tint the bar around the page with this.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", current.colors.background);
  }, [current]);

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
                {site.role}
                <span className="wide-only">, {site.location}</span>
              </span>
            </h1>
            <a className="available" href="#about">
              <span>
                {site.availability}
                <span className="phone-only"> in {site.location}</span>
              </span>
            </a>
            <nav>
              <a className="wide-only" href="#about">
                About
              </a>
              <ProfileLink name="GitHub" url={site.links.github} />
              <ProfileLink name="LinkedIn" url={site.links.linkedin} />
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
                          style={{ animationDuration: `${site.secondsPerProject}s`, animationPlayState: stopped ? "paused" : "running" }}
                          onAnimationEnd={() => setDue(true)}
                        />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="autoplay"
                aria-label={playing ? "Pause automatic switching" : "Play projects automatically"}
                onClick={() => {
                  setDue(false);
                  setPlaying(!playing);
                }}
              >
                <span className="autoplay-icon">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                    {playing ? (
                      <path d="M8.5 5A1.5 1.5 0 0 1 10 6.5v11a1.5 1.5 0 0 1-3 0v-11A1.5 1.5 0 0 1 8.5 5Zm7 0A1.5 1.5 0 0 1 17 6.5v11a1.5 1.5 0 0 1-3 0v-11A1.5 1.5 0 0 1 15.5 5Z" />
                    ) : (
                      <path d="M8 6.3v11.4a1.2 1.2 0 0 0 1.83 1.02l9.2-5.7a1.2 1.2 0 0 0 0-2.04l-9.2-5.7A1.2 1.2 0 0 0 8 6.3Z" />
                    )}
                  </svg>
                </span>
                <span className="autoplay-text">{playing ? "Pause" : "Play"}</span>
              </button>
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
                    <div className="title">
                      <h2>{project.name}</h2>
                      <PrivateBadge project={project} />
                    </div>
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
