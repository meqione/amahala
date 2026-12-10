export const skills = {
  languages: [
    { name: "Azerbaijani", level: "C2" },
    { name: "English", level: "B2" },
    { name: "Turkish", level: "B1" },
  ],
  areas: [
    "Pursuing growth in cybersecurity",
    "Building NOT, AND, and OR logic gates",
    "Programming LEGO Mindstorms EV3 with MakeCode (JavaScript)",
    "Dance instruction; qualified to teach dance classes as a professional dancer",
    "Editing and camerawork",
  ],
  tools: ["DaVinci Resolve", "iPhone 16 Pro", "MakeCode (JavaScript)"],
  // Tree levels are game progression ranks, not self-assessed proficiency.
  tree: [
    {
      id: "cybersecurity-focus",
      label: "Pursuing growth in cybersecurity",
      level: 1,
      category: "Current focus",
      requires: [],
      evidence: [],
    },
    {
      id: "logic-building",
      label: "Logic gates",
      description: "Building NOT, AND, and OR logic gates",
      level: 5,
      category: "Digital logic",
      requires: [],
      evidence: [
        {
          projectId: "logic-gates",
          detail: "Constructed three logic gates in the laboratory.",
        },
      ],
    },
    {
      id: "logic-not",
      label: "NOT gate",
      level: 5,
      category: "Digital logic",
      requires: ["logic-building"],
      evidence: [
        { projectId: "logic-gates", detail: "Built a NOT gate." },
      ],
    },
    {
      id: "logic-and",
      label: "AND gate",
      level: 5,
      category: "Digital logic",
      requires: ["logic-building"],
      evidence: [
        { projectId: "logic-gates", detail: "Built an AND gate." },
      ],
    },
    {
      id: "logic-or",
      label: "OR gate",
      level: 5,
      category: "Digital logic",
      requires: ["logic-building"],
      evidence: [
        { projectId: "logic-gates", detail: "Built an OR gate." },
      ],
    },
    {
      id: "binary-processing",
      label: "Binary processing",
      description: "Processing binary inputs and producing outputs",
      level: 5,
      category: "Digital logic",
      requires: ["logic-not", "logic-and", "logic-or"],
      evidence: [
        {
          projectId: "logic-gates",
          detail: "Learned how gates process binary inputs and produce outputs.",
        },
      ],
    },
    {
      id: "robotics-programming",
      label: "EV3 programming",
      description: "Programming LEGO Mindstorms EV3 with MakeCode (JavaScript)",
      level: 5,
      category: "Robotics",
      requires: [],
      evidence: [
        {
          projectId: "robotics",
          detail: "Programmed a LEGO Mindstorms EV3 robot in MakeCode.",
        },
      ],
    },
    {
      id: "black-tape-line",
      label: "Following a black-tape line",
      level: 5,
      category: "Robotics",
      requires: ["robotics-programming"],
      evidence: [
        {
          projectId: "robotics",
          detail: "Programmed the robot to follow a black-tape line.",
        },
      ],
    },
    {
      id: "predefined-paths",
      label: "Following two predefined paths",
      level: 5,
      category: "Robotics",
      requires: ["black-tape-line"],
      evidence: [
        {
          projectId: "robotics",
          detail: "The paths were a rectangle and a complex path.",
        },
      ],
    },
    {
      id: "dance-instruction",
      label: "Dance instruction",
      description: "Dance instruction; qualified to teach dance classes as a professional dancer",
      level: 5,
      category: "Teaching",
      requires: [],
      evidence: [],
    },
    {
      id: "dance-classes",
      label: "Teaching dance classes",
      level: 5,
      category: "Teaching",
      requires: ["dance-instruction"],
      evidence: [],
    },
    {
      id: "editing-camera",
      label: "Editing and camerawork",
      level: 3,
      category: "Media",
      requires: [],
      evidence: [
        { projectId: "logic-gates", detail: "Role: Editor & Cameraman." },
        { projectId: "hour-of-code", detail: "Role: Editor & Cameraman & Educator." },
        { projectId: "robotics", detail: "Role: Editor & Cameraman." },
      ],
    },
    {
      id: "video-editing",
      label: "Editing",
      level: 4,
      category: "Media",
      requires: ["editing-camera"],
      evidence: [
        { projectId: "logic-gates", detail: "Role: Editor." },
        { projectId: "hour-of-code", detail: "Role: Editor." },
        { projectId: "robotics", detail: "Role: Editor." },
      ],
    },
    {
      id: "camerawork",
      label: "Camerawork",
      level: 3,
      category: "Media",
      requires: ["editing-camera"],
      evidence: [
        { projectId: "logic-gates", detail: "Role: Cameraman." },
        { projectId: "hour-of-code", detail: "Role: Cameraman." },
        { projectId: "robotics", detail: "Role: Cameraman." },
      ],
    },
  ],
};