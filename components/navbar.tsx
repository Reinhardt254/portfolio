"use client";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { AlignCenter, X, User, LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import ThemeToggle from "@/components/theme-toggle";

const Navbar = () => {
  const [toggleDropDown, setToggleDropDown] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [navOffset, setNavOffset] = useState(72);
  const router = useRouter();
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSession = async () => {
      const { data } = await authClient.getSession();
      if (data?.session && data?.user) {
        setSession({ ...data.session, user: data.user });
      } else {
        setSession(null);
      }
    };

    fetchSession();
  }, [pathname]);

  useEffect(() => {
    setToggleDropDown(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const updateOffset = () => {
      const sticky = barRef.current?.closest(
        ".site-chrome-nav"
      ) as HTMLElement | null;
      if (sticky) {
        setNavOffset(sticky.getBoundingClientRect().height);
      }
    };

    updateOffset();
    window.addEventListener("resize", updateOffset);
    return () => window.removeEventListener("resize", updateOffset);
  }, []);

  useEffect(() => {
    if (!toggleDropDown) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setToggleDropDown(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [toggleDropDown]);

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      setSession(null);
      setUserMenuOpen(false);
      setToggleDropDown(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const adminEmail = "reinhardtlagat@gmail.com";

  const allRoutes = [
    {
      href: "/",
      label: "Home",
      active: pathname === "/",
    },
    {
      href: "/about",
      label: "About",
      active: pathname === "/about",
    },
    {
      href: "/experience",
      label: "Experience",
      active: pathname === "/experience",
    },
    {
      href: "/projects",
      label: "Projects",
      active: pathname === "/projects",
    },
    {
      href: "/blog",
      label: "Blog",
      active: pathname === "/blog" || pathname.startsWith("/blog/"),
    },
    {
      href: "/contact",
      label: "Contact",
      active: pathname === "/contact",
    },
    {
      href: "/dashboard",
      label: "Dashboard",
      active: pathname === "/dashboard" || pathname.startsWith("/dashboard/"),
      adminOnly: true,
    },
  ];

  const routes = allRoutes.filter((route) => {
    if (route.adminOnly) {
      return session?.user?.email === adminEmail;
    }
    return true;
  });

  return (
    <div
      ref={barRef}
      className="flex flex-row pt-5 pb-2 px-0 bg-background justify-center items-center relative max-md:justify-between navbar-container w-full"
    >
      <div className="pl-0 flex space-x-0 font-bold flex-row items-center justify-center logo">
        <Link href="/" onClick={() => setToggleDropDown(false)}>
          <Image
            src="/logo/logo.png"
            alt="profile"
            width={40}
            height={40}
            className="rounded-full shadow-2xl shadow-blue-300"
          />
        </Link>
      </div>

      <div className="max-md:hidden">
        <div className="flex space-x-3">
          {routes.map((route) => (
            <div key={route.label}>
              <Link
                href={route.href}
                className={cn(
                  "transition-colors",
                  route.active
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-foreground hover:text-blue-600 dark:text-foreground dark:hover:text-blue-400"
                )}
              >
                <p>{route.label}</p>
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="flex mr-0 space-x-4 font-bold text-lg flex-row justify-center items-center h-full socials-profile">
        <ThemeToggle />
        <div className="pl-2 max-md:hidden relative md:mr-5 user-menu">
          {session?.user ? (
            <div className="relative cursor-pointer">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center justify-center w-5 h-5 md:w-8 md:h-8 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer hover:scale-105"
                aria-label="Open user menu"
              >
                <User size={16} color="white" />
              </button>
              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg py-2 z-50 border border-border">
                    <div className="px-4 py-2 border-b border-border">
                      <p className="text-sm text-foreground">
                        {session?.user?.name || "User"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {session?.user?.email || "No email"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted flex items-center space-x-2 transition-colors cursor-pointer"
                    >
                      <LogOut size={16} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              href="/sign-in"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-2xl text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>
        <div className="md:hidden menu-icon">
          <button
            type="button"
            onClick={() => setToggleDropDown((open) => !open)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md transition-colors hover:bg-muted cursor-pointer"
            aria-label={toggleDropDown ? "Close menu" : "Open menu"}
            aria-expanded={toggleDropDown}
            aria-controls="mobile-nav-panel"
          >
            {toggleDropDown ? (
              <X size={24} className="text-foreground" aria-hidden="true" />
            ) : (
              <AlignCenter
                size={24}
                className="text-foreground"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "md:hidden fixed inset-x-0 bottom-0 z-[60]",
          toggleDropDown ? "pointer-events-auto" : "pointer-events-none"
        )}
        style={{ top: navOffset }}
      >
        <button
          type="button"
          aria-label="Close menu"
          className={cn(
            "absolute inset-0 bg-black/50 transition-opacity duration-200 cursor-pointer",
            toggleDropDown ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setToggleDropDown(false)}
        />

        <nav
          id="mobile-nav-panel"
          aria-label="Mobile"
          className={cn(
            "relative z-10 w-full origin-top border-b border-border bg-background shadow-lg transition-all duration-300 ease-out",
            toggleDropDown
              ? "translate-y-0 opacity-100"
              : "-translate-y-3 opacity-0"
          )}
        >
          <div className="mx-auto flex w-full max-w-[1000px] flex-col px-4 py-3">
            <ul className="flex flex-col">
              {routes.map((route) => (
                <li key={route.label}>
                  <Link
                    href={route.href}
                    onClick={() => setToggleDropDown(false)}
                    className={cn(
                      "flex min-h-12 items-center border-b border-border/70 px-1 text-base font-medium transition-colors cursor-pointer",
                      route.active
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-foreground hover:text-blue-600 dark:hover:text-blue-400"
                    )}
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-4 pb-1">
              {session?.user ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600">
                      <User size={16} color="white" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {session?.user?.name || "User"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {session?.user?.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-sm text-foreground transition-colors hover:bg-muted cursor-pointer"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  href="/sign-in"
                  onClick={() => setToggleDropDown(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Navbar;
