# Motion & Redesign Plan v3 — Aditya Raul (`adityaraul.in`)
## Direction: *Alto's Adventure* — Full 3D Alpine Atmosphere

### 1. Research Synthesis: What Makes *Alto's Adventure* Iconic
Inspired by Harry Nesbitt's art direction for *Alto's Adventure* (Snowman), the site transforms from a static dark-tech layout into a living, meditative alpine world:
- **Atmospheric Perspective (Aerial Perspective)**: 6 receding Z-depth mountain ranges shifting in value, desaturation, and cool-to-warm temperature toward the horizon haze.
- **Minimalist Geometry & Silhouettes**: Crisp conical pine forests, sweeping snow ridges, distant mountain peaks, a solitary wooden alpine lookout chalet, stringed lanterns, fluttering bunting flags, and V-shaped birds rendered as clean stylized 3D forms.
- **Warm vs. Cool Contrast (ZERO Teal)**: Deep midnight navy & indigo mountain layers cut by warm lantern amber, dusk apricot, glowing chalet windows, and campfire embers—creating cozy focal anchors against cool alpine winter skies.
- **Dynamic Diurnal Cycle**: Seamless scroll-linked transition through times of day—**Alpenglow Twilight → Blue Hour Dusk → Deep Starlit Midnight → Morning Alpine Mist (Photography) → Lantern Refuge Night (Contact)**.
- **Organic Restraint**: Gentle diagonal snowfall across depth planes, slowly drifting geometric clouds, rare shooting stars, fluttering bunting in wind. Everything obeys calm physics.

### 2. Palette — Midnight Navy & Lantern Amber (No Teal)
Named after its alpine world:
- **Midnight Navy Ground (`--bg`)**: `#071124` (deep indigo-navy, zero green/teal bias)
- **Ridge Navy (`--surface`)**: `#0e1c36` (frosted alpine glass/panel ground with subtle warmth)
- **Slate Summit (`--surface-elevated`)**: `#15284a`
- **Fresh Snow (`--ink`)**: `#f1f4f9` (crisp snow white with a whisper of navy)
- **Alpine Mist (`--muted`)**: `#a8b6cf` (WCAG AA+ > 7:1 contrast against navy)
- **Hairline Horizon (`--line`)**: `rgba(186, 204, 236, 0.16)`
- **Hairline Strong (`--line-strong`)**: `rgba(186, 204, 236, 0.30)`
- **Lantern Amber (`--accent`)**: `#f0b36b` (hover `#f7cca0`, ink `#0b1322`, soft `rgba(240, 179, 107, 0.14)`)
- **Dusk Rose (`--dusk`)**: `#cf8d8e` (used strictly inside sky shaders & subtle atmospheric gradients)
- **Alpine Morning Mist (`data-theme="paper"`)** — Photography gallery clearing
  - `--bg`: `#efeae3`
  - `--surface`: `#e4ddd3`
  - `--ink`: `#0d1729`
  - `--muted`: `#4e5666`
  - `--accent`: `#8c5924` (warm antique bronze — zero teal)

### 3. Typography
- **Display**: `Newsreader` (light 300 / regular 400, tight `-0.035em` tracking, reminiscent of classic alpine poster serenity)
- **Body / UI**: `DM Sans` (400 / 500 / 600, crisp modern Swiss balance)
- **Metadata / Coordinates / Elevation**: `JetBrains Mono` (tabular numerals, restrained uppercase labels)

