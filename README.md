# Nikhil Biju — cinematic portfolio

An original dark AI and data science portfolio built with Next.js 16.3.1, React 19, Three.js and GSAP ScrollTrigger. The existing resume, contact details, project descriptions and repository links are preserved. IRIS Venture Builder informed the pacing and continuous scene concept; no reference assets or source were copied.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. For production: `npm run build`, then `npm start`. The existing `next/font/google` setup downloads Space Grotesk and JetBrains Mono at build time, so the first build needs access to Google Fonts.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
# With the dev server running on port 3000:
npm run test:e2e
```

Playwright uses installed Google Chrome (`channel: "chrome"`). Install Chrome or change the channel to your installed Playwright Chromium. Reports are in `playwright-report/`; viewport screenshots are in `test-results/screenshots/`. Both are ignored by Git.

The browser suite covers 375, 390, 768, 1024, 1440 and 1920px layouts, heading overflow, section navigation, all eight project dialogs, focus restoration, keyboard trapping, the resume response, live WebGL pixel changes, pause/resume, reverse scrolling, reduced motion and WebGL fallback. Automated checks are complemented by visual inspection; they are not a physical-device FPS benchmark.

## Implementation

- `app/page.tsx`: server entry point.
- `app/layout.tsx`: existing metadata and fonts; removes duplicate global navigation and custom cursor.
- `app/globals.css`: dark editorial layout, responsive navigation, original project artwork, CSS microinteractions and reduced-motion styles.
- `components/cinematic/Portfolio.tsx`: semantic sections, mobile navigation, active section rail, interactive expertise, native project dialogs and ambient motion control.
- `components/cinematic/Sculpture.tsx`: lazily loaded procedural filament sculpture, GPU deformation, pointer response, continuous rotation, coordinated scroll transforms, adaptive DPR, lighter mobile geometry and fallback artwork. GPU resources and listeners are disposed on unmount; rendering stops when the document is hidden or ambient motion is paused. Reduced motion renders a still composition.
- `components/cinematic/useChoreography.ts`: scoped GSAP timelines, reversible heading masks and artwork reveals, desktop about pin, global progress and shared 3D scroll state. Match-media/context cleanup handles unmounts and motion preference changes.
- `components/cinematic/projects.ts`: original project records, retained verbatim.
- `tests/portfolio.spec.ts`, `playwright.config.ts`: browser regression suite.

Native smooth anchor navigation keeps normal wheel/touch behavior. Mobile uses a vertical project sequence with no horizontal-scroll trap. Content is server-rendered and is never blocked by a loading screen.

## Content and limitations

Radiology Report Generation uses only the description supplied in the redesign brief. No unverified repository URL, technology list or performance claim was added. Existing project details are inherited from the prior portfolio, not independently audited against each repository. No 60 FPS claim is made for physical devices; rendering quality depends on hardware.

The superseded component tree and original CSS are retained locally in `.archive/original-components.zip` and `.archive/legacy.css` (ignored by Git). No deployment or push was performed. This workspace was supplied without a `.git` directory.
