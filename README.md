# Dhrumil Thakar — Freelance Backend Portfolio

A static, single-page portfolio for .NET APIs, PostgreSQL, production fixes, and Android development. It highlights production experience at Meditab Software and personal projects with links to their source.

## Preview locally

Open `index.html` or run this command from the repository root:

```bash
python -m http.server 8080
```

Then open http://localhost:8080. No build step is required.

## Update the site

- Edit services, case studies, project links, and contact details in `index.html`.
- Edit colors, typography, and components in `css/style.css`. Breakpoints and print styles are in `css/responsive.css`.
- `js/main.js` handles the appearance toggle, mobile menu, service preselection, email copying, and inquiry status messages. The inquiry form and email link also work without JavaScript.
- Replace `assets/Dhrumil_Thakar_Resume.pdf` to update both résumé links. Keep the existing filename.
- The form uses the existing Formspree action. To change the inbox or form, update the form action and the direct email address in `index.html`.

## Deployment

Serve the repository root with GitHub Pages or another static host. The existing GitHub Pages address is https://dhrumilthakar.github.io/Portfolio/.
