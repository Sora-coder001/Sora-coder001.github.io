# Sourabh Salunke - Portfolio

Personal portfolio site built with [Hugo](https://gohugo.io/) (no theme). Deployed to GitHub Pages by `.github/workflows/hugo.yaml` on every push to `main`.

## Edit the content

All text, numbers and links live in **`data/portfolio.json`**. Edit that file and the page updates.

- `highlights`: the three big numbers in the hero.
- Resume: put the PDF at `static/Sourabh_Salunke_Resume.pdf` and the "Resume (PDF)" links appear automatically.
- Link preview image: put it at `static/images/preview.png` (1200x630) and it's used for LinkedIn/Slack previews; until then the portrait is used.

## Run it locally

Hugo extended 0.169.0 is installed at `~/.local/bin/hugo` (already on your PATH).

```sh
cd "~/Documents/Portfolio website/portfolio-site"
hugo server          # live preview at http://localhost:1313, reloads as you edit
hugo --gc --minify   # production build into public/
```

## Where things are

- `layouts/index.html`: the page structure
- `assets/css/main.css`: the design (navy board, chalk colours, motion)
- `assets/js/main.js`: animations (count-up figures, chalk underlines, sketch draw-in, nav marker); all respect "reduce motion"
- `static/`: portrait, favicon, self-hosted Sora font
- `themes/hugo-profile/`: the old theme, no longer used; safe to delete
