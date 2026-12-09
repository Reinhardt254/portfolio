import Link from "next/link";
import prismadb from "@/lib/prismadb";
import PageHeader from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { getStatusColor } from "@/lib/utils/blog";
import {
  MessageCircle,
  BookOpen,
  FileCheck2,
  Users,
  MessagesSquare,
  ArrowRight,
} from "lucide-react";

async function getDashboardData() {
  const [
    messageCount,
    blogCount,
    publishedBlogCount,
    userCount,
    pendingCommentCount,
    recentMessages,
    recentBlogs,
  ] = await Promise.all([
    prismadb.message.count(),
    prismadb.blog.count(),
    prismadb.blog.count({ where: { status: "published" } }),
    prismadb.user.count(),
    prismadb.blogComment.count({ where: { status: "pending" } }),
    prismadb.message.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prismadb.blog.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { category: true },
    }),
  ]);

  return {
    messageCount,
    blogCount,
    publishedBlogCount,
    userCount,
    pendingCommentCount,
    recentMessages,
    recentBlogs,
  };
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function DashboardPage() {
  const stats = await getDashboardData();

  const metrics = [
    {
      label: "Messages",
      value: stats.messageCount,
      href: "/dashboard/messages",
      icon: MessageCircle,
    },
    {
      label: "Blog posts",
      value: stats.blogCount,
      href: "/dashboard/blog",
      icon: BookOpen,
    },
    {
      label: "Published",
      value: stats.publishedBlogCount,
      href: "/dashboard/blog",
      icon: FileCheck2,
    },
    {
      label: "Users",
      value: stats.userCount,
      href: "/dashboard/users",
      icon: Users,
    },
    {
      label: "Pending comments",
      value: stats.pendingCommentCount,
      href: "/dashboard/comments",
      icon: MessagesSquare,
    },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        description="Messages, posts, comments, and accounts."
        action={{ href: "/dashboard/blog/create", label: "New post" }}
      />

      <section
        aria-label="Metrics"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Link
              key={metric.label}
              href={metric.href}
              className="rounded-lg border border-border bg-card p-4 transition-colors duration-150 hover:bg-muted cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">{metric.label}</p>
                <Icon
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
                {metric.value}
              </p>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">
              Recent messages
            </h2>
            <Link
              href="/dashboard/messages"
              className="inline-flex items-center gap-1 text-sm text-link hover:underline cursor-pointer"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {stats.recentMessages.length === 0 ? (
            <p className="px-4 py-8 text-sm text-muted-foreground">
              No messages yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.recentMessages.map((message) => (
                <li key={message.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {message.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {message.email}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {message.message}
                      </p>
                    </div>
                    <time
                      dateTime={message.createdAt.toISOString()}
                      className="shrink-0 text-xs text-muted-foreground"
                    >
                      {formatDate(message.createdAt)}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">
              Recent posts
            </h2>
            <Link
              href="/dashboard/blog"
              className="inline-flex items-center gap-1 text-sm text-link hover:underline cursor-pointer"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {stats.recentBlogs.length === 0 ? (
            <p className="px-4 py-8 text-sm text-muted-foreground">
              No posts yet.{" "}
              <Link
                href="/dashboard/blog/create"
                className="text-link hover:underline cursor-pointer"
              >
                Create one
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.recentBlogs.map((blog) => (
                <li key={blog.id}>
                  <Link
                    href={`/dashboard/blog/${blog.id}/edit`}
                    className="flex items-start justify-between gap-3 px-4 py-3 transition-colors duration-150 hover:bg-muted cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {blog.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <Badge className={getStatusColor(blog.status)}>
                          {blog.status}
                        </Badge>
                        {blog.category ? (
                          <span className="text-xs text-muted-foreground">
                            {blog.category.name}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <time
                      dateTime={blog.updatedAt.toISOString()}
                      className="shrink-0 text-xs text-muted-foreground"
                    >
                      {formatDate(blog.updatedAt)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
