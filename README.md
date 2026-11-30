# Mohamed Nennouche: Academic Website

Source code of the personal research website of Mohamed Nennouche, postdoctoral researcher at the Laboratory of Computer Science and Systems (LIS, UMR 7020), Aix-Marseille University.

**Live site:** https://mohamednennouche.github.io (English by default, French under `/fr/`).

## Overview

The site is a statically generated, bilingual (English/French) academic portfolio. It is built with [Astro](https://astro.build) and deployed to GitHub Pages through GitHub Actions. It is designed to meet the WCAG 2.2 AA accessibility guidelines and current search-engine best practices.

- **Content as data.** All content (news, activities, experience, education, courses taught, research statement) is stored as Markdown or YAML files in `src/content/` and `src/data/`. Each file is validated against a schema at build time, so a malformed entry stops the build with an explicit error message and never reaches the live site.
- **Automatic bibliography.** Publications are declared by identifier only: a DOI, resolved through doi.org (CrossRef/DataCite), or a HAL identifier. With the author's idHAL, any new HAL deposit is added automatically. Duplicate records are merged, and the list is refreshed every week.
- **Curriculum vitae.** The LaTeX sources in `cv/` (English and French) are compiled to PDF with [Tectonic](https://tectonic-typesetting.github.io) at each deployment. The downloadable CVs therefore always reflect the latest sources.
- **Design.** The site has a dark "deep water" theme and a light theme. Its interactive background evokes underwater optical wireless links and is disabled when `prefers-reduced-motion` is set.
- **Search-engine optimisation.**
  - Page metadata: per-page metadata, canonical URLs and `hreflang` alternates.
  - Sharing and indexing: Open Graph tags, an XML sitemap and RSS feeds.
  - Structured data: JSON-LD (`Person`, `ScholarlyArticle`).

## Continuous integration and deployment

The workflow `.github/workflows/deploy.yml` runs on every push to `main`, on pull requests, weekly (Monday, 06:00 UTC) and on demand. It performs, in order:

1. installation of dependencies and unit tests (`node --test`);
2. compilation of the LaTeX CVs;
3. retrieval of publication metadata from doi.org and HAL;
4. type and content checks (`astro check`) and the static build;
5. a Lighthouse CI audit (accessibility ≥ 0.95, SEO = 1, best practices ≥ 0.95);
6. deployment to GitHub Pages (pushes to `main`, scheduled and manual runs only).

### One-time repository setup

In the repository, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**. With the default "Deploy from a branch" setting, GitHub runs its own Jekyll build on the raw sources, and that build fails.

## Local development

Requirements: Node.js 24. Optionally, Tectonic on the `PATH` or in `.tools/` to compile the CVs.

```bash
npm install
npm run dev           # development server at http://localhost:4321
npm run cv            # compile cv/*.tex to public/cv/*.pdf
npm run publications  # refresh src/data/publications.json from DOI/HAL
npm test              # unit tests of the publication pipeline
npm run check         # type and content validation
npm run build         # production build in dist/
```

The editing guide, in French, documents the expected format of every content file: [CONTRIBUTING.md](CONTRIBUTING.md).

## Repository structure

```
cv/                    LaTeX sources of the CV (EN, FR); cv/private.tex is local-only
scripts/               CV build and publication retrieval (with tests)
src/content/           news, activities, experience, education, profile, research
src/data/              site identity, publication identifiers, courses taught
src/i18n/ui.ts         interface strings and localised routes
src/views/             page templates shared by both languages
src/pages/             English routes at the root, French routes under fr/
src/scripts/           interactive background
.github/workflows/     CI/CD pipeline
```

## Custom domain

To serve the site from a personal domain:
1. add `public/CNAME` containing the domain name;
2. update `site` in `astro.config.mjs` and the sitemap URL in `public/robots.txt`;
3. configure DNS as described in **Settings → Pages**.