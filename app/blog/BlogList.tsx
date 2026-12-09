"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const POSTS_PER_PAGE = 8;

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface Blog {
  id: string;
  title: string;
  excerpt: string | null;
  slug: string;
  createdAt: string;
  tags: Array<{ id: string; name: string }>;
}

interface BlogListProps {
  blogs: Blog[];
}

export default function BlogList({ blogs }: BlogListProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredBlogs = useMemo(() => {
    if (!search.trim()) return blogs;
    const query = search.toLowerCase();
    return blogs.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        (b.excerpt && b.excerpt.toLowerCase().includes(query)) ||
        (b.tags && b.tags.some((tag) => tag.name.toLowerCase().includes(query)))
    );
  }, [blogs, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBlogs.length / POSTS_PER_PAGE)
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedBlogs = useMemo(() => {
    const start = (page - 1) * POSTS_PER_PAGE;
    return filteredBlogs.slice(start, start + POSTS_PER_PAGE);
  }, [filteredBlogs, page]);

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setPage(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const rangeStart =
    filteredBlogs.length === 0 ? 0 : (page - 1) * POSTS_PER_PAGE + 1;
  const rangeEnd = Math.min(page * POSTS_PER_PAGE, filteredBlogs.length);

  return (
    <main className="bg-background min-h-screen py-10 pt-4">
      <div className="w-full mx-auto space-y-8 pb-12 box-border">
        <header className="space-y-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Blog
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              Notes on{" "}
              <span className="text-blue-600 dark:text-blue-400">
                engineering
              </span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Practical writing on frontend, backend, databases, and building
              software that holds up in production.
            </p>
          </div>
          <div className="w-full content-divider pt-2" />
        </header>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search blog posts"
            className="max-w-md bg-muted border-border text-foreground placeholder:text-muted-foreground"
          />
          {filteredBlogs.length > 0 ? (
            <p className="text-sm text-muted-foreground">
              Showing {rangeStart}-{rangeEnd} of {filteredBlogs.length} posts
            </p>
          ) : null}
        </div>

        <div className="space-y-8">
          {paginatedBlogs.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-muted-foreground">
                {search
                  ? "No blog posts match your search."
                  : "No blog posts yet."}
              </p>
            </div>
          ) : (
            paginatedBlogs.map((post, index) => {
              const href = `/blog/${post.slug}/${post.id}`;

              return (
                <div key={post.id}>
                  <article className="group">
                    <h2 className="text-2xl font-bold pb-2">
                      <Link
                        href={href}
                        className="text-link transition-colors hover:text-accent-muted cursor-pointer"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <div className="content-divider mb-3" />

                    <div className="flex items-center gap-4 mb-3 flex-wrap">
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          {post.tags.map((tag) => (
                            <span
                              key={tag.id}
                              className="text-foreground text-sm"
                            >
                              #{tag.name.toLowerCase().replace(/\s+/g, "-")}
                            </span>
                          ))}
                        </div>
                      )}
                      <time
                        dateTime={post.createdAt}
                        className="text-accent-muted text-sm"
                      >
                        {formatDate(post.createdAt)}
                      </time>
                    </div>

                    {post.excerpt && (
                      <p className="text-foreground mb-4 leading-relaxed">
                        {post.excerpt}
                      </p>
                    )}

                    <Link
                      href={href}
                      className="text-link transition-colors hover:text-accent-muted inline-flex items-center justify-start gap-1 cursor-pointer"
                    >
                      Read more{" "}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </article>

                  {index < paginatedBlogs.length - 1 && (
                    <div className="mt-8 border-t border-border" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <nav
            aria-label="Blog pagination"
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="inline-flex min-h-10 items-center gap-1 rounded-md border border-border px-3 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => handlePageChange(pageNumber)}
                    aria-current={page === pageNumber ? "page" : undefined}
                    className={cn(
                      "min-h-10 min-w-10 rounded-md border text-sm font-medium transition-colors cursor-pointer",
                      page === pageNumber
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-border text-foreground hover:bg-muted"
                    )}
                  >
                    {pageNumber}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className="inline-flex min-h-10 items-center gap-1 rounded-md border border-border px-3 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}
