window.BREW_METHODS = window.BREW_METHODS || {};
window.BREW_METHODS["cold-brew"] = {
  id: "cold-brew",
  name: "Cold Brew",
  badge: "COLD BREW",
  tagline: "Iced immersion concentrate",
  description: "Coarse coffee steeps in cold water for hours instead of minutes. The low temperature and long contact time pull out sweetness while leaving most acids and bitterness behind, producing a smooth concentrate that is diluted over ice.",
  chapter: "Immersion",
  duration: "12-24 h",
  level: "Beginner",
  problem: "Hot brewing brings out acid and bitterness you do not want. You want a smooth, sweet concentrate that keeps in the fridge for days.",
  keyIdea: "Cold water extracts slowly and selectively: less acid and bitterness, more sweetness, and no heat required.",
  youWillLearn: [
    "Why low temperature slows extraction",
    "How the coarse grind prevents over-extraction",
    "The concentrate versus ready-to-drink ratios",
    "How to filter and store a batch"
  ],
  overview: [
    { label: "Brew time", value: "12 - 24 h" },
    { label: "Grind size", value: "Coarse" },
    { label: "Water temp", value: "Cold or room temp" },
    { label: "Coffee : water", value: "1:8 concentrate" },
    { label: "Pressure", value: "None (immersion)" },
    { label: "Filter", value: "Fine mesh or paper" },
    { label: "Best for", value: "Smooth, low-acid iced coffee" }
  ],
  steps: [
    {
      title: "Grind coarse",
      detail: "Grind the coffee to a coarse, sea-salt texture so it extracts slowly over the long steep instead of turning bitter.",
      note: { label: "Dose", value: "100 g coffee per 800 g water" },
      stage: 1
    },
    {
      title: "Add water to grounds",
      detail: "Combine the grounds and cold or room-temperature water in a large jar. The water should cover all of the coffee.",
      note: { label: "Ratio", value: "1:8 for concentrate" },
      stage: 2
    },
    {
      title: "Stir to saturate",
      detail: "Stir until no dry pockets remain and the grounds are all wet. Clumps left floating will under-extract.",
      note: { label: "Stir", value: "~30 s" },
      stage: 2
    },
    {
      title: "Steep cold",
      detail: "Cover the jar and steep in the fridge. Twelve hours gives a lighter brew, while a full day pulls out more body and sweetness.",
      note: { label: "Steep", value: "12 - 24 h in the fridge" },
      stage: 2
    },
    {
      title: "Filter",
      detail: "Strain the concentrate through a fine mesh or paper filter to remove the spent grounds and any fine sediment.",
      note: { label: "Yield", value: "~700 g concentrate" },
      stage: 3
    },
    {
      title: "Serve over ice",
      detail: "Dilute the concentrate roughly one to one with cold water or milk and pour over ice to taste.",
      note: { label: "Dilution", value: "1:1 with water or milk" },
      stage: 4
    }
  ],
  flow: {
    nodes: [{ name: "Cold Water", detail: "room temp" }, { name: "Grounds", detail: "coarse" }, { name: "Steep Jar", detail: "12-24 h" }, { name: "Strainer", detail: "paper or mesh" }, { name: "Glass", detail: "over ice" }]
  },
  log: [
    { time: "0:00", from: "Grinder", to: "Grounds", event: "Coarse grind", amount: "100 g" },
    { time: "0:05", from: "Grounds", to: "Steep Jar", event: "Add grounds", amount: "100 g" },
    { time: "0:10", from: "Cold Water", to: "Steep Jar", event: "Add cold water", amount: "800 g" },
    { time: "0:15", from: "Steep Jar", to: "Steep Jar", event: "Stir to saturate", amount: "900 g brew" },
    { time: "12:00", from: "Steep Jar", to: "Strainer", event: "Filter concentrate", amount: "~700 g" },
    { time: "12:10", from: "Strainer", to: "Glass", event: "Dilute and serve over ice", amount: "1:1 with water" }
  ]
};
