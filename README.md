# Dhrumil Thakar — Freelance Backend Portfolio

A responsive portfolio for scoped .NET APIs, PostgreSQL work, and backend fixes. It highlights production experience at Meditab, public project repositories, a browser-only project lab, and a project inquiry form.

## Preview locally

Run this command from the repository root to preview the site and interactive portrait:

```bash
python -m http.server 8080
```

Open http://localhost:8080. The static site has no build step.

## Update the site

- Edit role dates, services, project links, and contact details in `index.html`.
- Edit layouts and colors in `css/style.css` and breakpoints in `css/responsive.css`.
- `js/main.js` manages theme persistence, service preselection, email copying, and the prefilled inquiry draft.
- The homepage portrait uses `assets/linkedin-portrait.webp`. The canvas interaction is in `js/portrait.js`.
- `js/terminal.js` controls the statement-by-statement intro, replay, and portfolio commands. Use **Commands** on the homepage and try `help`, `whoami`, `projects`, `experience`, or `contact`. It runs in the browser and only returns portfolio information and links.
- `js/project-lab.js` runs the interactive examples locally. The source links open the actual project repositories.
- Replace `assets/Dhrumil_Thakar_Resume.pdf` to update both résumé links.
- The inquiry form submits through Web3Forms. Update the public form access key in `index.html` if the Web3Forms configuration changes. If delivery can’t be confirmed, visitors can open a prefilled email or copy the submitted brief.
- See [CLIENT-OUTREACH.md](CLIENT-OUTREACH.md) for lead research and outreach copy.

## Deployment

Serve the repository root on GitHub Pages or another static host. The existing site address is https://dhrumilthakar.github.io/Portfolio/.