### 4. The Motion Concept
- **The Idea**: *"Descending the ridge from twilight into lantern-lit night—and stepping out into morning mist."*
- **The Signature**: The continuous **full-viewport 3D Alto alpine world** behind the page. As you scroll, the 3D camera glides horizontally and down across six true-perspective mountain ranges, pine forests, a glowing wooden chalet, fluttering bunting flags, and drifting snow—while the sky transitions live from Alpenglow Twilight through Blue Hour into Starlit Midnight, with subtle elevation/atmosphere mood control and pause button.
- **Tempo**: **Calm** (`--m-reveal: 950ms`, `--m-ui: 380ms`, `--m-out: cubic-bezier(.16, 1, .3, 1)`).
- **Page Structure**: **One take** (continuous living 3D alpine canvas) + **Day** (scroll drives time of day) transitioning via **Shutter** into **Morning Mist Gallery** and closing with **Cover** back to the **Lantern Night Refuge**.

### 5. Section Score
| Section | Atmosphere | Job | What Moves |
|---|---|---|---|
| Header | Adapts Navy / Mist | Quiet floating navigation | Yields on scroll down, returns on scroll up, sky mood dot |
| Hero | Alpenglow Twilight | Clear identity, instant frame-1 LCP, open sky panorama | Full 3D alpine vista, moonrise arc, subtle camera sway, painted headline + Sky Mood / Pause controls |
| Selected Work | Blue Hour Dusk | Flagship LastBenchScholar + interactive SSO handshake + archive grid | Camera glides past alpine valley & bunting flags; `data-split` headline; interactive SSO tab switcher; Case Study modal |
| Capabilities | Deep Indigo | Calm 2x2 architectural craft blueprint | Still frosted-navy panels anchored above distant peaks (stillness gives breathing room) |
| About | Starlit Midnight | Human story + conference portrait + quick facts | Moon + twinkling stars + rare shooting star; portrait `data-reveal="mask"` + `data-parallax="6"` |
| Shutter + Photography | Midnight → Morning Mist (`data-theme-to="paper"`) | 7-blade shutter clears night into crisp morning gallery | Scrubbed shutter slats, asymmetric museum contact sheet, Darkroom Lightbox portal |
| Contact + Footer (`m-cover`) | Lantern Night Refuge | Calm inquiry form, Resume, Razorpay patronage | Midnight navy cover glides smoothly up over the gallery; form stays serene & still |

### 6. The Six Layers
| Layer | From the Idea |
|---|---|
| Section transition | Live diurnal sky color shift in 3D, bespoke 7-blade shutter into Morning Mist Photography, Midnight Cover over gallery for Contact |
| Page transition | Smooth case-study monograph & darkroom lightbox transitions with shared focus restoration and Esc/Arrow keyboard support |
| Parallax | True 3D Z-depth across 6 extruded mountain ranges, instanced pine slopes, drifting clouds, and 3-plane snowfall (plus subtle image parallax in About/Photography) |
| Scroll | Camera glides smoothly along the alpine valley as scroll advances; sky zenith, horizon glow, stars, moon arc, and fog interpolate continuously |
| Cursor | Caption companion (`Inspect`, `Open case`, `Inspect plate`) — native cursor always stays; magnetic pull on primary CTAs |
| Micro | Rolling button labels, left-to-right hairline link redraw, stateful submit button (same width), sky mood switcher (`Journey`, `Twilight`, `Midnight`, `Alpenglow`), continuous-motion Pause/Play toggle, and wind/camera sway responding gently to pointer velocity |

### 7. Engineering & Budget Constraints
- Single fixed WebGL canvas (`z-index: 0`), `pointer-events: none`, paused automatically when tab is hidden or user clicks Pause.
- `InstancedMesh` for pines, bunting flags, and lanterns (~22 total draw calls).
- Custom GLSL shaders with gradient dithering (zero banding on dark navy skies).
- DPR capped at `1.75`; `AgXToneMapping` for warm non-clipping lantern highlights.
- Static painterly CSS + SVG mountain poster beneath canvas for instant frame-1 LCP and graceful no-WebGL / reduced-motion fallback.
- Real existing assets preserved: projects, screenshots, `about_img.jpeg`, all 9 photographs, `Aditya_Raul_Resume.pdf`, Razorpay `DonateModal` + API routes, Web3Forms contact form, SEO JSON-LD.
