window.BREW_METHODS = window.BREW_METHODS || {};
window.BREW_METHODS["moka-pot"] = {
  id: "moka-pot",
  name: "Moka Pot",
  badge: "STOVETOP",
  tagline: "Steam-pressure stovetop brewer",
  description: "A three-chamber pot sits on a stove: water in the base boils and builds about 1.5 bar of steam pressure, which pushes the water up through a metal basket of coffee into the top chamber. It makes a strong, concentrated brew somewhere between drip and espresso.",
  chapter: "Pressure",
  duration: "5 min",
  level: "Beginner",
  problem: "You want espresso-strength coffee at home without a machine. Steam pressure can deliver it, but heat the pot wrong and the cup turns bitter and metallic.",
  keyIdea: "Steam pressure, not gravity, pushes water up through the coffee. Heat control is your only brew variable.",
  youWillLearn: [
    "How steam pressure drives the brew",
    "Why the basket must not be tamped",
    "When to stop the brew to avoid bitterness",
    "The ratio that keeps moka pot balanced"
  ],
  overview: [
    { label: "Brew time", value: "4 - 5 min" },
    { label: "Grind size", value: "Fine (coarser than espresso)" },
    { label: "Water temp", value: "Near boiling (~100 C)" },
    { label: "Coffee : water", value: "1:7 - 1:10" },
    { label: "Pressure", value: "~1.5 bar (steam)" },
    { label: "Filter", value: "Metal basket" },
    { label: "Best for", value: "Strong, espresso-like stovetop coffee" }
  ],
  steps: [
    {
      title: "Fill boiler",
      detail: "Fill the lower chamber with water up to just below the safety valve. Never cover the valve or the pot cannot vent pressure safely.",
      note: { label: "Water", value: "~150 g to the valve" },
      stage: 0
    },
    {
      title: "Load basket",
      detail: "Fill the filter basket with ground coffee and level it off with a finger. Do not tamp; water needs to pass through the bed freely.",
      note: { label: "Dose", value: "18 g coffee" },
      stage: 1
    },
    {
      title: "Assemble",
      detail: "Screw the top and bottom chambers together tightly so steam cannot escape around the threads while brewing.",
      stage: 0
    },
    {
      title: "Heat",
      detail: "Set the pot on a burner over medium heat with the lid open so you can watch the top chamber.",
      note: { label: "Heat", value: "Medium, ~4 - 5 min" },
      stage: 0
    },
    {
      title: "Brew",
      detail: "Steam pressure pushes hot water up through the basket and coffee rises into the top chamber. A gurgle signals the brew is done.",
      note: { label: "Pressure", value: "~1.5 bar" },
      stage: 1
    },
    {
      title: "Pour",
      detail: "Take the pot off the heat as soon as it gurgles and pour straight away so the coffee does not over-extract.",
      note: { label: "Yield", value: "~120 g" },
      stage: 2
    }
  ],
  flow: {
    nodes: [{ name: "Boiler", detail: "water to valve" }, { name: "Coffee Basket", detail: "fine, no tamp" }, { name: "Top Chamber", detail: "steam ~1.5 bar" }]
  },
  log: [
    { time: "0:00", from: "Kettle", to: "Boiler", event: "Fill to safety valve", amount: "150 g" },
    { time: "0:15", from: "Grinder", to: "Coffee Basket", event: "Dose and level, no tamp", amount: "18 g" },
    { time: "3:30", from: "Boiler", to: "Coffee Basket", event: "Hot water rises under steam", amount: "150 g" },
    { time: "4:15", from: "Coffee Basket", to: "Top Chamber", event: "Coffee extracts into top", amount: "~120 g" },
    { time: "4:45", from: "Top Chamber", to: "Cup", event: "Gurgle, remove from heat", amount: "~120 g yield" }
  ]
};
