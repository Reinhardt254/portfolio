import { notFound } from "next/navigation";
import prismadb from "@/lib/prismadb";
import Image from "next/image";
import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";
import { CopyCodeButton } from "@/components/blog/CopyCodeButton";
import BlogComments from "@/components/blog/BlogComments";
import { highlightHtmlCodeBlocks } from "@/lib/highlight-code";
import { Toaster } from "react-hot-toast";

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface PageProps {
  params: Promise<{ id: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const blog = await prismadb.blog.findUnique({
    where: { id },
    include: {
      category: true,
      author: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  if (!blog || blog.status !== "published") {
    return {
      title: "Blog Post Not Found",
    };
  }

  const description =
    blog.excerpt || blog.content.replace(/<[^>]*>/g, "").slice(0, 160);
  const imageUrl = blog.featuredImage || "";

  return {
    title: blog.title,
    description: description,
    openGraph: {
      title: blog.title,
      description: description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { id } = await params;

  // Fetch blog post data
  const blog = await prismadb.blog.findUnique({
    where: { id },
    include: {
      category: true,
      author: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
      tags: {
        include: {
          tag: true,
        },
      },
    },
  });

  if (!blog || blog.status !== "published") {
    notFound();
  }

  const highlightedContent = await highlightHtmlCodeBlocks(blog.content);

  const post = {
    ...blog,
    content: highlightedContent,
    publishedAt: blog.publishedAt?.toISOString() || null,
    createdAt: blog.createdAt.toISOString(),
    updatedAt: blog.updatedAt.toISOString(),
    tags: blog.tags.map((bt) => ({
      id: bt.tag.id,
      name: bt.tag.name,
    })),
  };

  return (
    <div className="bg-background min-h-screen w-full box-border">
      <div className="max-sm:w-[92%] w-[800px] mx-auto px-4 py-12 max-sm:px-0 max-sm:py-7 box-border">
        {/* Back Button */}
        <Link href="/blog">
          <button className="mb-5 text-foreground hover:text-link transition-colors inline-flex items-center gap-2 max-sm:mb-4 cursor-pointer">
            <ArrowLeft className="w-4 h-4" />
            Back to Blog List
          </button>
        </Link>

        {/* Blog Post */}
        <article>
          {/* Header */}
          <header className="mb-4 max-sm:mb-4">
            <h1 className=" text-4xl font-bold text-accent pb-4">
              {post.title}
            </h1>

            <div className="content-divider mb-4" />

            <div className="flex flex-wrap items-center gap-4 text-sm text-foreground mt-4">
              {/* Author */}
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 bg-card rounded-full border border-border">
                  <span className="text-link">
                    {post.author.name?.charAt(0) || post.author.email.charAt(0)}
                  </span>
                </div>
                <span>{post.author.name || post.author.email}</span>
              </div>

              {/* Date */}
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-accent-muted" />
                <time
                  dateTime={post.publishedAt || post.createdAt}
                  className="text-accent-muted"
                >
                  {formatDate(post.publishedAt || post.createdAt)}
                </time>
              </div>

              {/* Category */}
              {post.category && (
                <span className="text-foreground">
                  #{post.category.name.toLowerCase().replace(/\s+/g, "-")}
                </span>
              )}
            </div>
          </header>

          {/* Featured Image */}
          {post.featuredImage && (
            <div className="mb-8">
              <Image
                src={post.featuredImage}
                width={1000}
                height={1000}
                alt={post.title}
                className="object-cover w-full rounded-lg max-h-96"
              />
            </div>
          )}

          {/* Content */}
          <div className="mb-8 text-content">
            <CopyCodeButton />
            <div
              className="prose prose-md dark:prose-invert max-w-none prose-headings:text-foreground prose-p:text-foreground prose-ul:text-foreground prose-ol:text-foreground prose-li:text-foreground prose-a:text-link prose-strong:text-foreground prose-code:text-link prose-pre:bg-muted prose-pre:border prose-pre:border-border post-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-border">
              {post.tags.map((tag) => (
                <span key={tag.id} className="text-foreground text-sm">
                  #{tag.name.toLowerCase().replace(/\s+/g, "-")}
                </span>
              ))}
            </div>
          )}

          <BlogComments blogId={post.id} />
        </article>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
