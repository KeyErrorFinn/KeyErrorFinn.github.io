# Finnley's developer portfolio

<p align="center">
  <a href="https://github.com/KeyErrorFinn/KeyErrorFinn.github.io/commits/main"><img alt="GitHub last commit" src="https://img.shields.io/github/last-commit/KeyErrorFinn/KeyErrorFinn.github.io" /></a>
  <a href="https://git.finnley.co.uk/"><img alt="Live portfolio" src="https://img.shields.io/badge/live%20portfolio-open-22C55E" /></a>
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=fff" />
  <img alt="CSS" src="https://img.shields.io/badge/CSS-1572B6?logo=css&logoColor=fff" />
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?logo=githubpages&logoColor=fff" />
</p>

The source for [git.finnley.co.uk](https://git.finnley.co.uk/), a responsive portfolio of selected engineering work and current projects.

## What it includes

- **[Home](https://git.finnley.co.uk/)**, laid out like a games console menu. Picking a project icon, by click, touch or arrow keys, fills the page with that project's screenshots, results and engineering decisions.
- **[Compact](https://git.finnley.co.uk/compact/)**, every project on one scrolling page.
- An About section, a skills list and smaller tools on both pages.
- Links straight to a project, such as `https://git.finnley.co.uk/#crosswire`.
- Responsive HTML and CSS, with a little plain JavaScript for the home page's project picker and no framework. Screenshots, icons and typefaces are all stored with the site.

## Local preview

~~~bash
python -m http.server 8000
~~~

Then open `http://localhost:8000`.

## Deployment

GitHub Pages serves the two HTML pages directly from the configured publishing branch. The `CNAME` file keeps the custom domain attached.

## Files

- `index.html`, the home page, with its styles and script.
- `compact/index.html`, the one-page version.
- `.github/`, the daily job that updates the project numbers.
- `assets/projects/`, project screenshots and the Crosswire walkthrough.
- `assets/icons/`, project icons.
- `assets/fonts/`, Onest, Inter and JetBrains Mono, under the SIL Open Font License.
- `assets/social-card.png`, the sharing preview used by social platforms.
- `assets/favicon.svg`, the browser icon.
- `CNAME`, custom GitHub Pages domain.

## Updating the portfolio

When adding a featured project, keep its summary focused on the problem, implementation, and result. Link to a detailed repository README rather than duplicating setup instructions here. Download, star and release counts update themselves. A daily GitHub Actions workflow runs `.github/scripts/update-stats.mjs`, which reads the public repositories and fills in every element with a `data-stat` attribute. Run **Update project numbers** from the Actions tab to refresh them straight away.

No project-level licence is currently included.
