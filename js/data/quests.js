export const quests = [
  {
    id: "ada-education",
    type: "education",
    title: "ADA University",
    period: "2025-2030",
    status: "in-progress",
    description:
      "Currently pursuing undergraduate studies in the BSM'30 program at ADA University.",
    loot: "",
    xpReward: 10,
  },
  {
    id: "hour-of-code",
    type: "project",
    title: "Hour of Code",
    period: "5 December 2026",
    status: "completed",
    description:
      "Taught one lesson to a community with limited access to technology.",
    loot: "I learned how to be a pedagogue and how demanding it is to teach.",
    xpReward: 10,
  },
  {
    id: "robotics",
    type: "project",
    title: "Robotics",
    period: "28 November 2026",
    status: "completed",
    description:
      "Programmed a LEGO Mindstorms EV3 robot in MakeCode (JavaScript) to follow a black-tape line along a rectangle and a complex path.",
    loot: "",
    xpReward: 10,
  },
  {
    id: "logic-gates",
    type: "project",
    title: "Logic Gates Project",
    period: "17 October 2026",
    status: "completed",
    description:
      "Constructed NOT, AND, and OR gates in the laboratory and explored binary input processing.",
    loot: "I learned how logic gates process binary inputs and produce outputs.",
    xpReward: 10,
  },
  {
    id: "secondary-school-179",
    type: "education",
    title: "Secondary School No. 179",
    period: "2014-2025",
    status: "completed",
    description: "The times when I was trying to survive in Binagadi.",
    loot: "",
    xpReward: 10,
  },
  {
    id: "dance-activity",
    type: "activity",
    title: "Dance Diploma",
    period: "2014-2022",
    status: "completed",
    description:
      "After 8 years of participating in amateur dance classes, I was awarded a diploma and qualified to teach dance classes as a professional dancer.",
    loot: "",
    xpReward: 10,
  },
];

export function getQuestLootText(quest) {
  if (typeof quest.loot !== "string") return "";

  const loot = quest.loot.trim();
  return /^not specified\.?$/i.test(loot) ? "" : loot;
}