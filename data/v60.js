window.BREW_METHODS = window.BREW_METHODS || {};
window.BREW_METHODS["v60"] = {
  id: "v60",
  name: "V60",
  badge: "POUR OVER",
  tagline: "Cone pour over",
  description: "A Hario V60 cone holds a paper filter above a cup or carafe. Hot water is poured by hand in stages and gravity pulls it through the coffee bed. The conical shape and one large hole put flow control in the pour itself, so it rewards a steady hand.",
  chapter: "Pour Over",
  duration: "3 min",
  level: "Beginner",
  problem: "Your pour-over either stalls and turns bitter, or drains too fast and tastes weak. Total control means every choice, from grind to pour speed, changes the cup.",
  keyIdea: "Flow rate is the recipe. The cone has one large hole, so you, not the brewer, decide how fast water passes through the bed.",
  youWillLearn: [
    "Why the bloom releases gas before extraction",
    "How pour speed controls flow rate",
    "The ratio and grind that suit a paper cone",
    "What a flat, even bed tells you about the brew"
  ],
  overview: [
    { label: "Brew time", value: "2:30 - 3:30" },
    { label: "Grind size", value: "Medium-fine" },
    { label: "Water temp", value: "92 - 96 C" },
    { label: "Coffee : water", value: "1:15 - 1:17" },
    { label: "Filter", value: "Paper (cone)" },
    { label: "Pressure", value: "Gravity only" },
    { label: "Best for", value: "Bright, clean single origins" }
  ],
  steps: [
    {
      title: "Rinse filter",
      detail: "Place the paper filter and rinse it with hot water to wash out paper taste and preheat the cone. Discard the rinse water.",
      note: { label: "Rinse water", value: "~50 g off the boil" },
      stage: 2
    },
    {
      title: "Dose & level",
      detail: "Add the ground coffee and shake or level the bed so water passes through it evenly instead of channelling.",
      note: { label: "Dose", value: "15 g coffee per 250 g water" },
      stage: 1
    },
    {
      title: "Bloom",
      detail: "Pour about twice the coffee's weight in water and wait. Gases escape and the bed rises as the grounds saturate.",
      note: { label: "Bloom", value: "30 - 45 s" },
      stage: 1
    },
    {
      title: "First pour",
      detail: "Pour in slow spirals from the centre outward, keeping the water level steady without hitting the paper walls.",
      note: { label: "Pour to", value: "60% of total water" },
      stage: 1
    },
    {
      title: "Second pour",
      detail: "Continue pouring to the full water weight, aiming to finish around the two-minute mark.",
      note: { label: "Pour to", value: "250 g total" },
      stage: 1
    },
    {
      title: "Drawdown",
      detail: "Let the bed drain until it looks flat and the cone stops dripping. The brew is ready to serve.",
      note: { label: "Total time", value: "2:30 - 3:30" },
      stage: 3
    }
  ],
  flow: {
    nodes: [{ name: "Kettle", detail: "92-96 C" }, { name: "Grounds", detail: "15 g medium-fine" }, { name: "Paper Filter", detail: "paper cone" }, { name: "Carafe", detail: "225 g yield" }]
  },
  log: [
    { time: "0:00", from: "Kettle", to: "Paper Filter", event: "Rinse and preheat", amount: "50 g" },
    { time: "0:30", from: "Grinder", to: "Grounds", event: "Dose and level", amount: "15 g" },
    { time: "0:45", from: "Kettle", to: "Grounds", event: "Bloom pour", amount: "30 g" },
    { time: "1:15", from: "Kettle", to: "Grounds", event: "First pour", amount: "150 g" },
    { time: "2:00", from: "Kettle", to: "Grounds", event: "Second pour", amount: "250 g" },
    { time: "3:15", from: "Paper Filter", to: "Carafe", event: "Drawdown complete", amount: "~225 g yield" }
  ]
};
