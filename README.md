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
| **Prior work & our gap** | Five similar studies (Crete IoT irrigation, an IoT-irrigation review, SEN0193 calibration, and two Abu Dhabi salinity studies), what each leaves open, and the four choices that make this system different. |
| **Sensors** | Scrollytelling panel (sticky on desktop, tabbed on mobile) with real product photos of the three probes, what each measures, its range and its role. |
| **Live advisory demo** | A working simulator: three sliders, four scenarios, live metric cards with sparklines, a 12-hour moisture trend, and an irrigation advisory that explains itself. |
| **How it works** | The five-step loop — Sense → Transmit → Store → Advise → Act — with a scroll-filled rail and a "building now / next / then" strip. |
| **Roadmap** | Staged development path starting from the one sensor the prototype already has. |
| **Status & testing** | What works today (wired ESP32 + DS18B20, salinity-first advisory demo, dashboard working model), what is still in delivery and how the full loop will run, plus the two testers and three lessons from testing. |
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

## Build status — 15 December 2026

The **Status & testing** section on the page answers the submission question *"What works and
who tested it"*.

**Working today**

- **Hardware:** ESP32 + waterproof DS18B20 temperature probe wired on the breadboard (GPIO4,
  4.7 kΩ pull-up) — the first roadmap stage, temperature logging.
- **Advisory logic:** the live demo executes the salinity-first rule on simulated readings —
  `TDS₂₅ = TDS / (1 + 0.02 × (T − 25))`, then Hold above 800 ppm (pump blocked), Irrigate
  below 30 % moisture, Monitor up to 60 %, Rest above.
- **Dashboard:** readings, rolling trend, status banner, four presets and threshold labels —
  front-end working model, no backend yet.

**In delivery (late):** SEN0193 soil-moisture probe, SEN0244 TDS probe, relay + mini pump.
They were ordered but did not arrive in time for the 15 December checkpoint, so the demo runs
on simulated inputs. Once they land, the ESP32 will read all three sensors, decide on-device
(so it keeps working if Wi-Fi drops), switch the pump only when the soil is dry and the water
is safe, and post JSON readings to the backend for the dashboard.

**Testers (roles only):** Dashboard developer (CS student) and Firmware lead (engineer).

**What we learned:** salinity-first was the "aha" (dry soil + 821 ppm → hold); temperature
correction kept readings consistent in cool and warm water; plain actions (Irrigate, Monitor,
Rest, Hold) beat raw numbers and thresholds must be labelled illustrative/tunable; testers
wanted live readings, not only a simulation. Only the team has tried it so far — grower
testing in Al Dhafra is next.

### Submission answer (form field: "What works and who tested it")

> What works today (15 Dec): the salinity-first advisory logic runs live on our website. Move
> the sliders in the demo and the rule executes for real: TDS is normalised to 25 °C
> (TDS₂₅ = TDS / (1 + 0.02 × (T − 25))), salinity is checked before moisture, and the output
> is one action — Hold above 800 ppm (pump blocked), otherwise Irrigate below 30 % moisture,
> Monitor up to 60 %, or Rest, with a rolling trend and status banner. On hardware, the ESP32
> and DS18B20 temperature probe are wired on the breadboard and logging temperature. Some
> parts are ordered and in delivery; they did not arrive in time for this checkpoint, so the
> SEN0193 moisture probe, SEN0244 TDS probe, relay and mini pump are simulated until they
> land. Once here, the ESP32 will read all three sensors, decide on-device (so it keeps
> working if Wi-Fi drops), switch the pump only when soil is dry and water is safe, and post
> JSON readings to the backend for the dashboard.
>
> Who tested it: our Dashboard developer (CS student) tried the demo across all scenarios,
> and our Firmware lead (engineer) wired the controller and tried the scenarios against it.
> What we learned: (1) Salinity-first was the "aha" — in the salty-water case (dry at 27 %,
> 821 ppm) testers expected the pump to run and immediately saw why salinity must override
> it; temperature correction kept readings consistent in cool and warm water. (2) Plain
> actions beat raw numbers, so we reduced three readings to Irrigate / Monitor / Rest / Hold
> and label thresholds as illustrative and tunable. (3) They asked for live readings, not
> just a simulation — hence the clear "working model" label and our priority to wire the
> in-delivery probes. Only the team has tried it so far; grower testing in Al Dhafra is next.

---

## Prior work & how Ghayth Al Dhafra differs

Smart irrigation and soil-salinity monitoring are well studied. The page's **Prior work & our
gap** section summarises five papers that anchor the design, and where each one stops short of
a real-time, root-zone decision for a hyper-arid, saline-water farm.

