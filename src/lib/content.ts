import projectsFile from "../../content/projects.json";
import site from "../../content/site.json";
import generated from "../generated.json";
import type { Project, ProjectImage, StatsById } from "./types.ts";

export { site };
export const projects = projectsFile.projects as Project[];
/** Numbers read when the site was built. Shown until the live ones arrive. */
export const builtStats = generated.stats as StatsById;

const sizes = generated.sizes as Record<string, number[]>;
export const sizeOf = (src: string) => {
  const [width = 1, height = 1] = sizes[src] ?? [];
  return { width, height };
};
export const projectImage = (src: string) => `/assets/projects/${src}`;
export const isTall = (image: ProjectImage) => sizeOf(image.src).height > sizeOf(image.src).width;
