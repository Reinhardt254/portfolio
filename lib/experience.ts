export type ExperienceItem = {
  role: string;
  company: string;
  location: string;
  period: string;
  current?: boolean;
  summary: string;
  tools: string[];
};

export const experiences: ExperienceItem[] = [
  {
    role: "Software Developer",
    company: "Panda Flowers",
    location: "Naivasha, Kenya",
    period: "Mar 2024 - Present",
    current: true,
    summary:
      "Design, build, and maintain internal software systems used across departments. I work directly with teams from gathering requirements through deployment and day-to-day support.",
    tools: ["JavaScript", "PHP", "HTML", "CSS"],
  },
  {
    role: "Freelance Software Engineer",
    company: "Upwork",
    location: "Remote",
    period: "Apr 2023 - Present",
    current: true,
    summary:
      "Build websites and full-stack web apps for international clients. Freelancing taught me how to scope projects realistically, communicate trade-offs early, and ship on tight deadlines.",
    tools: ["Next.js", "React", "Node.js", "TypeScript"],
  },
  {
    role: "Full-Stack Developer",
    company: "Paid Studies",
    location: "Remote",
    period: "Sep 2023 - Dec 2023",
    summary:
      "Helped design and build an online research platform covering participant workflows, backend data models, and responsive frontend screens.",
    tools: ["Next.js", "Prisma", "MySQL", "Tailwind CSS"],
  },
  {
    role: "Software Engineer Intern",
    company: "Posta Kenya",
    location: "Kenya",
    period: "Apr 2023 - Aug 2023",
    summary:
      "Worked alongside a team of developers to maintain and improve existing postal management systems and fix production bugs.",
    tools: ["Web Systems", "SQL", "Team Engineering"],
  },
  {
    role: "Systems Engineer Intern",
    company: "Rift Valley Training Institute",
    location: "Kenya",
    period: "Apr 2022 - Aug 2022",
    summary:
      "Maintained and improved the school's student management system and helped integrate a fingerprint management system for attendance tracking.",
    tools: ["PHP", "JavaScript", "Bootstrap", "HTML & CSS"],
  },
];
