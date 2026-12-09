import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Briefcase, Code2, MapPin, ArrowUpRight } from "lucide-react";
import Button from "@/components/button";
import { languages } from "@/lib/languages";

export const metadata: Metadata = {
  title: "About | Reinhardt Lagat",
  description:
    "Background and tech stack of Reinhardt Lagat, a full-stack software engineer based in Kenya.",
};

const AboutPage = () => {
  return (
    <main className="bg-background min-h-screen py-10 pt-4">
      <div className="w-full mx-auto space-y-12 pb-12 box-border">
        <header className="space-y-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
              About
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              My journey into{" "}
              <span className="text-blue-600 dark:text-blue-400">tech</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Full-stack software engineer building web applications, backend
              APIs, and mobile apps from Kenya.
            </p>
          </div>

          <div className="w-full content-divider pt-2" />
        </header>

        <section
          id="story"
          className="scroll-mt-24 grid gap-8 lg:grid-cols-[1fr_280px] lg:items-start"
        >
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
              How I got into tech
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-foreground">
              <p>
                My interest in tech started long before I wrote my first line of
                code. As a kid, I took apart old TVs, stared at rainbow
                reflections on compact discs, and tried to figure out how things
                worked inside. That curiosity stayed with me until high school,
                when I finally got into a computer class.
              </p>
              <p>
                From there I tried everything I could get my hands on: hardware,
                networking, and software. Somewhere along the way I realized I
                enjoyed building things most, so I chose software engineering.
              </p>
              <p>
                Today I work across the stack. On the frontend I use React and
                Next.js, on the backend I work with Node.js, Express, FastAPI,
                SQL, and MongoDB, and on mobile I build with React Native. That
                same childhood curiosity still drives my work, just with fewer
                broken TVs.
              </p>
            </div>
          </div>

          <aside className="rounded-xl border border-border bg-card p-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Snapshot
            </p>
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Briefcase
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-muted-foreground">Current role</dt>
                  <dd className="font-medium text-foreground">
                    Software Developer, Panda Flowers
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-muted-foreground">Based in</dt>
                  <dd className="font-medium text-foreground">Kenya</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Code2
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-muted-foreground">Primary focus</dt>
                  <dd className="font-medium text-foreground">
                    Full-stack web & mobile apps
                  </dd>
                </div>
              </div>
            </dl>
            <div className="pt-2 border-t border-border flex flex-col gap-2">
              <Link
                href="/experience"
                className="inline-flex items-center justify-between rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 cursor-pointer"
              >
                <span>View experience</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
              >
                <span>Get in touch</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </section>

        <section id="stack" className="scroll-mt-24 space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
              Tech{" "}
              <span className="text-blue-600 dark:text-blue-400">stack</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              Languages, frameworks, and databases I work with regularly.
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {languages.map((item) => (
              <li
                key={item.name}
                className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5"
              >
                <Image
                  alt=""
                  aria-hidden="true"
                  src={item.photo}
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded object-cover shrink-0"
                />
                <span className="truncate text-sm font-medium text-foreground">
                  {item.name}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex justify-start pt-2">
          <Button link="/experience" text="See my experience" />
        </div>
      </div>
    </main>
  );
};

export default AboutPage;
