"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { getCommentStatusColor, type CommentStatus } from "@/lib/comments";
import { isAdminRole } from "@/lib/roles";
import toast from "react-hot-toast";

type CommentItem = {
  id: string;
  content: string;
  status: CommentStatus;
  createdAt: string;
  author: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role?: string;
  };
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlogComments({ blogId }: { blogId: string }) {
  const { data: session, isPending } = authClient.useSession();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CommentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const currentUserId = session?.user?.id;
  const currentUserRole = (session?.user as { role?: string } | undefined)?.role;
  const publishedComments = comments.filter(
    (comment) => comment.status === "published"
  );
  const ownPendingComments = comments.filter(
    (comment) =>
      comment.author.id === currentUserId && comment.status !== "published"
  );

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/blogs/${blogId}/comments`);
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
  }, [blogId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim()) return;

    try {
      setSubmitting(true);
      const response = await fetch(`/api/blogs/${blogId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not post comment");
      }
      setComments((prev) => [data.data, ...prev]);
      setContent("");
      toast.success(
        data.data.status === "published"
          ? "Comment published"
          : "Comment submitted for review"
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Could not post comment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      setDeleting(true);
      const response = await fetch(
        `/api/blogs/${blogId}/comments?commentId=${pendingDelete.id}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not delete comment");
      }
      setComments((prev) => prev.filter((item) => item.id !== pendingDelete.id));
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
    <section className="mt-10 border-t border-border pt-8" aria-label="Comments">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Comments</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading
              ? "Loading comments…"
              : `${publishedComments.length} ${
                  publishedComments.length === 1 ? "comment" : "comments"
                }`}
          </p>
        </div>
      </div>

      {isPending ? (
        <div className="mb-6 space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-32" />
        </div>
      ) : session?.user ? (
        <form onSubmit={handleSubmit} className="mb-8 space-y-3">
          <label htmlFor="comment" className="sr-only">
            Write a comment
          </label>
          <Textarea
            id="comment"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Share your thoughts…"
            className="min-h-28"
            maxLength={2000}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {isAdminRole(currentUserRole)
                ? "Admins publish immediately."
                : "Comments are reviewed before they appear."}
            </p>
            <Button type="submit" disabled={submitting || !content.trim()}>
              {submitting ? "Submitting…" : "Post comment"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-lg border border-border bg-card px-4 py-4 text-sm text-muted-foreground">
          <Link href="/sign-in" className="text-link hover:underline">
            Sign in
          </Link>{" "}
          to leave a comment.
        </div>
      )}

      {!loading && ownPendingComments.length > 0 ? (
        <div className="mb-6 space-y-3">
          <p className="text-sm font-medium text-foreground">Your submissions</p>
          <ul className="space-y-3">
            {ownPendingComments.map((comment) => (
              <li
                key={comment.id}
                className="rounded-lg border border-dashed border-border bg-card/60 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge className={getCommentStatusColor(comment.status)}>
                      {comment.status === "pending"
                        ? "Awaiting review"
                        : "Rejected"}
                    </Badge>
                    <time
                      dateTime={comment.createdAt}
                      className="mt-2 block text-xs text-muted-foreground"
                    >
                      {formatDate(comment.createdAt)}
                    </time>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPendingDelete(comment)}
                    className="cursor-pointer"
                  >
                    Delete
                  </Button>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {comment.content}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border border-border bg-card p-4 space-y-3"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      ) : publishedComments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No published comments yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {publishedComments.map((comment) => {
            const canDelete =
              currentUserId === comment.author.id ||
              isAdminRole(currentUserRole);

            return (
              <li
                key={comment.id}
                className="rounded-lg border border-border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {comment.author.name}
                    </p>
                    <time
                      dateTime={comment.createdAt}
                      className="text-xs text-muted-foreground"
                    >
                      {formatDate(comment.createdAt)}
                    </time>
                  </div>
                  {canDelete ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPendingDelete(comment)}
                      className="cursor-pointer"
                    >
                      Delete
                    </Button>
                  ) : null}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {comment.content}
                </p>
              </li>
            );
          })}
        </ul>
      )}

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
    </section>
  );
}
