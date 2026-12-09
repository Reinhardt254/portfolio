import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prismadb from "@/lib/prismadb";
import { getCurrentUser } from "@/lib/auth-helpers";
import { isAdminRole } from "@/lib/roles";

export const runtime = "nodejs";

const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(2, "Comment is too short")
    .max(2000, "Comment is too long"),
});

function serializeComment(comment: {
  id: string;
  content: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    role: string;
  };
}) {
  return {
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
  };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const currentUser = await getCurrentUser();

    const blog = await prismadb.blog.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!blog || blog.status !== "published") {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const comments = await prismadb.blogComment.findMany({
      where: {
        blogId: id,
        OR: [
          { status: "published" },
          ...(currentUser
            ? [{ authorId: currentUser.id, status: { in: ["pending", "rejected"] } }]
            : []),
        ],
      },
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
      },
    });

    return NextResponse.json({
      data: comments.map(serializeComment),
    });
  } catch (error) {
    console.error("Comments fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Sign in to leave a comment" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const blog = await prismadb.blog.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!blog || blog.status !== "published") {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = commentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment" },
        { status: 400 }
      );
    }

    const status = isAdminRole(currentUser.role) ? "published" : "pending";

    const comment = await prismadb.blogComment.create({
      data: {
        content: parsed.data.content,
        blogId: id,
        authorId: currentUser.id,
        status,
      },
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
      },
    });

    return NextResponse.json(
      {
        data: serializeComment(comment),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Comment create error:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: blogId } = await params;
    const commentId = req.nextUrl.searchParams.get("commentId");

    if (!commentId) {
      return NextResponse.json(
        { error: "Missing commentId" },
        { status: 400 }
      );
    }

    const comment = await prismadb.blogComment.findFirst({
      where: { id: commentId, blogId },
      select: { id: true, authorId: true },
    });

    if (!comment) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    const canDelete =
      comment.authorId === currentUser.id || isAdminRole(currentUser.role);

    if (!canDelete) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prismadb.blogComment.delete({ where: { id: comment.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Comment delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete comment" },
      { status: 500 }
    );
  }
}
