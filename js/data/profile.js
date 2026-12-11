export const profile = {
  name: "Maharram Verdiyev",
  photo: "assets/images/profile/IMG_7396.jpg",
  classTitle: "Portfolio profile",
  tagline: "meqi/one",
  about: [
    "I'm Maharram Verdiyev, a guy trying to survive in Binagadi while working towards his future—and yes, you're currently on his profile...",
  ],
  callToAction: "Click for a free → ||HUG||",
  currently:
    "Currently, I'm working alongside my cousin to develop and improve 8008gear, a computer hardware retail brand, while focusing on my academic life and pursuing my growth in the field of cybersecurity.",
  education: {
    institution: "ADA University",
    program: "BSM'30 program",
    status: "Currently pursuing undergraduate studies",
  },
  languages: [
    { name: "Azerbaijani", level: "Native" },
    { name: "English", level: "B2" },
    { name: "Turkish", level: "B1" },
    { name: "Russian", level: "A2" },
  ],
  interests:
    "In my free time, I enjoy watching movies, listening to music, and playing video games. When I'm free from any kind of pressure, especially academic pressure, I prefer spending my time reading books.",
  links: {
    github: "https://github.com/meqione",
    linkedin: "https://az.linkedin.com/in/maharram-verdiyev-018414382",
  },
};

export function formatLanguage(language) {
  if (!language || typeof language.name !== "string") return "";
  const name = language.name.trim();
  const level = typeof language.level === "string" ? language.level.trim() : "";
  if (!name) return "";
  if (!level) return name;
  return level.toLowerCase() === "native" ? `${name} (Native)` : `${name} ${level}`;
}