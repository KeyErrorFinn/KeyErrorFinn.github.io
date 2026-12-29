// Writes the finished HTML into each built page, so it shows before the JavaScript runs.
import { readFileSync, rmSync, writeFileSync } from "node:fs";

const server = new URL("../.server/server.js", import.meta.url).href;
const { renderPage } = (await import(server)) as { renderPage: (page: "home" | "compact") => string };
for (const [page, path] of [
  ["home", "dist/index.html"],
  ["compact", "dist/compact/index.html"],
] as const) {
  const html = readFileSync(path, "utf8");
  if (!html.includes("<!--app-->")) throw new Error(`${path} has no place for the page content`);
  writeFileSync(
    path,
    html.replace("<!--app-->", () => renderPage(page)),
  );
}
rmSync(".server", { recursive: true });
