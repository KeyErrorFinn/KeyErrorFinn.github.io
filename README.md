# Finnley's developer portfolio

<p align="center">
  <a href="https://github.com/KeyErrorFinn/KeyErrorFinn.github.io/commits/main"><img alt="GitHub last commit" src="https://img.shields.io/github/last-commit/KeyErrorFinn/KeyErrorFinn.github.io" /></a>
  <a href="https://git.finnley.co.uk/"><img alt="Live portfolio" src="https://img.shields.io/badge/live%20portfolio-open-22C55E" /></a>
  <img alt="React" src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=fff" />
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?logo=githubpages&logoColor=fff" />
</p>

The source for [git.finnley.co.uk](https://git.finnley.co.uk/), a responsive portfolio of selected engineering work and current projects.

## What it includes

- **[Home](https://git.finnley.co.uk/)**, laid out like a games console menu. It moves through the projects by itself until you pick one, by click, swipe or arrow keys.
- **[Compact](https://git.finnley.co.uk/compact/)**, every project on one scrolling page.
- Download, star and release numbers read live from GitHub in the browser.
- Links straight to a project, such as `https://git.finnley.co.uk/#crosswire`.
- React and TypeScript, built into finished HTML so the pages show straight away and still work without JavaScript.

## Add a project

1. Put a square icon in `public/assets/icons/`, and any screenshots in `public/assets/projects/`.
2. Add an entry to `content/projects.json`. Projects appear in the order they're listed.
3. Push to `main`. The site tests, builds and publishes itself.

Only these fields are needed:

```json
{
  "id": "my-project",
  "name": "My Project",
  "icon": "my-project.webp",
  "kind": "Desktop utility",
  "platforms": ["Windows"],
  "summary": "One sentence about what it does.",
  "description": "Two or three sentences with more detail.",
  "colors": { "background": "#26401a", "accent": "#b9d873" }
}
```

The rest are optional:

| Field                                | What it does                                                                                                    |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `stats`                              | Up to three numbers. Write one yourself with `value`, or read `downloads`, `stars` or `releases` with `github`. |
| `github`                             | The public repository to read, and which release files count as downloads. Also shows the latest release.       |
| `images`                             | Screenshots. Tall ones sit side by side, a wide one fills the space, and with none the icon is shown.           |
| `highlights`                         | Up to three short points about how it works.                                                                    |
| `tech`, `links`                      | Technology names and buttons. The first link is the main button.                                                |
| `featured`                           | Gives it a full-width row on the compact page.                                                                  |
| `inDevelopment`                      | Marks it as unfinished.                                                                                         |
| `private`                            | Adds a Private badge by the title. Its note is `privateNote` in `content/site.json`.                            |
| `shortName`, `compactImage`, `quote` | A shorter label, a closer crop for the compact page, and a speech bubble beside the icon.                       |

A written stat and a GitHub one can sit side by side:

```json
"stats": [
  { "value": "4 h → 10 min", "label": "for a typical billing run" },
  { "github": "downloads", "label": "app downloads" }
]
```

VS Code suggests the fields as you type. If something is missing or misspelt, the build stops and says what to fix, and the live site stays as it was. The About text, skills, smaller tools and switching speed are in `content/site.json`.

## How the numbers work

The browser asks GitHub for the numbers and keeps them for ten minutes, because GitHub allows 60 anonymous requests an hour. If GitHub can't be reached, the page shows the numbers from the last build. A daily build keeps those fresh. Download counts are rounded down.

## Run it locally

Needs Node 24 or newer.

```bash
npm install
npm run dev
```

`npm test` runs the tests, and `npm run build` makes the finished site in `dist/`.

No project-level licence is currently included.
