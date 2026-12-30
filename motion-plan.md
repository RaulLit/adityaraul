# Motion & Redesign Plan v2 — Aditya Raul (`adityaraul.in`)

## 1. Feedback & Revision Direction
- **Keep & Honor** (explicitly praised by user & third-person review):
  - **Photography section** (7-blade shutter-aperture transition into asymmetric Archival Paper gallery + Darkroom Lightbox).
  - **Start a Conversation (Contact) section** (calm editorial form, hairline inputs, resume & Patronage Razorpay modal).
  - **Paper → Navy Cover transition** between Photography and Contact.
- **Redo**:
  - **Color palette**: Restore Aditya's signature **deep midnight navy blue** (`#071324`, elevated `#0d1e36`, cool slate `#92a7c4`, crisp ice-bone `#edf3fb`, refined sea-glass `#64dfd2`) — richer, calmer, and higher-contrast than flat obsidian black or neon cyan slop.
  - **Hero section**: Upgrade to a **real interactive 3D hero** (rest of the page stays refined 2D).
  - **Selected Work, Capabilities & Background**: Give them visual richness, depth, and unmistakable proof of craft — flagship featured case-study spreads (including an interactive SSO architecture handshake diagram), a crisp visual project grid, navy-blueprint capability cards, and a real candid portrait in Background.

## 2. Colour System
- **Midnight Navy (`data-theme="navy"`)** — Hero, Work, Capabilities, Background, Contact & Footer
  - `--bg`: `#071324`
  - `--surface`: `#0d1e36`
  - `--surface-elevated`: `#122744`
  - `--ink`: `#edf3fb`
  - `--muted`: `#92a7c4`
  - `--line`: `rgba(146, 178, 224, 0.16)`
  - `--line-strong`: `rgba(146, 178, 224, 0.32)`
  - `--accent`: `#64dfd2` (refined sea-glass aquamarine, used sparingly for focus, active markers & primary sheen)
  - `--accent-ink`: `#061320`
  - `--warm`: `#e5c9a1` (subtle warm studio rim echoing the Photography paper world)
- **Archival Paper (`data-theme="paper"`)** — Selected Photographs gallery (preserved)
  - `--bg`: `#f2efe9`
  - `--surface`: `#e7e2d9`
  - `--ink`: `#0e0f11`
  - `--muted`: `#565148`
  - `--line`: `rgba(14, 15, 17, 0.14)`
  - `--accent`: `#6b583d`

## 3. 3D Hero Specification (Three.js — live sculptural object)
- **Subject**: **Optical Identity Monolith** — merges Aditya's two core worlds (SSO identity architecture + lens/shutter photography) into one calm precision hardware artifact.
  - Outer chamfered anodized dark-navy lens barrel with machined tick ring.
  - Three nested beveled optical glass/metal identity rings with real PBR reflections (`RoomEnvironment` + `PMREMGenerator`).
  - Central 6-blade mechanical iris shutter around a faceted dark-sapphire prism core.
  - Four inclined hairline orbital rings with subtle silver/champagne pins representing connected LastBenchScholar apps authenticated by one core.
- **Lighting & Lens**: `fov: 32`, `AgXToneMapping`, cool cerulean rim key + soft warm champagne key + subtle hemisphere fill. DPR capped at 2. Pauses rendering when off-screen.
- **Interaction**: Pointer sway + gentle iris aperture tracking; scroll gently separates the rings in Z-depth (exploded hardware view); explicit accessible toggle button (`Explode view` / `Assemble view`) right beneath the hero.
- **Fallback**: Static architectural SVG aperture poster renders immediately on frame 1 so LCP is instant and no-WebGL / reduced-motion visitors still see a composed hero.

## 4. Section Score
| Section | Theme | Job | What Moves |
|---|---|---|---|
| Header | Adapts Navy / Paper | Quiet fixed nav, yields on scroll | Slide hide/show, crisp hairline links |
| Hero | Midnight Navy | Immediate wow factor & clear positioning | Live 3D Optical Identity Monolith (pointer sway, scroll explode, iris toggle) + immediate painted typography |
| Selected Work | Midnight Navy | Flagship proof (LastBenchScholar + SSO interactive handshake) + visual archive grid | `data-split` headline, interactive SSO flow step switcher, hover preview scale, Case Study modal |
| Capabilities | Midnight Navy | Clear architectural blueprint of real stack | Clean tonal cards with hairline craft (calm hover borders, zero fake percentages) |
| Background | Midnight Navy | Human story + candid conference portrait + facts | Portrait `data-reveal="mask"` + `data-parallax="6"` |
| Shutter + Photography | Navy → Archival Paper | Signature shutter transition + contact sheet (kept!) | 7-blade shutter scrub, `data-parallax`, Darkroom Lightbox portal |
| Contact + Footer | Midnight Navy (`m-cover`) | Calm inquiry, Resume, Patronage modal (kept!) | Slides smoothly over Paper gallery, form stays still, stateful submit button |
