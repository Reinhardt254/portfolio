import prismadb from "@/lib/prismadb";
import BlogList from "./BlogList";

export default async function BlogPage() {
  const blogs = await prismadb.blog.findMany({
    where: {
      status: "published",
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    include: {
      tags: {
        include: {
          tag: true,
        },
      },
    },
  });

  const formattedBlogs = blogs.map((blog) => ({
    id: blog.id,
    title: blog.title,
    excerpt: blog.excerpt,
    slug: blog.slug,
    createdAt: (blog.publishedAt ?? blog.createdAt).toISOString(),
    tags: blog.tags.map((bt) => ({
      id: bt.tag.id,
      name: bt.tag.name,
    })),
  }));

  return <BlogList blogs={formattedBlogs} />;
}
