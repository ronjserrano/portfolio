# Your portfolio

A fast, dependency-free portfolio built to live on GitHub Pages. It combines a hand-curated case-study grid with an automatic GitHub repository archive, so existing projects are easy to show off and future projects appear without touching the site.

![Portfolio preview](assets/preview.png)

## What’s included

- Custom responsive design with dark and light themes
- Filterable and searchable project grid
- Accessible case-study dialogs (keyboard and screen-reader friendly)
- Automatic GitHub profile stats and repository archive
- Optional auto-featured repositories via a GitHub topic
- SEO metadata, Open Graph image, JSON-LD, favicon and a custom 404 page
- Zero frameworks, zero dependencies, zero build step
- GitHub Actions workflow for one-click GitHub Pages deployment

## Quick start

1. Download or clone this folder.
2. Open `js/config.js` and replace the placeholder identity details. Search for `EDIT`.
3. Open `js/projects.js` and replace the six sample projects with your own.
4. Add your GitHub username in `js/config.js`:

```js
github: {
  username: "your-github-username",
  profileUrl: "https://github.com/your-github-username",
  // ...
}
```

5. Preview locally:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

> You need a local server rather than double-clicking `index.html`, because the page fetches GitHub’s API.

## How the GitHub sync works

When `github.username` is set:

- Your public profile details, follower count, repository count and total stars are loaded from the GitHub API.
- Up to 100 public repositories are listed in the **Open source** section, newest first.
- Forks and archived repositories are skipped by default.
- Six repositories are shown at first; **Show all repositories** expands the full archive.
- Any repository tagged with the topic **`portfolio`** is also pulled into the main **Selected work** grid as a project card.

To add a repo as an automatic featured project:

1. Open the repository on GitHub.
2. Click the gear icon next to **About**.
3. Add the topic `portfolio`.
4. Make sure the repository has a description and, ideally, a homepage URL.

The data is cached in `sessionStorage` for 20 minutes to stay comfortably under GitHub’s unauthenticated rate limit. Change `cacheMinutes` in `js/config.js` if you want a different window.

## Adding a curated project

Add an object to `PORTFOLIO_PROJECTS` in `js/projects.js`:

```js
{
  id: "project-slug",                 // unique, used in the URL hash
  title: "Project name",
  subtitle: "One-line descriptor",
  category: "full-stack",             // all categories are in PORTFOLIO_CATEGORIES
  year: "2026",
  featured: true,                     // shows the "Featured" label
  art: "dashboard",                   // generated cover style, see below
  accent: "#d8ff5f",                  // cover accent colour
  description: "Short card description.",
  longDescription: "Longer case-study introduction.",
  role: "Your role",
  tags: ["React", "TypeScript"],
  highlights: [
    "A result or interesting engineering detail",
    "Another result"
  ],
  details: [
    { label: "Timeline", value: "8 weeks" },
    { label: "Team", value: "Solo build" },
    { label: "Status", value: "Live" }
  ],
  links: {
    live: "https://example.com",
    repo: "https://github.com/you/project"
  }
}
```

Available `art` styles: `editor`, `components`, `dashboard`, `map`, `terminal`, `mobile`, `mesh`.

Every field except `id` and `title` is optional. If no links are supplied, the dialog shows an “Ask me about this project” action instead of empty buttons.

## Deploying to GitHub Pages

This folder is already set up for GitHub Pages using GitHub Actions.

1. Create a new repository on GitHub, for example `portfolio`.
2. Push these files to the `main` branch.
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, choose **GitHub Actions**.
5. Push to `main`, or run the **Deploy portfolio** workflow manually from the Actions tab.

Your site will be available at:

```
https://YOUR-USERNAME.github.io/portfolio/
```

For a user site (`https://YOUR-USERNAME.github.io`), name the repository `YOUR-USERNAME.github.io` instead.

> After deploying, update `seo.url` in `js/config.js` to your live URL so Open Graph links and structured data are absolute.

## Customizing

| What | Where |
| --- | --- |
| Name, role, location, email, availability | `js/config.js` → `identity` |
| Hero heading and introduction | `js/config.js` → `hero` |
| About copy and principles | `js/config.js` → `about` |
| Social links | `js/config.js` → `socials` |
| Toolkit marquee | `js/config.js` → `skills` |
| About stack columns | `js/config.js` → `stack` |
| GitHub username and behaviour | `js/config.js` → `github` |
| SEO title, description, URL | `js/config.js` → `seo` |
| Curated case studies | `js/projects.js` |
| Colours and type | `css/styles.css` → `:root` tokens |
| 404 page | `404.html` |

### Updating the social preview image

`assets/og-image.png` is the image shown when your site is shared. After changing your name and tagline, update `assets/og-template.html` and re-export it at **1200 × 630**. The included design uses the same fonts and palette as the site.

## Browser support

Modern evergreen browsers. The site uses CSS custom properties, `color-mix()`, native `<dialog>`, `IntersectionObserver` and ES2020 syntax. If JavaScript is disabled, the static landing page remains readable, but the project grid and GitHub sync require it.

## License

Personal template. Replace the sample content and make it yours. The sample project copy and design can be used and modified freely.
