"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  HomeIcon,
  MessageCircleIcon,
  BookOpenIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
  ExternalLinkIcon,
  UsersIcon,
  MessagesSquareIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/theme-toggle";

const navItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: HomeIcon,
    match: (pathname: string) => pathname === "/dashboard",
  },
  {
    label: "Messages",
    href: "/dashboard/messages",
    icon: MessageCircleIcon,
    match: (pathname: string) => pathname.startsWith("/dashboard/messages"),
  },
  {
    label: "Blog",
    href: "/dashboard/blog",
    icon: BookOpenIcon,
    match: (pathname: string) => pathname.startsWith("/dashboard/blog"),
  },
  {
    label: "Comments",
    href: "/dashboard/comments",
    icon: MessagesSquareIcon,
    match: (pathname: string) => pathname.startsWith("/dashboard/comments"),
  },
  {
    label: "Users",
    href: "/dashboard/users",
    icon: UsersIcon,
    match: (pathname: string) => pathname.startsWith("/dashboard/users"),
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const nav = (
    <>
      <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
        <Image
          src="/logo/logo.png"
          width={32}
          height={32}
          alt=""
          className="rounded-full"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">Admin</p>
          <p className="text-xs text-muted-foreground truncate">Portfolio CMS</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1" aria-label="Dashboard">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 w-full min-h-11 px-3 rounded-md text-sm font-medium transition-colors duration-150 cursor-pointer",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border space-y-1">
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-xs text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
        <Link
          href="/"
          className="flex items-center gap-3 w-full min-h-11 px-3 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors duration-150 cursor-pointer"
        >
          <ExternalLinkIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>View site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full min-h-11 px-3 rounded-md text-sm font-medium text-red-500 hover:bg-muted transition-colors duration-150 cursor-pointer"
        >
          <LogOutIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-3 h-14 px-4 border-b border-border bg-card">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-md hover:bg-muted transition-colors duration-150 cursor-pointer"
          aria-label="Open navigation"
        >
          <MenuIcon className="w-5 h-5" aria-hidden="true" />
        </button>
        <p className="text-sm font-semibold text-foreground">Admin</p>
        <div className="w-11" aria-hidden="true" />
      </header>

      {open && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "sidebar-container fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-border bg-card text-foreground transition-transform duration-200",
          "lg:translate-x-0 lg:static lg:z-auto",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        aria-label="Admin sidebar"
      >
        <div className="lg:hidden flex items-center justify-end px-3 pt-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-md hover:bg-muted transition-colors duration-150 cursor-pointer"
            aria-label="Close navigation"
          >
            <XIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        {nav}
      </aside>
    </>
  );
}
