# Ghayth Al Dhafra — Smart Agricultural Monitoring System

**غيث الظفرة**

A landing page and interactive advisory demo for a desert-farm monitoring system. Three
probes read the root zone and the water line, an ESP32 sends the readings over Wi-Fi, and a
dashboard turns them into a clear next step: **irrigate, keep watching, hold for salinity, or
rest**.

The page is a static site (HTML, CSS and one vanilla JavaScript file) with no build step and
no external network requests.

---

## Run it

**Option A — just open it.** Double-click `index.html`. Everything (fonts, images, scripts)
is local and works from `file://`.

**Option B — tiny static server.**

```powershell
# from the project folder
python -m http.server 8123
# then open http://127.0.0.1:8123/index.html
```

Any static host works as-is (GitHub Pages, Netlify, Vercel, S3, …). There is no backend; the
dashboard is a front-end model of the advisory logic.

---

## What is on the page

| Section | What it does |
| --- | --- |
| **Hero** | Cursor-reactive "field lens" over a date-palm plantation, orbiting sensor satellites, drifting dust, magnetic buttons. |
| **Why we built it** | Water scarcity, moisture imbalance and soil salinity, with a root-zone cutaway whose pins mirror the live demo readings. |
| **Sensors** | Scrollytelling panel (sticky on desktop, tabbed on mobile) with real product photos of the three probes, what each measures, its range and its role. |
| **Live advisory demo** | A working simulator: three sliders, four scenarios, live metric cards with sparklines, a 12-hour moisture trend, and an irrigation advisory that explains itself. |
| **How it works** | The five-step loop — Sense → Transmit → Store → Advise → Act — with a scroll-filled rail and a "building now / next / then" strip. |
| **Roadmap** | Staged development path starting from the one sensor the prototype already has. |
| **Closing** | Brand sign-off and footer. |

A slim reading rail on the right tracks scroll progress for the whole page.

### The simulator

Inputs:

- **Soil moisture** 10–80 % (calibrated SEN0193)
- **Raw TDS** 100–1000 ppm (uncompensated SEN0244 probe reading)
- **Water temperature** 15–45 °C (DS18B20)

Temperature compensation (linear, 2 %/°C, referenced to 25 °C):

```
TDS₂₅ = round( rawTDS / (1 + 0.02 × (T − 25)) )
```

Advisory precedence:

1. `TDS₂₅ > 800 ppm` → **Hold irrigation** (salinity risk; pump blocked)
2. else `moisture < 30 %` → **Irrigate now** (pump on)
3. else `moisture ≤ 60 %` → **Keep watching** (in range; pump standing by)
4. else → **No water needed** (pump off)

Presets: Balanced (38 % / 719 ppm / 33 °C), Dry spell (22 / 700 / 36), Salty water
(27 / 985 / 35), After rain (72 / 410 / 24).

> Thresholds are illustrative demo values that would be tuned per crop, soil and water
> source. The page says so next to the controls. Nothing on the dashboard is live field data.

---

## Project structure

```
index.html              markup for the whole page (semantic sections, inline SVG icons)
styles.css              design system, layout, responsive rules, motion
app.js                  all interactions (pointer parallax, scroll scenes, simulator)
assets/
  favicon.svg
  fonts/                self-hosted woff2 files + @font-face CSS
  img/
    hero-field.jpg      hero lens photo (1400×1400)
    root-zone.jpg       root-zone cutaway (1100×1367)
    sensor-moisture.png SEN0193 cutout on transparent/clean background
    sensor-tds.png      SEN0244 cutout
    sensor-temp.png     DS18B20 cutout
```

### Interaction notes

- Everything works without JavaScript content-wise; JS only layers on reveals, parallax
  and the simulator.
- `prefers-reduced-motion: reduce` disables parallax, tilt, magnetic buttons, dust and
  smooth-scroll; reveals appear immediately.
- Below 960 px the sticky sensor scene becomes a tabbed stack, and the nav collapses into a
  full-screen menu (Escape closes it).
- Sliders are native range inputs (keyboard accessible); presets are pressed-state buttons.

---

## Hardware context (what the page describes)

| Component | Model | Notes |
| --- | --- | --- |
| Soil moisture | DFRobot **SEN0193** (Capacitive Soil Moisture Sensor v1.2) | Analog, corrosion-resistant capacitive fork. Raw ESP32 ADC 0–4095; lower reading = wetter. Calibrated two-point: dry air = 0 %, water = 100 %. |
| Salinity | DFRobot **SEN0244** (Gravity Analog TDS Sensor / Meter V1.0) | Analog EC-derived TDS, 0–1000 ppm range, roughly ppm = µS/cm × 0.5. Drinking water is usually < 500 ppm. |
| Temperature | **DS18B20** waterproof probe | Direct digital (1-Wire), about ±0.5 °C. Used to temperature-compensate the TDS reading. |

The pump and relay are output-side components driven by the advisory, not sensors. The
prototype in the field starts with temperature only; moisture and TDS come online as the
hardware is available.

---

## Credits & licensing

**Photography**

- Hero: *Expansive Date Palm Plantation Under Vast Sky* by **to fu** on
  [Pexels](https://www.pexels.com/photo/39016619/) (Pexels License).
- Root-zone soil: *Tree Roots Exposed from the Soil* by **Alexey Demidov** on
  [Pexels](https://www.pexels.com/photo/11924683/) (Pexels License).
- Sensor product photos (SEN0193, SEN0244, DS18B20) are from DFRobot product listings
  (dfrobot.com) and remain © DFRobot; used here to identify the hardware. The cutout PNGs
  were trimmed from the product photos for layout.

The hero title *Ghayth Al Dhafra* / **غيث الظفرة** means "the rain/relief of Al Dhafra".

**Typefaces** (self-hosted woff2, all under the SIL Open Font License 1.1)

- **Bricolage Grotesque** — display (Google Fonts / Florian Karsten)
- **Manrope** — body (Mikhail Sharanda)
- **IBM Plex Sans Arabic** — Arabic brand and passages (IBM)

**Built with** plain HTML, CSS and JavaScript. No trackers, no CDNs, no cookies.
