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

- An opening section that introduces me with real product screenshots.
- Full-width sections for Ocarina Journal and Crosswire, each in its own colours, with the engineering decisions behind them.
- Cards for other shipped projects, then work in development, smaller tools, an About section and a skills list.
- Each project's own icon beside its name.
- Light and dark themes that follow the visitor's system setting.
- Responsive, accessible HTML and CSS with no JavaScript or framework. Screenshots, icons and the typeface are all stored with the site.

## Local preview

~~~bash
python -m http.server 8000
~~~

Then open `http://localhost:8000`.

## Deployment

GitHub Pages serves `index.html` and `styles.css` directly from the configured publishing branch. The `CNAME` file keeps the custom domain attached.

## Files

- `index.html`, page structure, project write-ups, and social metadata.
- `styles.css`, layout, themes, and project colours.
- `assets/projects/`, project screenshots and the Crosswire walkthrough.
- `assets/icons/`, project icons.
- `assets/fonts/`, Schibsted Grotesk, under the SIL Open Font License.
- `assets/social-card.png`, the sharing preview used by social platforms.
- `assets/favicon.svg`, the browser icon.
- `CNAME`, custom GitHub Pages domain.

## Updating the portfolio

When adding a featured project, keep its summary focused on the problem, implementation, and result. Link to a detailed repository README rather than duplicating setup instructions here. Download and star counts are written into the page by hand, so update them and the date in the footer together.

No project-level licence is currently included.
