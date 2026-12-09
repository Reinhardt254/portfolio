import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prismadb from "@/lib/prismadb";
import {
  BOOTSTRAP_ADMIN_EMAIL,
  isAdminRole,
  normalizeRole,
  type UserRole,
} from "@/lib/roles";

export type AuthUser = {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  role: UserRole;
};

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

async function resolveRole(userId: string, email: string, sessionRole?: string | null) {
  const dbUser = await prismadb.user.findUnique({
    where: { id: userId },
    select: { role: true, email: true },
  });

  let role = normalizeRole(dbUser?.role ?? sessionRole);

  const isBootstrapAdmin =
    email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase() ||
    dbUser?.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

  if (isBootstrapAdmin && role !== "admin") {
    await prismadb.user.update({
      where: { id: userId },
      data: { role: "admin" },
    });
    role = "admin";
  }

  return role;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getCurrentSession();
  if (!session?.user) return null;

  const role = await resolveRole(
    session.user.id,
    session.user.email,
    (session.user as { role?: string }).role
  );

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role,
  };
}

export async function requireAdminUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export function getSessionRole(
  session: Awaited<ReturnType<typeof getCurrentSession>>
) {
  if (!session?.user) return null;
  return normalizeRole((session.user as { role?: string }).role);
}
