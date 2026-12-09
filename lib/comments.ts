export const COMMENT_STATUSES = ["pending", "published", "rejected"] as const;

export type CommentStatus = (typeof COMMENT_STATUSES)[number];

export function isCommentStatus(value?: string | null): value is CommentStatus {
  return COMMENT_STATUSES.includes(value as CommentStatus);
}

export function getCommentStatusColor(status: string) {
  switch (status) {
    case "published":
      return "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300";
    case "rejected":
      return "bg-red-600/15 text-red-700 dark:text-red-300";
    case "pending":
    default:
      return "bg-amber-600/15 text-amber-800 dark:text-amber-300";
  }
}
