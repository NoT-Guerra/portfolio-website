# portfolio-website

[![CI](https://github.com/NoT-Guerra/portfolio-website/actions/workflows/ci.yml/badge.svg)](https://github.com/NoT-Guerra/portfolio-website/actions/workflows/ci.yml)

My personal portfolio: a fast, dependency-free static site (HTML, CSS and vanilla JavaScript)
hosted on GitHub Pages.

**Live:** https://not-guerra.github.io/portfolio-website/

## Features

- **Sections**: about, current focus, skills, experience and education, projects, hackathons,
  certifications and contact.
- **Data-driven**: projects, hackathons, certifications and skills live in
  [`data/projects.json`](data/projects.json); adding one means adding one JSON object, no HTML to touch.
- **Project previews**: each card can show a screenshot (`image`, 800×500 JPEG in
  `assets/img/projects/`) and a label such as *Thesis* or *Motorsport*; cards without an image get
  an initials placeholder.
- **Tag filters** generated from the data, featured projects pinned first.
- **Light / dark theme** that follows the system preference and remembers the user's choice
  (applied before first paint, so no flash).
- **Responsive** layout with a mobile menu; **accessible**: skip link, `aria-pressed` filters,
  visible focus, `prefers-reduced-motion` respected.
- **Safe rendering**: every string from the JSON is HTML-escaped before insertion.
- No framework, no build step, no tracking: the page weighs a few KB.

## Adding a certification

Append an object to `certifications` in `data/projects.json`; until the list has an entry the
section shows an "In progress" placeholder:

```json
{ "title": "Certification name", "issuer": "Issuing body", "date": "2027", "url": "https://link-to-credential" }
```

## Run locally

The page loads `data/projects.json` with `fetch`, so it needs to be served over HTTP:

```bash
python -m http.server 8000      # or: npm start
# open http://localhost:8000
```

## Tests

The rendering logic is in pure functions (`assets/js/projects.js`) tested with Node's
built-in test runner, together with a schema check of `projects.json`:

```bash
npm test
```

GitHub Actions runs the tests on every push.

## Deploy

GitHub → **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root**.
The site is published at `https://<user>.github.io/portfolio-website/` after each push.

## Structure

```
index.html              # page skeleton and static sections
assets/css/style.css    # theme variables, layout, responsive rules
assets/img/projects/    # project preview images (800×500 JPEG)
assets/js/projects.js   # pure helpers: escaping, tag collection, filtering, card and certification HTML
assets/js/main.js       # DOM wiring: data loading, filters, theme, mobile menu
data/projects.json      # projects, hackathons, certifications and skills
tests/                  # node:test unit tests
```

## License

Code under [MIT](LICENSE). Text content © Nicholas Guerra.
