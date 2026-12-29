// Checks the content files, measures the images and reads the current GitHub numbers.
// Runs before every build and dev start, and writes src/generated.json.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Ajv } from "ajv";
import { imageSizeFromFile } from "image-size/fromFile";
import { fetchRepoStats, withGitHub } from "../src/lib/github.ts";
import type { Project, StatsById } from "../src/lib/types.ts";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const OUT = "src/generated.json";
const problems: string[] = [];

const file = read("content/projects.json");
const site = read("content/site.json");
const ajv = new Ajv({ allErrors: true });
if (!ajv.validate(read("content/projects.schema.json"), file)) {
  for (const error of ajv.errors ?? []) {
    const extra = error.params.additionalProperty;
    problems.push(`projects.json ${error.instancePath || "/"} ${extra ? `has an unknown field "${extra}"` : error.message}`);
  }
}
const projects: Project[] = Array.isArray(file.projects) ? file.projects : [];

const ids = projects.map((project) => project.id);
for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) problems.push(`two projects use the id "${id}"`);
for (const id of site.downloadsFrom) {
  if (!projects.some((project) => project.id === id && project.github))
    problems.push(`site.json downloadsFrom: "${id}" has no github entry`);
}
for (const project of projects) {
  if (!project.github && project.stats?.some((stat) => "github" in stat))
    problems.push(`${project.id}: a stat reads from GitHub but there is no github entry`);
}

for (const icon of [...projects, ...site.tools].map((item) => item.icon)) {
  if (!existsSync(`public/assets/icons/${icon}`)) problems.push(`missing icon public/assets/icons/${icon}`);
}
const sizes: Record<string, number[]> = {};
const images = projects.flatMap((project) => [...(project.images ?? []), ...(project.compactImage ? [project.compactImage] : [])]);
for (const src of new Set([...images.map((image) => image.src), ...site.compactCollage])) {
  const path = `public/assets/projects/${src}`;
  if (!existsSync(path)) {
    problems.push(`missing image ${path}`);
    continue;
  }
  const { width, height } = await imageSizeFromFile(path);
  sizes[src] = [width, height];
}
if (problems.length) {
  console.error(`Content problems:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
  process.exit(1);
}

let stats: StatsById = existsSync(OUT) ? read(OUT).stats : {};
const token = process.env.GITHUB_TOKEN;
try {
  const live = await Promise.all(
    withGitHub(projects).map(
      async (project) => [project.id, await fetchRepoStats(project, token ? { Authorization: `Bearer ${token}` } : {})] as const,
    ),
  );
  stats = Object.fromEntries(live);
} catch (error) {
  // Publishing without numbers would be worse than keeping the site that is already up.
  if (process.env.CI || !Object.keys(stats).length) throw error;
  console.warn(`Using the last known numbers. ${(error as Error).message}`);
}
writeFileSync(OUT, `${JSON.stringify({ sizes, stats }, null, 2)}\n`);
console.log(`${projects.length} projects ready.`);
