import { describe, expect, it } from "vitest";
import { fillDownloads, roundedDown, statValue } from "./format.ts";
import { fileMatcher, summarise } from "./github.ts";

const release = (tag_name: string, published_at: string, files: Record<string, number>, extra = {}) => ({
  tag_name,
  published_at,
  html_url: `https://example.com/${tag_name}`,
  draft: false,
  prerelease: false,
  assets: Object.entries(files).map(([name, download_count]) => ({ name, download_count })),
  ...extra,
});

describe("download counts", () => {
  it("rounds down and never shows 0+", () => {
    expect([1542, 1500, 1499, 106, 100, 99, 72, 10, 9, 0].map(roundedDown)).toEqual([
      "1,500+",
      "1,500+",
      "1,400+",
      "100+",
      "100+",
      "90+",
      "70+",
      "10+",
      "9",
      "0",
    ]);
  });

  it("matches whole file names only", () => {
    const counts = fileMatcher(["*.exe", "*HY320Pro-*.apk"]);
    expect(["app.exe", "TV-HY320Pro-Basic.apk"].every(counts)).toBe(true);
    expect(["app.exe.sha256", "Settings-Starter.apk", "app-exe"].some(counts)).toBe(false);
  });

  it("ignores drafts and picks the newest full release", () => {
    const stats = summarise(
      [
        release("v1.1.0-hotfix", "2026-12-02T00:00:00Z", { "a.exe": 5, "a.txt": 50 }),
        release("v1.0.0", "2026-12-01T00:00:00Z", { "a.exe": 7 }),
        release("v2.0.0", "2026-12-04T00:00:00Z", { "a.exe": 1 }, { prerelease: true }),
        release("v3.0.0", "2026-12-05T00:00:00Z", { "a.exe": 100 }, { draft: true }),
      ],
      4,
      ["*.exe"],
    );
    expect(stats).toMatchObject({ downloads: 13, releases: 3, stars: 4, latest: { version: "v1.1.0" } });
  });
});

describe("stats on the page", () => {
  const repo = (downloads: number) => ({ downloads, stars: 48, releases: 15, latest: null });

  it("mixes written values with GitHub ones, and hides what isn't known", () => {
    expect(statValue({ value: "4 h → 10 min", label: "" }, "x", {})).toBe("4 h → 10 min");
    expect(statValue({ github: "downloads", label: "" }, "x", { x: repo(1542) })).toBe("1,500+");
    expect(statValue({ github: "stars", label: "" }, "x", { x: repo(1542) })).toBe("48");
    expect(statValue({ github: "stars", label: "" }, "x", {})).toBeNull();
    expect(statValue({ github: "stars", label: "" }, "x", { x: { ...repo(1), stars: undefined } })).toBeNull();
  });

  it("keeps 'more than' true at an exact hundred", () => {
    const fill = (a: number, b: number) => fillDownloads("{downloads}", ["a", "b"], { a: repo(a), b: repo(b) });
    expect([fill(1542, 106), fill(1500, 100), fill(1500, 101)]).toEqual(["1,600", "1,500", "1,600"]);
  });
});
