# Hanzel Guevarra — Software Engineering Portfolio

Personal portfolio website for **Hanzel Guevarra**, an aspiring software engineer and BS Information Technology student at the **Polytechnic University of the Philippines (PUP) — Sta. Mesa, Manila**.

**Live Site:** [https://hanzel-guevarra-swe.vercel.app](https://hanzel-guevarra-swe.vercel.app)

---

## Overview

Originally built for a Web Development coursework project and evolved into a production personal portfolio, this site showcases featured and academic software engineering projects, technical capabilities, competition recognitions, volunteering, and student organization work.

### Sections Included
- **Hero & Editorial Summary** — Introduction, availability for part-time roles and internships, direct links, and core stack/recognition highlights.
- **Technical Skills** — Organized across Programming (`Java`, `C`, `JavaScript`, `PHP`), Networking (`Cisco Packet Tracer`, `LAN Configuration`), and Database & Analytics (`MySQL`, `PostgreSQL`, `R Data Analysis`).
- **Projects** — Featured and academic builds with expandable **Architecture & Specs** disclosures:
  - **AniTala** *(Featured · 2026 NASA Space Apps Global Nominee)* — Precision crop-rotation planner powered by NASA POWER, NASA GIBS, and SoilGrids 2.0.
  - **SafetyNet** — Barangay disaster-preparedness web app backed by a 12-table PostgreSQL + PostGIS schema and Leaflet maps.
  - **Benenice** — Web-based food ordering and menu management platform built with PHP and MySQL.
  - **Aetheria Hospitality Group** — Hierarchical enterprise network architecture modeled in Cisco Packet Tracer.
- **Experience, Education & Recognition** — PUP BSIT education, NASA Space Apps Challenge 2026 (Global Nominee, Top 10 of 133 Manila teams), MSC SolArch Showdown (3rd Place), Stage 0 Validation Competition (12th–15th Place), live technical operations volunteering, and PUP student organizations.
- **Behind the Scenes** — Compact 6-photo gallery with native lightbox inspection.
- **Connect With Me** — One-click clipboard copy for direct contact details, social links, and an accessible contact form.

---

## Technical & Design Highlights

- **Zero-Dependency Static Stack:** Built with semantic HTML5, modern CSS, and vanilla JavaScript — no frameworks or build step required.
- **Adaptive Light & Dark Theme:** Switches between **Wheat Editorial** (`#efd6ac`) and **Dark Slate Grey** (`#183a37`) using CSS `light-dark()`, `<meta name="color-scheme">`, cross-tab storage sync, and a circular View-Transition wipe (`document.startViewTransition()`).
- **Typography:** Paired `Newsreader` (display), `IBM Plex Sans` (body), and `IBM Plex Mono` (technical metadata and specs).
- **Custom Inline Vector Graphics:** Topographic contour lines anchored to PUP Sta. Mesa coordinates (`14.598° N · 121.011° E`), architectural drafting corner ticks, network node-mesh, a PUP-inspired faceted 5-point star orbital watermark, and an editorial colophon stamp.
- **Accessible Native Lightbox:** Built on `<dialog>` with `closedby="any"` (plus pointer fallback for Safari), keyboard navigation (`ArrowLeft`, `ArrowRight`, `Escape`), and smooth crossfade stepping.
- **Restrained Motion & Accessibility:** Pointer-reactive topographic drift, subtle magnetic CTAs, card pointer sheen, and scroll progress indicator — all gated behind fine-pointer hover queries and `prefers-reduced-motion`.
- **Optimized Media:** All raster photography, certificates, and project previews are resized and compressed to WebP under `assets/img/`.

---

## Project Structure

```text
.
├── index.html          # Semantic page markup, metadata, JSON-LD, inline SVG graphics
├── style.css           # Adaptive Wheat/Dark Slate design tokens, responsive layout & motion
├── script.js           # Theme transition toggle, scrollspy, lightbox, clipboard, form & motion
├── assets/
│   └── img/            # Optimized WebP images, PUP seal SVG, and favicon SVG
└── README.md
```

---

## Running Locally

Because the site is pure HTML, CSS, and JavaScript, any static file server works:

```bash
# Using Python 3
python3 -m http.server 8000

# Or using Node
npx serve .
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

---

## Deployment & Contact Form Setup

The repository is deployed automatically on **Vercel** at [https://hanzel-guevarra-swe.vercel.app](https://hanzel-guevarra-swe.vercel.app).

To enable direct AJAX delivery for the contact form via [Web3Forms](https://web3forms.com/):
1. Create a form in Web3Forms using `https://hanzel-guevarra-swe.vercel.app` as the Website URL.
2. Replace `YOUR_WEB3FORMS_ACCESS_KEY` on `#web3formsKey` in `index.html` with your generated access key.

Until a key is configured (or if the mail service is unreachable), the form preserves the visitor's draft and falls back cleanly to a prefilled `mailto:` link.

---

## Connect

- **Portfolio:** [https://hanzel-guevarra-swe.vercel.app](https://hanzel-guevarra-swe.vercel.app)
- **GitHub:** [github.com/cdezel](https://github.com/cdezel)
- **LinkedIn:** [linkedin.com/in/hanzel-guevarra-hggswe](https://linkedin.com/in/hanzel-guevarra-hggswe/)
- **Email:** [hanzelg.guevarra@gmail.com](mailto:hanzelg.guevarra@gmail.com)
