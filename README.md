# Brew Protocol

An interactive explorer for coffee brewing methods, in the spirit of a network protocol explorer. Pick a method and walk its brew sequence step by step: the animated brew stage, the guide rail, and the timed brew log all follow along.

## Methods

- V60 (pour over)
- Moka Pot (stovetop pressure)
- Espresso (pump pressure)
- Cold Brew (immersion)
- French Press (immersion)
- Aeropress (pressure)

## Features

- **Three-pane workspace**: collapsible method tree with step outline, central brew sheet (stage, sequence timeline, brew log), and a guide rail (step notes, key idea, problem, learning goals, protocol facts).
- **Animated brew stage**: SVG nodes with icons, steam and travelling water/coffee droplets along the active lane; completed, current and upcoming stages are colour-coded.
- **Play / pause / replay**: auto-advance through a method's steps, or step through manually with the keyboard.
- **Progress tracking**: completed methods and current-method progress persist in `localStorage` (`brew:done:<id>`).
- **Search palette**: `Ctrl K` / `Cmd K` searches methods, steps, notes and ratios; arrow keys + Enter jump straight to a step.
- **Hash routing**: deep links such as `#/v60/3` open a method at a specific step.
- **Light and dark theme**: follows the system theme, toggle in the top bar, remembered in `localStorage` (`brew:theme`).

## Structure

```
index.html          app shell
styles.css          design system and layout (JetBrains Mono is embedded)
app.js              rendering, routing, search and step navigation
data/*.js           one data file per method (schema in DATA_SCHEMA.md)
components/flow.js  stage renderer (uses scenes, falls back to a node flow) and brew-log table
components/scenes/  illustrated apparatus scenes, one per method (kit.js holds shared helpers)
build.py            inlines everything into dist/index.html
```

## Run

Serve the folder with any static server, or open `index.html` directly:

```
python3 -m http.server 8000
```

No build step or dependencies. To refresh the single-file build:

```
python3 build.py
```
