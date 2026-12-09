import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Button from "@/components/button";
import { experiences } from "@/lib/experience";

export const metadata: Metadata = {
  title: "Experience | Reinhardt Lagat",
  description:
    "Work experience of Reinhardt Lagat across product teams, internal software, and freelance client projects.",
};

const ExperiencePage = () => {
  return (
    <main className="bg-background min-h-screen py-10 pt-4">
      <div className="w-full mx-auto space-y-10 pb-12 box-border">
        <header className="space-y-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Experience
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              Work{" "}
              <span className="text-blue-600 dark:text-blue-400">
                experience
              </span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Roles across product teams, internal business software, and client
              work.
            </p>
          </div>

          <div className="w-full content-divider pt-2" />
        </header>

        <section aria-label="Work history" className="space-y-6">
          <ol className="relative space-y-6 border-l border-border pl-6">
            {experiences.map((item) => (
              <li
                key={`${item.company}-${item.period}`}
                className="relative rounded-xl border border-border bg-card p-5"
              >
                <span
                  aria-hidden="true"
                  className={
                    item.current
                      ? "absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-background bg-blue-600 dark:bg-blue-400"
                      : "absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-background bg-muted-foreground/50"
                  }
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">
                      {item.role}
                    </h2>
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      {item.company}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {item.location}
                      </span>
                    </p>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground shrink-0">
                    {item.period}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border bg-card p-5">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Want to see what I have built?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse selected projects, or go back to my story and tech stack.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 cursor-pointer"
            >
              View projects
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              Back to about
            </Link>
          </div>
        </div>

        <div className="flex justify-start pt-1">
          <Button link="/projects" text="Check out my projects" />
        </div>
      </div>
    </main>
  );
};

export default ExperiencePage;
