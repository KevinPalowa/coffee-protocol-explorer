# Brew Protocol data schema

Each brew method is a JavaScript file at `data/<id>.js`. It registers one object on the global registry:

```js
window.BREW_METHODS = window.BREW_METHODS || {};
window.BREW_METHODS["v60"] = { ... };
```

The file must do nothing else. No DOM access, no console logging, no other globals.

## Fields

| Field | Type | Notes |
|---|---|---|
| id | string | unique key, kebab-case, matches the registry key |
| name | string | display name, e.g. "V60" |
| badge | string | short category label, e.g. "POUR OVER" (uppercase) |
| tagline | string | one short phrase, e.g. "Cone pour over" |
| description | string | 1-2 sentences of plain explanation |
| chapter | string | grouping category, e.g. "Pour Over", "Pressure", "Immersion" |
| duration | string | total brew time, e.g. "3 min" |
| level | string | difficulty, e.g. "Beginner" |
| problem | string | 1-2 sentences framing the brew problem this method solves |
| keyIdea | string | 1-2 sentence core insight, rendered as a callout |
| youWillLearn | array | 3-5 short learning objective strings |

`overview` is an array of `{ label, value }` key facts, 5-7 rows. Pick the subset that applies and keep this order:

- Brew time
- Grind size
- Water temp
- Coffee : water
- Pressure
- Filter
- Steep time
- Yield
- Best for

`steps` is an ordered array of 4-8 entries. Each:

| Field | Type | Notes |
|---|---|---|
| title | string | short sentence-case label, e.g. "Rinse filter" (the UI renders it uppercase) |
| detail | string | 1-2 sentences, plain description |
| note | object | optional `{ label, value }`, one key fact for this step |
| stage | number | optional index into `flow.nodes` that this step acts on |

`flow` is `{ nodes: array }`, the ordered left-to-right stages water or coffee moves through. Each node is either a string or `{ name, detail }`, where `detail` is a short spec line shown under the name.

`log` is an array of brew-log rows, 4-8 entries. Each:

| Field | Type | Notes |
|---|---|---|
| time | string | e.g. "0:00" |
| from | string | source stage, e.g. "Kettle" |
| to | string | destination stage, e.g. "Grounds" |
| event | string | short description, e.g. "Bloom pour" |
| amount | string | weight or volume, e.g. "45 g" |

## Reference

`data/v60.js` is a complete, working example. Match its shape and tone exactly. Step titles are sentence case, short, and specific. Details are plain and factual. Numbers are realistic for the method.
