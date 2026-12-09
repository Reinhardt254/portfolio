"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import PageHeader from "@/components/dashboard/PageHeader";
import { getCommentStatusColor, type CommentStatus } from "@/lib/comments";
import { cn } from "@/lib/utils";
import { Check, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

type CommentRow = {
  id: string;
  content: string;
  status: CommentStatus;
  createdAt: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
  blog: {
    id: string;
    title: string;
    slug: string;
    status: string;
  };
};

const FILTERS: Array<{ label: string; value: "all" | CommentStatus }> = [
  { label: "Pending", value: "pending" },
  { label: "Published", value: "published" },
  { label: "Rejected", value: "rejected" },
  { label: "All", value: "all" },
];

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CommentsModerationPage() {
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | CommentStatus>("pending");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CommentRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const query = filter === "all" ? "" : `?status=${filter}`;
      const response = await fetch(`/api/comments${query}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not load comments");
      }
      setComments(data.data || []);
    } catch (error) {
      console.error(error);
      toast.error("Could not load comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [filter]);

  const pendingCount = useMemo(
    () => comments.filter((comment) => comment.status === "pending").length,
    [comments]
  );

  const handleStatusChange = async (
    commentId: string,
    status: CommentStatus
  ) => {
    try {
      setUpdatingId(commentId);
      const response = await fetch(`/api/comments/${commentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not update comment");
      }

      if (filter !== "all" && data.data.status !== filter) {
        setComments((prev) => prev.filter((comment) => comment.id !== commentId));
      } else {
        setComments((prev) =>
          prev.map((comment) =>
            comment.id === commentId
              ? { ...comment, status: data.data.status }
              : comment
          )
        );
      }

      toast.success(
        status === "published"
          ? "Comment published"
          : status === "rejected"
            ? "Comment rejected"
            : "Comment moved to pending"
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Could not update comment"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      setDeleting(true);
      const response = await fetch(`/api/comments/${pendingDelete.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not delete comment");
      }
      setComments((prev) =>
        prev.filter((comment) => comment.id !== pendingDelete.id)
      );
      setPendingDelete(null);
      toast.success("Comment deleted");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Could not delete comment"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Comments"
        description={
          filter === "pending"
            ? `${comments.length} awaiting review`
            : `${comments.length} ${
                comments.length === 1 ? "comment" : "comments"
              }`
        }
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={cn(
              "min-h-9 rounded-md border px-3 text-sm font-medium transition-colors cursor-pointer",
              filter === item.value
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-border text-foreground hover:bg-muted"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border border-border bg-card p-4 space-y-3"
            >
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-lg border border-border bg-card px-4 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            {filter === "pending"
              ? "No comments waiting for review."
              : "No comments in this view."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => {
            const busy = updatingId === comment.id;
            return (
              <li
                key={comment.id}
                className="rounded-lg border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {comment.author.name}
                      </p>
                      <Badge className={getCommentStatusColor(comment.status)}>
                        {comment.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {comment.author.email} · {formatDate(comment.createdAt)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      On{" "}
                      <Link
                        href={`/blog/${comment.blog.slug}/${comment.blog.id}`}
                        className="text-link hover:underline"
                      >
                        {comment.blog.title}
                      </Link>
                    </p>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {comment.content}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {comment.status !== "published" ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        handleStatusChange(comment.id, "published")
                      }
                      className="cursor-pointer"
                    >
                      <Check className="mr-1 h-4 w-4" aria-hidden="true" />
                      Publish
                    </Button>
                  ) : null}
                  {comment.status !== "rejected" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => handleStatusChange(comment.id, "rejected")}
                      className="cursor-pointer"
                    >
                      <X className="mr-1 h-4 w-4" aria-hidden="true" />
                      Reject
                    </Button>
                  ) : null}
                  {comment.status !== "pending" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => handleStatusChange(comment.id, "pending")}
                      className="cursor-pointer"
                    >
                      Move to pending
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => setPendingDelete(comment)}
                    className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="mr-1 h-4 w-4" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!loading && filter === "all" && pendingCount > 0 ? (
        <p className="text-xs text-muted-foreground">
          {pendingCount} pending {pendingCount === 1 ? "comment" : "comments"} in
          this list.
        </p>
      ) : null}

      <ConfirmDeleteDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this comment?"
        description="This comment will be removed permanently."
        loading={deleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
