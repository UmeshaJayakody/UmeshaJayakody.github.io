# umeshajayakody.github.io

Personal portfolio of Umesha Jayakody, a static site with no build step and no dependencies.

## Preview locally

```bash
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Opening `index.html` directly from disk also works, apart from the 404 page.

## Structure

```
index.html            page content (projects, experience, education…)
404.html              GitHub Pages not-found page
assets/css/style.css  island theme with frosted matte glass (no top bar or menu on phones)
assets/js/            init.js (runs before paint) + waves.js (React Bits Waves behind the contact card) + main.js (interactions)
assets/video/         hero forward-and-back loop (1920px + 960px for phones, no audio, metadata stripped)
assets/img/logo.svg   lime logo, traced from the original (loading screen and tab icon); logo-mark.svg has no background
assets/img/           optimised WebP screenshots and photos (metadata stripped)
assets/fonts/         self-hosted fonts (Bricolage Grotesque, Figtree)
```

## Editing

- **Projects:** each project is one `<article class="project">` in `index.html`. The card shows the summary, and the
  `<template class="details">` inside it holds the screenshots and highlights that open in the pop-up.
  Projects are listed newest first.
- **Theme colours:** CSS variables at the top of `assets/css/style.css` (`--bg`, `--fg`, `--accent`, `--glass`).

## Privacy

- No analytics, cookies, third-party fonts or external scripts. A Content-Security-Policy only allows the site's own files.
- The email address isn't in the HTML as plain text. It is assembled in the browser only when a visitor clicks "Show email address".
- All images are re-encoded with their metadata removed.

## Deploying (GitHub Pages)

1. Create a public repository named `UmeshaJayakody.github.io`.
2. Push this folder to its `main` branch.
3. In **Settings → Pages**, set the source to *Deploy from a branch → `main` / root*.
4. The site appears at <https://umeshajayakody.github.io/>.
