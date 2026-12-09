import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prismadb from "@/lib/prismadb";
import { getCurrentUser } from "@/lib/auth-helpers";
import { isAdminRole, ROLES } from "@/lib/roles";

export const runtime = "nodejs";

const updateRoleSchema = z.object({
  role: z.enum(ROLES),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdminRole(currentUser.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = updateRoleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const target = await prismadb.user.findUnique({
      where: { id },
      select: { id: true, role: true, email: true },
    });

    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (
      target.id === currentUser.id &&
      parsed.data.role !== "admin"
    ) {
      return NextResponse.json(
        { error: "You cannot remove your own admin role" },
        { status: 400 }
      );
    }

    if (target.role === "admin" && parsed.data.role !== "admin") {
      const adminCount = await prismadb.user.count({
        where: { role: "admin" },
      });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "Keep at least one admin account" },
          { status: 400 }
        );
      }
    }

    const updated = await prismadb.user.update({
      where: { id },
      data: { role: parsed.data.role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      data: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("User update error:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || !isAdminRole(currentUser.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (id === currentUser.id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    const target = await prismadb.user.findUnique({
      where: { id },
      select: { id: true, role: true, email: true },
    });

    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (target.role === "admin") {
      const adminCount = await prismadb.user.count({
        where: { role: "admin" },
      });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "Keep at least one admin account" },
          { status: 400 }
        );
      }
    }

    await prismadb.user.delete({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("User delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    );
  }
}
