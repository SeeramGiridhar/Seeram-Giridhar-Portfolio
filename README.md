# Seeram Giridhar — Streaming Portfolio

A cinematic, streaming-platform-style developer portfolio built with pure vanilla HTML, CSS, and JavaScript. Fast, accessible, and static — hosted on GitHub Pages.

## 🎬 Concept & Design

Designed like a modern streaming entertainment platform:
- **Hero Billboard**: Cinematic introduction with dynamic aurora background gradients, role tags, and quick action buttons ("View Projects", "More Info").
- **"Who's Viewing?" Profile Gate**: Interactive session-gated profile picker tailoring the entry point for Recruiters, Hiring Managers, Developers, and Guests.
- **Horizontal Carousels**: Netflix-style scrolling rows with left/right navigation arrows:
  1. *Start Here: 30-Second Recruiter Path* (Ranked #1, #2, #3 titles)
  2. *Featured Projects* (Hover preview cards, live action buttons, dialog details)
  3. *Continue Building* (In-progress indicators and percentage completion bars)
  4. *Skills* (Categorized backend, languages, tools, and data competencies)
  5. *Currently Learning* (DSA, system design, and distributed architectures)
  6. *Certifications* (Credential links for IBM, AWS, and Power BI)
  7. *Education* (Academic timeline & degree highlights)
  8. *From My GitHub* (Live repositories fetched via GitHub REST API with skeleton loaders)
- **Hover Preview Cards**: Cards smoothly elevate with preview actions and metadata badges on hover/focus.
- **Native `<dialog>` Modals**: Deep-linkable detail dialogs for IASO-MED, CEM, and Bio with accessibility traps and backdrop blur.
- **Live Search**: Instant 300ms debounced catalog search filtering across all cards and categories simultaneously.
- **Mobile Bottom Navigation Bar**: Fixed bottom tab bar for frictionless mobile navigation.

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Structure | Semantic HTML5, native `<dialog>` elements |
| Styling | Vanilla CSS, CSS Custom Properties, fluid clamp typography |
| Typography | Bebas Neue (Titles & Wordmark) + Inter (Body & Metadata) |
| Interaction | Vanilla JavaScript (ES6+), zero external runtime dependencies |
| Integration | GitHub REST API with offline graceful fallback |
| Hosting | GitHub Pages (static, zero-config deployment) |

## 📁 Project Structure

```
├── index.html          # Streaming portfolio layout & native dialogs (~39 KB)
├── styles.css          # Dark cinematic styling & card hover system (~18 KB)
├── script.js           # Debounced search, profile gate, modals, API fetch (~8 KB)
├── 404.html            # Streaming-themed 404 error page
├── sitemap.xml         # SEO search engine sitemap
├── robots.txt          # Crawler directives
├── Seeram_Giridhar_Resume.pdf
├── .editorconfig       # Code formatting rules
├── .github/
│   └── workflows/
│       └── ci.yml      # CI workflow for link & lighthouse checks
└── LICENSE             # MIT License
```

## 🚀 Run Locally

```bash
# Clone the repository
git clone https://github.com/SeeramGiridhar/Seeram-Giridhar-Portfolio.git
cd Seeram-Giridhar-Portfolio

# Run using any static local web server
npx serve .
# or
python -m http.server 8000
```

Open `http://localhost:8000` in your web browser.

## 📦 Deployment

Hosted directly on GitHub Pages from the root directory. Any push to `main` deploys instantaneously.

## 🔧 Placeholders to Configure

| Placeholder | Where | Description |
|---|---|---|
| `[FORMSPREE_OR_WEB3FORMS_ENDPOINT]` | `index.html` (form action) | Formspree or Web3Forms submission endpoint |
| `[OG_IMAGE]` | `index.html` (meta tags) | 1200×630 Open Graph preview image |
| `[LIVE_DEMO_URL_IASO]` | `index.html` (IASO-MED) | Live deployment URL for IASO-MED |
| `[SCREENSHOT_IASO_MED]` | `index.html` (IASO-MED) | Screenshot thumbnail image |
| `[SCREENSHOT_CEM]` | `index.html` (CEM) | Screenshot thumbnail image |
| `[SPRING_BOOT_PROJECT_NAME]` | `index.html` (Planned) | Name of your upcoming Spring Boot project |
| `[CERT_LINK_IBM]` | `index.html` (Certs) | Verification URL for IBM credential |
| `[CERT_LINK_AWS]` | `index.html` (Certs) | Verification URL for AWS credential |
| `[CERT_LINK_POWERBI]` | `index.html` (Certs) | Verification URL for Power BI credential |
| `[LEETCODE_PROFILE_URL]` | `index.html` (Footer/GitHub) | Link to your LeetCode profile |
| `[HACKERRANK_PROFILE_URL]` | `index.html` (Footer/GitHub) | Link to your HackerRank profile |

## 📄 License

MIT © 2026 Seeram Giridhar
