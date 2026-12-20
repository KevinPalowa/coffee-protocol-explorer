# Brew Protocol

An interactive explorer for coffee brewing methods, in the spirit of a network protocol explorer. Pick a method and walk its brew sequence step by step: key facts, the flow of water through the brewer, and a timed brew log.

## Methods

- V60 (pour over)
- Moka Pot (stovetop pressure)
- Espresso (pump pressure)
- Cold Brew (immersion)
- French Press (immersion)
- Aeropress (pressure)

## Structure

```
index.html          app shell
styles.css          design system and layout
app.js              rendering and step navigation
data/*.js           one data file per method (schema in DATA_SCHEMA.md)
components/flow.js  brew-flow diagram and brew-log table
```

## Run

Serve the folder with any static server, or open `index.html` directly:

```
python3 -m http.server 8000
```

No build step, no dependencies beyond Google Fonts.
