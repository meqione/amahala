# Maharram Verdiyev Portfolio

A small personal portfolio for my work, learning, and projects. Built for SITE 1101 Individual Project 04.

**Live site:** [https://github.com/meqione/amahala](https://meqione.github.io/amahala/)

![Portfolio preview](assets/images/readme-preview.png)

## Features

- Home page with profile, currently-working card, featured project, and saved player status.
- About page with a gamified RPG view: character stats, skill tree, quest log, achievements, and a Bug Hunt boss fight.
- Classic resume view that can be opened in print mode or downloaded as a PDF when `assets/docs/resume.pdf` is added.
- Secret terminal with commands, theme choices, Konami easter egg, XP, and confetti.
- Projects page with tool filters, detail dialogs, image galleries, and lightboxes.
- Connect page with social cards, GitHub stats, and platform XP.
- Shared mobile navigation, keyboard focus, reduced-motion support, saved progress, toasts, and responsive layouts.

## Tech stack

- HTML
- CSS
- Vanilla JavaScript ES modules
- Browser `localStorage`
- Clipboard and Web Audio APIs
- Public GitHub REST API
- VS Code Live Server

No framework, build step, backend, or package manager is used.

## Folder structure

```text
amahala/
├── index.html
├── about.html
├── projects.html
├── connect.html
├── css/
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── game.css
│   └── pages/
├── js/
│   ├── main.js
│   ├── data/
│   ├── game/
│   └── pages/
├── assets/
│   ├── images/
│   └── docs/
├── .nojekyll
└── README.md
```

## Run locally

1. Open the project folder in VS Code.
2. Install the Live Server extension if it is not already installed.
3. Open `index.html`.
4. Click **Go Live** in the VS Code status bar.
5. Open the local address Live Server provides.

This is a static site, so it should also work through any basic local HTTP server. Relative links and ES modules assume the files are served over HTTP rather than opened directly with `file://`.

## How it was built

The site is plain HTML, CSS, and JavaScript with ES modules. It was designed and developed in VS Code with AI assistance for ADA University's SITE 1101 Individual Project 04. Unconfirmed personal details are omitted rather than invented.

## Credits

- Fonts: Space Grotesk, JetBrains Mono, and Press Start 2P from Google Fonts.
- Icons: inline SVG icons stored directly in the HTML and JavaScript. No icon library is required.
- GitHub repository and profile links belong to Maharram Verdiyev.

## Author

**Maharram Verdiyev**

GitHub: https://github.com/meqione

LinkedIn: https://az.linkedin.com/in/maharram-verdiyev-018414382
