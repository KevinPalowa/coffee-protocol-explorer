window.BREW_METHODS = window.BREW_METHODS || {};
window.BREW_METHODS["aeropress"] = {
  id: "aeropress",
  name: "Aeropress",
  badge: "PRESSURE",
  tagline: "Plunger pressure brewer",
  description: "Coffee and water steep briefly in a plastic chamber, then a plunger is pushed down to force the brew through a small paper filter. Gentle pressure and a short steep give a clean, low-acid cup in about two minutes.",
  chapter: "Pressure",
  duration: "2 min",
  level: "Intermediate",
  problem: "You want one clean cup, fast, with less bitterness than a French press and no machine. Hand pressure gives control without complexity.",
  keyIdea: "A gentle press forces water through a paper filter under mild pressure, combining immersion and percolation in one short brew.",
  youWillLearn: [
    "How plunging pressure speeds extraction",
    "Why lower water temperature tames bitterness",
    "How paper filtration leaves a clean cup",
    "When to stop pressing at the hiss"
  ],
  overview: [
    { label: "Brew time", value: "~2:00" },
    { label: "Grind size", value: "Medium-fine" },
    { label: "Water temp", value: "85 - 90 C" },
    { label: "Coffee : water", value: "1:15" },
    { label: "Pressure", value: "Manual plunge" },
    { label: "Filter", value: "Paper (micro)" },
    { label: "Best for", value: "Single-cup, low-acid brews" }
  ],
  steps: [
    {
      title: "Place filter",
      detail: "Set a paper filter in the cap, rinse it with hot water, and twist the cap onto the chamber over the cup.",
      note: { label: "Rinse water", value: "~20 g" },
      stage: 2
    },
    {
      title: "Add grounds",
      detail: "Add medium-fine coffee to the chamber and level the bed so the plunge pushes water through it evenly.",
      note: { label: "Dose", value: "15 g coffee" },
      stage: 1
    },
    {
      title: "Pour water",
      detail: "Pour water around 85 to 90 C over the grounds until the chamber reaches the full weight, then let it sit.",
      note: { label: "Water", value: "225 g at 85 - 90 C" },
      stage: 2
    },
    {
      title: "Stir",
      detail: "Stir briefly to wet every particle, then seal the chamber with the plunger to stop the coffee dripping out.",
      note: { label: "Stir", value: "~10 s" },
      stage: 2
    },
    {
      title: "Press slowly",
      detail: "Press the plunger down at a steady pace, keeping the pressure gentle so the bed filters evenly.",
      note: { label: "Press", value: "~30 s" },
      stage: 2
    },
    {
      title: "Stop at the hiss",
      detail: "Stop pressing the moment the hiss of escaping air begins, before the puck is squeezed dry and adds harshness.",
      note: { label: "Total time", value: "~2:00" },
      stage: 3
    }
  ],
  flow: {
    nodes: [{ name: "Kettle", detail: "85-90 C" }, { name: "Grounds", detail: "medium-fine" }, { name: "Chamber", detail: "plunge ~2 min" }, { name: "Cup", detail: "clean cup" }]
  },
  log: [
    { time: "0:00", from: "Kettle", to: "Chamber", event: "Rinse filter", amount: "20 g" },
    { time: "0:15", from: "Grinder", to: "Grounds", event: "Dose grounds", amount: "15 g" },
    { time: "0:30", from: "Kettle", to: "Chamber", event: "Pour water", amount: "225 g" },
    { time: "0:40", from: "Chamber", to: "Chamber", event: "Stir", amount: "240 g brew" },
    { time: "1:00", from: "Chamber", to: "Cup", event: "Press plunger", amount: "~200 g" },
    { time: "1:45", from: "Chamber", to: "Cup", event: "Stop at the hiss", amount: "~200 g yield" }
  ]
};
