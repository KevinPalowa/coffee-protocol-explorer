window.BREW_METHODS = window.BREW_METHODS || {};
window.BREW_METHODS["french-press"] = {
  id: "french-press",
  name: "French Press",
  badge: "IMMERSION",
  tagline: "Immersion press pot",
  description: "Coarse coffee steeps fully submerged in hot water inside a glass carafe. A metal mesh plunger is then pressed down to separate the grounds, leaving a full-bodied cup with more oils and fine sediment than a paper-filtered brew.",
  chapter: "Immersion",
  duration: "4 min",
  level: "Beginner",
  problem: "Your cup has silt at the bottom and turns bitter as it sits. Full immersion is forgiving, but the metal mesh lets fine particles through.",
  keyIdea: "Coffee and water sit together the whole time, so extraction is even and hard to overdo, but the mesh filter leaves fines behind.",
  youWillLearn: [
    "Why immersion forgives grind mistakes",
    "How the 4 minute steep balances extraction",
    "Why you plunge slowly to keep silt down",
    "The coarse grind that suits a mesh filter"
  ],
  overview: [
    { label: "Brew time", value: "4:00" },
    { label: "Grind size", value: "Coarse" },
    { label: "Water temp", value: "92 - 96 C" },
    { label: "Coffee : water", value: "1:15" },
    { label: "Pressure", value: "Gentle plunge" },
    { label: "Filter", value: "Metal mesh" },
    { label: "Best for", value: "Full-bodied immersion brews" }
  ],
  steps: [
    {
      title: "Preheat press",
      detail: "Rinse the carafe with hot water and discard it so the glass and plunger stay warm for the steep.",
      note: { label: "Rinse water", value: "~100 g off the boil" },
      stage: 2
    },
    {
      title: "Add coarse grounds",
      detail: "Add coarsely ground coffee to the warm carafe. A grind near sea-salt keeps fine particles from clogging the mesh.",
      note: { label: "Dose", value: "30 g coffee per 450 g water" },
      stage: 1
    },
    {
      title: "Pour hot water",
      detail: "Pour water just off the boil over the grounds, wetting them evenly until the carafe reaches the full weight.",
      note: { label: "Water temp", value: "92 - 96 C" },
      stage: 2
    },
    {
      title: "Break the crust",
      detail: "After about a minute, stir the floating layer of grounds so they fall and finish extracting evenly.",
      note: { label: "At", value: "~1:00" },
      stage: 2
    },
    {
      title: "Steep 4 minutes",
      detail: "Set the lid with the plunger raised and let the coffee steep. Four minutes from the first pour is the usual target.",
      note: { label: "Steep", value: "4:00 total" },
      stage: 2
    },
    {
      title: "Press plunger",
      detail: "Press the plunger down slowly and steadily. A fast press forces fines through the mesh and makes the cup muddy.",
      note: { label: "Press", value: "~30 s" },
      stage: 2
    },
    {
      title: "Serve",
      detail: "Pour right away and avoid leaving coffee in the press, where it would keep extracting and turn bitter.",
      note: { label: "Yield", value: "~380 g" },
      stage: 3
    }
  ],
  flow: {
    nodes: [{ name: "Kettle", detail: "92-96 C" }, { name: "Grounds", detail: "coarse" }, { name: "Press Carafe", detail: "steep 4 min" }, { name: "Cup", detail: "1:15" }]
  },
  log: [
    { time: "0:00", from: "Kettle", to: "Press Carafe", event: "Preheat and rinse", amount: "100 g" },
    { time: "0:30", from: "Grinder", to: "Grounds", event: "Dose coarse grounds", amount: "30 g" },
    { time: "0:45", from: "Kettle", to: "Press Carafe", event: "Pour hot water", amount: "450 g" },
    { time: "1:45", from: "Press Carafe", to: "Press Carafe", event: "Break the crust", amount: "450 g brew" },
    { time: "4:00", from: "Press Carafe", to: "Press Carafe", event: "Press plunger slowly", amount: "~380 g" },
    { time: "4:30", from: "Press Carafe", to: "Cup", event: "Serve", amount: "~380 g yield" }
  ]
};
