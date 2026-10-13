# Seeram Giridhar — Portfolio

A premium, modern developer portfolio built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step — just fast, clean, static code.

![Portfolio Screenshot](./assets/[SCREENSHOT_PORTFOLIO])

## ✨ Features

- **Dark/Light theme** with system preference detection and localStorage persistence
- **3D tilt cards** with cursor-following spotlight on project cards
- **Typed text animation** cycling through roles
- **GitHub API integration** fetching public repos with graceful fallback
- **Bento grid** layout for the About section
- **Scroll-reveal animations** using IntersectionObserver
- **CSS-only animated aurora blobs** hero background
- **Tech marquee strip** with pause-on-hover
- **Working contact form** (Formspree/Web3Forms endpoint)
- **Copy email** button
- **Scroll progress bar** and active nav indicator
- **Custom 404 page**
- **Full SEO**: Open Graph, Twitter Card, JSON-LD, sitemap, robots.txt
- **WCAG AA** accessible with skip link, ARIA labels, focus-visible, reduced-motion support
- **Mobile-first responsive** with full-screen mobile nav overlay

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | HTML5, semantic elements |
| Styling | Vanilla CSS, CSS custom properties, fluid type (clamp) |
| Interaction | Vanilla JavaScript (ES6+) |
| Fonts | Space Grotesk, Inter, JetBrains Mono (Google Fonts) |
| Hosting | GitHub Pages |
| SEO | JSON-LD, OG tags, sitemap.xml, robots.txt |

## 📁 Project Structure

```
├── index.html          # Main portfolio page
├── styles.css          # Design system + all styles (~40 KB)
├── script.js           # Interactions + GitHub API (~5 KB)
├── 404.html            # Custom error page
├── sitemap.xml         # SEO sitemap
├── robots.txt          # Crawler directives
├── Seeram_Giridhar_Resume.pdf
├── .editorconfig       # Editor consistency
├── .github/
│   └── workflows/
│       └── ci.yml      # Lighthouse CI + link check
└── LICENSE
```

## 🚀 Run Locally

```bash
# Clone the repo
git clone https://github.com/SeeramGiridhar/Seeram-Giridhar-Portfolio.git
cd Seeram-Giridhar-Portfolio

# Serve with any static file server
npx serve .
# or
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## 📦 Deploy

Push to the `main` branch. GitHub Pages will serve automatically from the root.

## 🔧 Configuration

Replace these placeholders before deploying:

| Placeholder | Where | What to replace with |
|---|---|---|
| `[FORMSPREE_OR_WEB3FORMS_ENDPOINT]` | index.html (contact form) | Your Formspree or Web3Forms form action URL |
| `[OG_IMAGE]` | index.html (meta tags) | URL to a 1200×630 social share image |
| `[LIVE_DEMO_URL_IASO]` | index.html (IASO-MED card) | Live URL of your IASO-MED deployment |
| `[SCREENSHOT_IASO_MED]` | index.html (project card) | WebP screenshot of IASO-MED |
| `[SCREENSHOT_CEM]` | index.html (project card) | WebP screenshot of CEM |
| `[SPRING_BOOT_PROJECT_NAME]` | index.html (upcoming project) | Name of your Spring Boot project |
| `[CERT_LINK_IBM]` | index.html (certifications) | IBM SkillsBuild credential URL |
| `[CERT_LINK_AWS]` | index.html (certifications) | AWS credential URL |
| `[CERT_LINK_POWERBI]` | index.html (certifications) | Power BI credential URL |
| `[LEETCODE_PROFILE_URL]` | index.html (building strip) | Your LeetCode profile URL |
| `[HACKERRANK_PROFILE_URL]` | index.html (building strip) | Your HackerRank profile URL |

## 📄 License

MIT © 2026 Seeram Giridhar
