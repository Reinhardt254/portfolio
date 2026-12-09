import { NextRequest, NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { getCurrentUser } from "@/lib/auth-helpers";
import { isAdminRole } from "@/lib/roles";

export const runtime = "nodejs";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdminRole(currentUser.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await prismadb.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
        emailVerified: true,
        _count: {
          select: {
            blogs: true,
            comments: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt.toISOString(),
        blogCount: user._count.blogs,
        commentCount: user._count.comments,
      })),
    });
  } catch (error) {
    console.error("Users fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
