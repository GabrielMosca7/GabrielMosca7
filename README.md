# Gabriel Mosca — Portfolio

Personal portfolio for business, data and BI analyst roles. Plain HTML, CSS and JavaScript with no build step, hosted free on GitHub Pages.

Live site: https://gabrielmosca7.github.io/GabrielMosca7/

## Structure

| Path | What it is |
|---|---|
| `index.html` | Home: hero, at-a-glance summary, selected work, skills matrix, about, contact |
| `work/` | Case studies: S.B. Tiling, Maple & Bean, MNQ Replay Desk |
| `projects/` | The five live demos (unchanged) |
| `assets/site.css`, `assets/site.js` | Shared styles and behaviour for every page |
| `assets/img/` | Real screenshots of each project (WebP) |
| `assets/og.png` | Preview image shown when the link is shared |
| `404.html`, `robots.txt`, `sitemap.xml` | Not-found page and search-engine files |

## Things to fill in

1. **LinkedIn:** in `assets/site.js`, set `linkedin: 'https://www.linkedin.com/in/your-handle'`. The LinkedIn buttons appear on every page.
2. **Résumé:** upload your résumé as `resume.pdf` next to `index.html`. The résumé buttons appear automatically once the file exists.

## If you rename the repository

If the repository is renamed to `GabrielMosca7.github.io`, the site moves to `https://gabrielmosca7.github.io/`. Then:
- In `404.html`, replace `/GabrielMosca7/` with `/`.
- In all pages, `robots.txt` and `sitemap.xml`, replace `https://gabrielmosca7.github.io/GabrielMosca7/` with `https://gabrielmosca7.github.io/`.

## Design

The site uses the "analyst's bulletin" design language: Libre Caslon Text headlines, Public Sans text, one teal brand colour and one red for the single finding per view, light and dark themes, and project marks drawn from each project's data (in `assets/site.js`).

**To go back to the previous blue design:** it is saved on the `design-v2-blue` branch. Ask Claude to restore it, or on GitHub open the branch, then copy its files back onto `main`.

## Updating

Edit a file on GitHub (pencil icon) or upload a new version. The live site updates within a few minutes.
