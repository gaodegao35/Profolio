# Gaode Gao · Portfolio

The portfolio of Gaode Gao, Carnegie Mellon HCII: AI products designed, built and tested with the people they are for.

It is a plain static site: HTML, one stylesheet and one script. There is no build step and nothing to install.

## Pages

| File | Page |
|---|---|
| `index.html` | Homepage: avatar, project carousel, research, more projects, path |
| `calculus.html` | Calculus Teachable Agent |
| `intelligent-scrolling.html` | Intelligent Scrolling |
| `accounting.html` | Interactive Accounting Course & AI Danny |
| `asl-master.html` | ASL Master |
| `cover-letter-agent.html` | Cover Letter Agent |
| `translator.html` | Tone-aware Translator |
| `word2world.html` | Word2World |
| `brand.html` | A consumer brand |

`site.css` holds the rules that adapt the layout to phones, tablets and large screens. `site.js` runs the avatar turntable, the project carousel, the screenshot viewers and the tone demo. Images are in `assets/`. `Gaode-Gao-Resume.pdf` is the résumé linked from the nav and the footer; replace the file to update it.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

Import this repository in Vercel with the framework preset "Other" and no build command. `vercel.json` turns on clean URLs, so `calculus.html` is served at `/calculus`.

## Search engines

Every page asks search engines not to list the site: a `noindex` meta tag in each page and an `X-Robots-Tag` header set in `vercel.json`. `robots.txt` still allows crawling, because a crawler has to load a page to see that rule. To make the site searchable again, remove the meta tag from each page and the `headers` block from `vercel.json`.

## Visitor analytics

Every page loads the Umami Cloud script, which records page views with the visitor's country, region and city and sets no cookies. It only records on `gaodegao.me` and `www.gaodegao.me` (the `data-domains` attribute), so local previews are not counted. The dashboard is at https://cloud.umami.is. To stop tracking, remove the Umami `<script>` line from each page.

## Credits

- The avatar turnaround (`assets/turn.webp`) was rendered from a 3D model generated with [Tripo AI](https://www.tripo3d.ai) from an illustration of mine. The model is shared under CC BY 4.0.
- Fonts: Inter Tight, Instrument Serif and JetBrains Mono, served by Google Fonts.

The first draft of this site (Next.js with Three.js) is still in the git history, at commit `7fc15ca`.
