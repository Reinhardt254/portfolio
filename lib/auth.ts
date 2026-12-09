import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { customSession } from "better-auth/plugins";
import prismadb from "./prismadb";
import { BOOTSTRAP_ADMIN_EMAIL, normalizeRole } from "./roles";

export const auth = betterAuth({
  database: prismaAdapter(prismadb, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
        returned: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role =
            user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
              ? "admin"
              : "user";
          return {
            data: {
              ...user,
              role,
            },
          };
        },
      },
    },
  },
  plugins: [
    customSession(async ({ user, session }) => {
      const dbUser = await prismadb.user.findUnique({
        where: { id: user.id },
        select: { role: true, email: true },
      });

      let role = normalizeRole(
        dbUser?.role ?? (user as { role?: string }).role
      );

      const email = (dbUser?.email || user.email || "").toLowerCase();
      if (email === BOOTSTRAP_ADMIN_EMAIL.toLowerCase() && role !== "admin") {
        await prismadb.user.update({
          where: { id: user.id },
          data: { role: "admin" },
        });
        role = "admin";
      }

      return {
        user: {
          ...user,
          role,
        },
        session,
      };
    }),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
});

export type Session = typeof auth.$Infer.Session;
