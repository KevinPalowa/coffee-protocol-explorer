window.BREW_METHODS = window.BREW_METHODS || {};
window.BREW_METHODS["espresso"] = {
  id: "espresso",
  name: "Espresso",
  badge: "PRESSURE",
  tagline: "9 bar pump shot",
  description: "A machine forces water heated to 90-96 C through a tightly packed bed of very fine coffee at 9 bar of pressure. The 25-30 second shot yields a concentrated, syrupy coffee topped with a layer of golden crema.",
  chapter: "Pressure",
  duration: "1 min",
  level: "Advanced",
  problem: "A shot runs too fast or too slow, tasting sour or ashy. Nine bars of pressure expose every grind and dose mistake in a matter of seconds.",
  keyIdea: "Nine bars of pressure compress about 25 seconds of extraction into one dense shot, so small input errors become large taste errors.",
  youWillLearn: [
    "Why grind size is the main lever",
    "How dose, distribution and tamp interact",
    "What a 25 to 30 second shot should look like",
    "How crema signals a fresh, even extraction"
  ],
  overview: [
    { label: "Brew time", value: "25 - 30 s" },
    { label: "Grind size", value: "Very fine" },
    { label: "Water temp", value: "90 - 96 C" },
    { label: "Coffee : water", value: "1:2" },
    { label: "Pressure", value: "9 bar" },
    { label: "Filter", value: "Metal portafilter basket" },
    { label: "Yield", value: "36 g (from 18 g)" }
  ],
  steps: [
    {
      title: "Grind & dose",
      detail: "Grind very fine and dose the coffee straight into the portafilter basket, then level off the top.",
      note: { label: "Dose", value: "18 g" },
      stage: 1
    },
    {
      title: "Distribute",
      detail: "Break up any clumps and settle the grounds so the bed is even before tamping.",
      stage: 1
    },
    {
      title: "Tamp",
      detail: "Press the coffee with a level tamper using firm, even pressure so water meets the same resistance everywhere.",
      note: { label: "Force", value: "~15 kg, level" },
      stage: 1
    },
    {
      title: "Lock in",
      detail: "Lock the portafilter into the group head and place a cup or scale beneath the spout to catch the shot.",
      stage: 2
    },
    {
      title: "Pull shot",
      detail: "Start the pump and let the water push through the puck. Aim for the shot to finish in 25-30 seconds.",
      note: { label: "Time", value: "25 - 30 s" },
      stage: 2
    },
    {
      title: "Check crema",
      detail: "Watch for a golden crema on top and stop the shot once the target weight is reached.",
      note: { label: "Yield", value: "36 g" },
      stage: 3
    }
  ],
  flow: {
    nodes: [{ name: "Boiler", detail: "9 bar, 90-96 C" }, { name: "Puck", detail: "18 g very fine" }, { name: "Portafilter", detail: "tamped level" }, { name: "Cup", detail: "36 g in 25-30 s" }]
  },
  log: [
    { time: "0:00", from: "Grinder", to: "Puck", event: "Grind and dose", amount: "18 g" },
    { time: "0:05", from: "Tamper", to: "Puck", event: "Distribute and tamp", amount: "18 g" },
    { time: "0:15", from: "Boiler", to: "Puck", event: "Pre-infusion", amount: "5 g" },
    { time: "0:25", from: "Boiler", to: "Puck", event: "Extraction at 9 bar", amount: "36 g" },
    { time: "0:30", from: "Portafilter", to: "Cup", event: "Shot complete", amount: "36 g yield" }
  ]
};
