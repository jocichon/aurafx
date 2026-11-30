# AuraFx

**A migraine aura visualization tool.** AuraFx applies adjustable, migraine-aura-inspired visual effects to a live webcam feed, so people who experience auras can show others what they see.

Jo Cichon

---

## Overview

About 90% of people who experience migraine aura have visual symptoms, and they are hard to describe: flashing lights, zigzag "fortification" patterns, shimmering, blind spots, and distorted vision. AuraFx captures video from the webcam, renders each frame to an HTML5 canvas, and runs it through a configurable pipeline of image-processing and overlay effects in real time.

The interface is human-centered, with a color palette chosen to be gentle for migraine patients and a mobile-first layout, leaving room for a future tracking app.

## Demo video

[Watch the AuraFx demo on YouTube](https://youtu.be/1EmdHQWXYuY)

## Try it

AuraFx runs in the browser and needs camera access:

- **Online:** enable GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main` / root), then open `https://jocichon.github.io/aurafx/` and allow camera access.
- **Locally:** serve the folder over HTTP, because browsers only allow camera access from a secure or local origin:

  ```bash
  python -m http.server 8000
  # then open http://localhost:8000
  ```

Video is processed entirely in your browser; nothing is uploaded.

## Features

### Overlay effects

Procedural visual artifacts drawn on top of the camera image:

- **Fortification spectra:** expanding arcs with jagged boundaries, an animated shimmer layer, and color-separated pink and purple rendering
- **Flashes / sparks:** transient bright flashes with randomized appearance, intensity, and persistence

### Pixel effects

Effects that modify the camera's pixel data directly:

- Scotoma (blind spot)
- Vertical color distortion
- Photophobia (light sensitivity)
- Desaturation
- Shimmer distortion
- Visual snow

### Presets

- **Reset:** turns every effect off
- **Classic:** a traditional migraine aura with fortification spectra, flashes, a scotoma, and mild shimmer
- **Distorted Vision:** less common disturbances such as vertical color distortion, light sensitivity, and subtle visual instability, inspired by user-reported aura experiences involving color banding

## Architecture

Each frame passes through two independent stages:

```text
Webcam frame → Pixel effects → Overlay effects → Canvas output
```

| File | Purpose |
|------|---------|
| `index.html` | User interface and webcam canvas |
| `styles.css` | Responsive, migraine-friendly styling |
| `scripts.js` | Webcam setup, render loop, UI events, and effect pipeline |
| `presets.js` | Preset configurations |
| `effects_pixel.js` | Pixel-level image-processing algorithms |
| `effects_overlay.js` | Procedural overlay effects and rendering utilities |

## Desktop prototype (C++ / OpenCV)

[`desktop/`](desktop/) contains the original OpenCV prototype: a live webcam window with trackbars for visual snow, scotoma, light sensitivity, desaturation, and shimmer.

```bash
cd desktop
cmake -S . -B build
cmake --build build --config Release
./build/AuraFx        # Windows: build\Release\AuraFx.exe
```

Requires OpenCV and CMake 3.16 or later.

## Slides

[`docs/AuraFx_Slides.pdf`](docs/AuraFx_Slides.pdf) covers what migraine aura is, the motivation for AuraFx, the original OpenCV implementation, the browser prototype, and future directions. (Embedded video and audio were removed from the PDF.)

## Technologies

HTML5, CSS3, JavaScript, Canvas API, C++, OpenCV

## Reflection

AuraFx is a project idea that I have had for a while, and it was great to bring it to life. While it wasn't the most technically challenging overall, I learned about overlay effects, which I hadn't implemented before. I struggled with magic numbers: the filter and overlay algorithms have many constants, each very specific to its place in a function, so against my normal coding practice I left many of them inline.

It had been a while since I worked with JavaScript, so it was good to brush up on that skill. I originally planned to build AuraFx on top of an earlier real-time video effects program, but that didn't make sense once I started implementing it, so it became its own program. The C++ prototype is likewise independent. A future direction is an LLM agent inside the app that lets users describe their aura and applies matching filters.

## Acknowledgements

- [How To Colour a Migraine-Friendly Home](https://www.dulux.co.uk/en/expert-help/migraine-friendly-colour-schemes) (Dulux)
- [First Contact: Migraine with Aura](https://d1fakw34cbtrm5.cloudfront.net/PDFs/Migraine-Quick-Guides/AHS-First-Contact-Migraine_w_Aura.pdf) (American Headache Society)
- [Aura (symptom)](https://en.wikipedia.org/wiki/Aura_(symptom)) (Wikipedia)

**Note on LLMs:** I work side by side with LLMs (Claude and ChatGPT). I use them to refine ideas, explain concepts, provide syntax, and draft code, but I don't use autonomous coding agents that independently change my projects.
