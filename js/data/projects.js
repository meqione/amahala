export const projects = [
  {
    id: "logic-gates",
    title: "Logic Gates Project",
    cover: "assets/images/projects/not-and-or-gate.jpeg",
    youtube: "https://youtu.be/SdROZ8tNWIM?si=uWCBDfK2MO0_od61",
    description:
      "Explores the fundamentals of digital logic by constructing three logic gates in the laboratory: NOT, AND, and OR.",
    role: "Editor & Cameraman",
    tools: ["Breadboard", "Circuits", "Transistors"],
    videoTools: ["DaVinci Resolve", "iPhone 16 Pro"],
    learned:
      "I learned to build logic gates and about their role in processing binary inputs and producing outputs.",
    challenges:
      "While working in the laboratory, some LEDs did not work, which caused a few problems when building the logic gates. However, we successfully managed to overcome these challenges.",
    result:
      "Thanks to our teamwork, we successfully built the AND, OR, and NOT gates. We then edited the video footage we recorded during the construction process and uploaded our final video to YouTube.",
  },
  {
    id: "hour-of-code",
    title: "Hour of Code",
    cover: "assets/images/projects/hour-of-code.jpg",
    youtube: "https://youtu.be/3lVPz2VHW4g?si=5h7v6i8v_rxidkvi",
    description:
      "Taught one lesson to a community with limited access to technology.",
    role: "Editor & Cameraman & Educator",
    tools: ["MakeCode"],
    videoTools: ["DaVinci Resolve", "iPhone 16 Pro"],
    learned: "I learned how to be a pedagogue and how hard it is.",
    challenges:
      "After contacting several schools, we, as Group 21, reached an agreement with Secondary School No. 144 and successfully carried out our project there.",
    result:
      "The lessons we taught, the games we played, and the kindness we showed the children made them very happy. Perhaps we also had a positive impact on their future decisions and the steps they will take in life.",
  },
  {
    id: "robotics",
    title: "Robotics",
    cover: "assets/images/projects/robotics.png",
    youtube: "https://youtu.be/hZxpAvRRypg?si=mgz4E0f4OIB0xzl1",
    description:
      "A LEGO Mindstorms EV3 robot programmed in MakeCode (JavaScript) to follow a black-tape line along two predefined paths: a rectangle and a complex path.",
    role: "Editor & Cameraman",
    tools: ["LEGO Mindstorms EV3", "MakeCode (JavaScript)"],
    videoTools: ["DaVinci Resolve", "iPhone 16 Pro"],
    learned: "Not specified.",
    challenges:
      "After our first laboratory session, we learned that the code we had written could not be uploaded to the robot through the program. Instead, we had to write the code on a website. Losing one lab session did not discourage us. During the second session, we rewrote the code from our first session on the website and managed to make up for the time we had lost.",
    result:
      "As a result of our code, the robot successfully followed the designated path. Moreover, it was able to easily navigate curved lines by detecting and following the black line along the route.",
  },
];

export function getProjectToolCategories() {
  const mainTools = projects.flatMap((project) => project.tools ?? []);
  const videoTools = projects.flatMap((project) => project.videoTools ?? []);
  const electronics = ["Breadboard", "Circuits", "Transistors"];

  const codeTools = [
    ...new Set(
      mainTools
        .filter(
          (tool) => /^MakeCode/i.test(tool) || tool === "LEGO Mindstorms EV3"
        )
        .map((tool) => (/^MakeCode/i.test(tool) ? "MakeCode (JavaScript)" : tool))
    ),
  ];
  const electronicsTools = [...new Set(mainTools.filter((tool) => electronics.includes(tool)))];
  const mediaTools = [...new Set(videoTools)];

  return [
    { label: "Code", tools: codeTools },
    { label: "Electronics", tools: electronicsTools },
    { label: "Media", tools: mediaTools },
  ].filter((category) => category.tools.length > 0);
}