| Study | What it did | What it leaves open | What we do instead |
| --- | --- | --- | --- |
| Tzerakis, Psarras & Kourgialas (2023), *Water* 15(9), 1739 | IoT platform across eight olive parcels in eastern Crete: soil moisture, EC and temperature at 30 cm, weather stations, ESP32 + GSM nodes, cloud dashboard, email alerts, saline-irrigation rules. | Research-grade TEROS 12 probes (~USD 200–250 each), weather stations and a GSM/cloud stack; output is a weekly irrigation dose for Mediterranean olives. | Off-the-shelf SEN0193, SEN0244, DS18B20 and an ESP32 on Wi-Fi; a real-time hold-or-water action. |
| García, Parra, Jimenez, Lloret & Lorenz (2020), *Sensors* 20(4), 1042 | Review of 178 IoT-irrigation papers: soil monitored in >85 % of irrigating systems, but water conductivity in only 4 of 89 systems with an irrigation actuator. | Moisture-first systems: salinity is a side metric, so a dry root zone can be watered with salty water. | Salinity is checked **before** moisture and can override a dry-soil call. |
| Abdelmoneim, Al Kalaany, Khadra, Derardja & Dragonetti (2025), *Sensors* 25(2), 343 | Calibrated 12 SEN0193 forks in silty loam: R² 0.85–0.87, RMSE 4.5–4.9 %; sensor-to-sensor CV 10–16 % above 30 % moisture; flags temperature and salinity as field accuracy factors. | A lab calibration is valid for one soil and setup; raw readings are not directly comparable. | Two-point calibration per probe, TDS normalised to 25 °C before comparison, thresholds shown as tunable. |
| Al Yamani et al. (2018), *Agricultural Water Management* 203, 105–114 | Al Ghaf and Al Sidr forests at Madinat Zayed (Al Dhafra) drip-irrigated with saline groundwater (~8–10 dS/m, ~60 L per tree per day); heat-pulse sap flow measured actual water use. | Evidence comes from research-grade sap-flow gear; growers lack a cheap root-zone view of moisture and salinity together. | An affordable three-sensor node aimed at the grower's daily valve decision. |
| Batarseh et al. (2021), *Groundwater for Sustainable Development* 14, 100611 | Abu Dhabi Emirate groundwater Irrigation Water Quality Index: 52 % of samples "severe restriction", 44 % of wells "high restriction", 0 % unrestricted. | A lab index and GIS zoning maps describe the aquifer at emirate scale, not a farm's root zone today. | Field-level, per-reading salinity measurement feeding an immediate advisory. |

**What we do differently, in four choices**

1. **Salinity decides first.** `TDS₂₅ > 800 ppm → hold` (pump blocked), even when moisture is low.
2. **Corrected before it is compared.** `TDS₂₅ = rawTDS / (1 + 0.02 × (T − 25))` using the DS18B20 reading.
3. **Built from parts a grower can afford.** SEN0193 (~USD 8–10) + SEN0244 + DS18B20 + ESP32 on Wi-Fi; no research-grade probe, weather station or mobile-data contract for the core loop.
4. **A decision, not another dashboard.** Four plain actions — irrigate, monitor, rest, hold — plus a relay guard.

### References

- Tzerakis, K., Psarras, G., & Kourgialas, N. N. (2023). Developing an Open-Source IoT Platform for Optimal Irrigation Scheduling and Decision-Making: Implementation at Olive Grove Parcels. *Water*, 15(9), 1739. https://doi.org/10.3390/w15091739
- García, L., Parra, L., Jimenez, J. M., Lloret, J., & Lorenz, P. (2020). IoT-Based Smart Irrigation Systems: An Overview on the Recent Trends on Sensors and IoT Systems for Irrigation in Precision Agriculture. *Sensors*, 20(4), 1042. https://doi.org/10.3390/s20041042
- Abdelmoneim, A. A., Al Kalaany, C. M., Khadra, R., Derardja, B., & Dragonetti, G. (2025). Calibration of Low-Cost Capacitive Soil Moisture Sensors for Irrigation Management Applications. *Sensors*, 25(2), 343. https://doi.org/10.3390/s25020343
- Al Yamani, W., Green, S., Pangilinan, R., Dixon, S., Shahid, S. A., Kemp, P., & Clothier, B. (2018). Water use of Al Ghaf (*Prosopis cineraria*) and Al Sidr (*Ziziphus spina-christi*) forests irrigated with saline groundwater in the hyper-arid deserts of Abu Dhabi. *Agricultural Water Management*, 203, 105–114. https://doi.org/10.1016/j.agwat.2018.03.006
- Batarseh, M., Imreizeeq, E., Tilev, S., Al Alaween, M., Suleiman, W., Al Remeithi, A. M., Al Tamimi, M. K., & Al Alawneh, M. (2021). Assessment of groundwater quality for irrigation in the arid regions using irrigation water quality index (IWQI) and GIS-Zoning maps: Case study from Abu Dhabi Emirate, UAE. *Groundwater for Sustainable Development*, 14, 100611. https://doi.org/10.1016/j.gsd.2021.100611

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
