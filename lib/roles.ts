export const ROLES = ["user", "admin"] as const;

export type UserRole = (typeof ROLES)[number];

export const BOOTSTRAP_ADMIN_EMAIL = "reinhardtlagat@gmail.com";

export function isAdminRole(role?: string | null): boolean {
  return role === "admin";
}

export function normalizeRole(role?: string | null): UserRole {
  return role === "admin" ? "admin" : "user";
}
