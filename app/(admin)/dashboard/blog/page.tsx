"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getStatusColor } from "@/lib/utils/blog";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import PageHeader from "@/components/dashboard/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";

const POSTS_PER_PAGE = 8;

type BlogRow = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  status: string;
  publishedAt?: string | null;
  createdAt: string;
  category?: { name: string } | null;
};

export default function BlogListPage() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<BlogRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/blogs?limit=100");
      const data = await response.json();
      setBlogs(data.data || []);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      toast.error("Could not load posts");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;

    try {
      setDeleting(true);
      const response = await fetch(`/api/blogs/${pendingDelete.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete blog");
      }

      toast.success("Post deleted");
      setPendingDelete(null);
      fetchBlogs();
    } catch (error) {
      console.error("Error deleting blog:", error);
      toast.error("Could not delete post");
    } finally {
      setDeleting(false);
    }
  };

  const filteredBlogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return blogs;
    return blogs.filter(
      (blog) =>
        blog.title.toLowerCase().includes(query) ||
        (blog.excerpt && blog.excerpt.toLowerCase().includes(query))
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

  const rangeStart =
    filteredBlogs.length === 0 ? 0 : (page - 1) * POSTS_PER_PAGE + 1;
  const rangeEnd = Math.min(page * POSTS_PER_PAGE, filteredBlogs.length);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-10 w-full max-w-md" />
        <div className="overflow-hidden rounded-lg border border-border bg-card divide-y divide-border">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_auto_auto] md:items-center"
            >
              <div className="space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-40" />
              </div>
              <Skeleton className="h-6 w-20" />
              <div className="flex gap-2 justify-end">
                <Skeleton className="h-9 w-9" />
                <Skeleton className="h-9 w-9" />
                <Skeleton className="h-9 w-9" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Blog"
        description={`${blogs.length} ${blogs.length === 1 ? "post" : "posts"}`}
        action={{ href: "/dashboard/blog/create", label: "New post" }}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search posts"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search posts"
          className="max-w-md"
        />
        <div className="flex items-center justify-between gap-3">
          {filteredBlogs.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              Showing {rangeStart}-{rangeEnd} of {filteredBlogs.length}
            </p>
          ) : null}
          <Button
            className="sm:hidden cursor-pointer"
            onClick={() => router.push("/dashboard/blog/create")}
          >
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            New post
          </Button>
        </div>
      </div>

      {filteredBlogs.length === 0 ? (
        <div className="rounded-lg border border-border bg-card px-4 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            {search
              ? "No posts match that search."
              : "No posts yet. Create your first one."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden grid-cols-[1fr_auto_auto] gap-4 border-b border-border px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground md:grid">
            <span>Title</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-border">
            {paginatedBlogs.map((blog) => {
              const displayDate = blog.publishedAt || blog.createdAt;
              return (
                <li
                  key={blog.id}
                  className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_auto_auto] md:items-center md:gap-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {blog.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {blog.category ? <span>{blog.category.name}</span> : null}
                      <time dateTime={displayDate}>
                        {new Date(displayDate).toLocaleDateString()}
                      </time>
                    </div>
                    {blog.excerpt ? (
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {blog.excerpt}
                      </p>
                    ) : null}
                  </div>

                  <Badge className={getStatusColor(blog.status)}>
                    {blog.status}
                  </Badge>

                  <div className="flex items-center gap-2 md:justify-end">
                    {blog.status === "published" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="min-h-11 min-w-11 cursor-pointer"
                        onClick={() =>
                          router.push(`/blog/${blog.slug}/${blog.id}`)
                        }
                        aria-label={`View ${blog.title}`}
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      className="min-h-11 min-w-11 cursor-pointer"
                      onClick={() =>
                        router.push(`/dashboard/blog/${blog.id}/edit`)
                      }
                      aria-label={`Edit ${blog.title}`}
                    >
                      <Edit className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="min-h-11 min-w-11 cursor-pointer"
                      onClick={() => setPendingDelete(blog)}
                      aria-label={`Delete ${blog.title}`}
                    >
                      <Trash2
                        className="h-4 w-4 text-red-500"
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 ? (
            <nav
              aria-label="Dashboard blog pagination"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3"
            >
              <p className="text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="min-h-9 cursor-pointer"
                >
                  <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setPage(pageNumber)}
                      aria-current={page === pageNumber ? "page" : undefined}
                      className={cn(
                        "min-h-9 min-w-9 rounded-md border text-xs font-medium transition-colors cursor-pointer",
                        page === pageNumber
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-border text-foreground hover:bg-muted"
                      )}
                    >
                      {pageNumber}
                    </button>
                  )
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="min-h-9 cursor-pointer"
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          ) : null}
        </div>
      )}

      {!search && blogs.length === 0 ? (
        <p className="text-center text-sm">
          <Link
            href="/dashboard/blog/create"
            className="text-link hover:underline cursor-pointer"
          >
            Create a post
          </Link>
        </p>
      ) : null}

      <ConfirmDeleteDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this post?"
        description={
          pendingDelete
            ? `"${pendingDelete.title}" will be removed permanently. This cannot be undone.`
            : "This post will be removed permanently."
        }
        loading={deleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
