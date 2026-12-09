import type { Metadata } from "next";
import Button from "@/components/button";
import { ExternalLink, Github } from "lucide-react";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Projects | Reinhardt Lagat",
  description:
    "Selected web and mobile projects by Reinhardt Lagat, covering SaaS tools, ecommerce, and full-stack apps.",
};

type Project = {
  title: string;
  image: string;
  alt: string;
  live?: string;
  github?: string;
  description: string;
  stack: string[];
};

const projects: Project[] = [
  {
    title: "Quote Me",
    image: "/projects/quoteme.png",
    alt: "Quote Me project",
    live: "https://quoteme.reinhardtdev.com/",
    github: "https://github.com/Reinhardt254/Quote-Me",
    description:
      "A modern SaaS quote poster studio for turning written lines into social graphics. Style quotes with curated layouts, brand colors, and multiple aspect ratios, then export crisp HD posters ready to share in seconds.",
    stack: ["NextJS", "Javascript", "Tailwind", "MongoDB", "Mongoose", "NextAuth"],
  },
  {
    title: "DailyKit",
    image: "/projects/dailykit.png",
    alt: "DailyKit everyday tools",
    live: "https://tools.reinhardtdev.com/",
    github: "https://github.com/Reinhardt254/Qrcode-generator",
    description:
      "DailyKit is a private workspace of everyday utilities, from QR codes and link cleaning to image compression, PDF tools, and timezone checks. Each tool opens on its own direct URL, with no file uploads.",
    stack: ["NextJS"],
  },
  {
    title: "Ecommerce Admin",
    image: "/projects/shop.png",
    alt: "Ecommerce admin dashboard",
    live: "https://shop.reinhardtdev.com/a42ef8e0-93e8-4f74-a100-c63b6dd4a845",
    github: "https://github.com/Reinhardt254/e-commerce-saas-Admin",
    description:
      "An admin dashboard for an ecommerce store, with charts for sales statistics. Built with Next.js, Prisma, and MySQL, it lets an admin create stores, add products and their attributes, and exposes APIs that power the client store.",
    stack: [
      "NextJS",
      "TypeScript",
      "Tailwind",
      "Prisma",
      "MySQL",
      "Clerk Auth",
      "Shadcn Ui",
      "Stripe",
    ],
  },
  {
    title: "Client Store",
    image: "/projects/kwote.png",
    alt: "Kwote client store",
    live: "https://kwote.reinhardtdev.com/",
    github: "https://github.com/Reinhardt254/e-commerce-client-store",
    description:
      "A client-facing ecommerce store built with Next.js and Prisma on a MySQL database. Shoppers can browse products with detailed attributes, while live APIs from the admin dashboard keep listings, inventory, and store settings updated in real time.",
    stack: ["NextJS", "TypeScript", "Tailwind", "Shadcn Ui", "Stripe"],
  },
  {
    title: "Realmcheck",
    image: "/projects/realmcheck.png",
    alt: "Realmcheck AI essay detector",
    live: "https://realmcheck.com/",
    description:
      "Realmcheck is an AI essay detector that scores a draft and highlights each sentence as human, mixed, or AI. Teachers and students can then humanize or paraphrase the flagged lines without leaving the page.",
    stack: [
      "React",
      "TanStack",
      "NestJS",
      "Postgres",
      "Whoop",
      "Tailwind",
      "Shadcn Ui",
      "AI",
    ],
  },
  {
    title: "mood.ly",
    image: "/projects/moodly.jpg",
    alt: "mood.ly mindfulness app",
    github: "https://github.com/Reinhardt254/Mindly-app",
    description:
      "mood.ly is a daily mindfulness companion built for affirmations, mood check-ins, and streaks. Choose a feeling, follow today's short practice, and keep a gentle record of confidence, gratitude, calm, and self love each day.",
    stack: [
      "Expo",
      "React Native",
      "TypeScript",
      "NestJS",
      "Prisma",
      "Postgres",
      "TanStack",
      "Zustand",
    ],
  },
];

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex h-full min-w-0 flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-muted">
        <Image
          alt={project.alt}
          src={project.image}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="absolute top-3 right-3 flex gap-2">
          {project.live ? (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.alt} in a new tab`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background shadow-md transition-transform hover:scale-105"
            >
              <ExternalLink size={16} />
            </a>
          ) : null}
          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.alt} on GitHub in a new tab`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background shadow-md transition-transform hover:scale-105"
            >
              <Github size={16} />
            </a>
          ) : null}
        </div>
      </div>
      <h2 className="mt-4 text-lg font-semibold text-foreground">
        {project.title}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {project.description}
      </p>
      <div
        className={`mt-3 flex flex-wrap gap-2 ${
          project.title === "Ecommerce Admin" || project.title === "Client Store"
            ? "max-w-[18.5rem]"
            : ""
        }`}
      >
        {project.stack.map((item) => (
          <p
            key={item}
            className="rounded-3xl bg-chip px-2 py-1 text-center text-xs font-semibold text-foreground"
          >
            {item}
          </p>
        ))}
      </div>
    </article>
  );
}

const Projects = () => {
  return (
    <main className="bg-background min-h-screen py-10 pt-4 projects-page">
      <div className="w-full mx-auto space-y-10 pb-12 box-border">
        <header className="space-y-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Projects
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              Recent{" "}
              <span className="text-blue-600 dark:text-blue-400">
                projects
              </span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Web apps, SaaS tools, ecommerce systems, and mobile projects I
              have designed and built.
            </p>
          </div>
          <div className="w-full content-divider pt-2" />
        </header>

        <div className="grid w-full grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.live ?? project.github ?? project.title}
              project={project}
            />
          ))}
          <div className="col-span-full pb-2 pt-2">
            <Button link="/contact" text="Convinced? Hire me" />
          </div>
        </div>
      </div>
    </main>
  );
};

export default Projects;
