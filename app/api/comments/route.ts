import { NextRequest, NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { getCurrentUser } from "@/lib/auth-helpers";
import { isAdminRole } from "@/lib/roles";
import { isCommentStatus } from "@/lib/comments";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdminRole(currentUser.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const statusParam = req.nextUrl.searchParams.get("status");
    const statusFilter =
      statusParam && isCommentStatus(statusParam) ? statusParam : undefined;

    const comments = await prismadb.blogComment.findMany({
      where: statusFilter ? { status: statusFilter } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
        blog: {
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: comments.map((comment) => ({
        id: comment.id,
        content: comment.content,
        status: comment.status,
        createdAt: comment.createdAt.toISOString(),
        updatedAt: comment.updatedAt.toISOString(),
        author: {
          id: comment.author.id,
          name: comment.author.name || comment.author.email,
          email: comment.author.email,
          image: comment.author.image,
          role: comment.author.role,
        },
        blog: {
          id: comment.blog.id,
          title: comment.blog.title,
          slug: comment.blog.slug,
          status: comment.blog.status,
        },
      })),
    });
  } catch (error) {
    console.error("Admin comments fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}
