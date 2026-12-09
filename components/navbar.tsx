"use client";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { AlignCenter, BarChart3, X, User, LogOut, MenuIcon, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import ThemeToggle from "@/components/theme-toggle";

const Navbar = () => {
  const [toggleDropDown, setToggleDropDown] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [session, setSession] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const fetchSession = async () => {
      const { data } = await authClient.getSession();
      // Better Auth returns { session: {...}, user: {...} } as separate properties
      if (data?.session && data?.user) {
        setSession({ ...data.session, user: data.user });
      } else {
        setSession(null);
      }
    };

    fetchSession();
  }, [pathname]);

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      setSession(null);
      setUserMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const adminEmail = "reinhardtlagat@gmail.com"; // Admin email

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
      adminOnly: true, // Mark dashboard as admin-only
    },
  ];

  // Filter routes based on admin status
  const routes = allRoutes.filter((route) => {
    if (route.adminOnly) {
      return session?.user?.email === adminEmail;
    }
    return true;
  });

  return (
    <div className="flex flex-row pt-5 pb-2  px-0 bg-background justify-center  items-center relative max-md:justify-between navbar-container w-full">
      <div className="pl-0 flex space-x-0 font-bold flex-row  items-center justify-center logo">
        <Link href="/">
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


      <div className="flex  mr-0 space-x-4 font-bold text-lg flex-row justify-center items-center h-full  socials-profile">
        <ThemeToggle />
        <div className="pl-2 max-md:hidden relative md:mr-5 user-menu">
          {session?.user ? (
            <div className="relative cursor-pointer">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center justify-center w-5 h-5 md:w-8 md:h-8 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer hover:scale-105"
              >
                <User size={16} color="white" />
              </button>
              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg py-2 z-50">
                    <div className="px-4 py-2 border-b border-border">
                      <p className="text-sm text-foreground">
                        {session?.user?.name || "User"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {session?.user?.email || "No email"}
                      </p>
                    </div>
                    <button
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
          <div onClick={() => setToggleDropDown(true)}>
            <AlignCenter size={24} className="text-foreground" />
          </div>
        </div>
      </div>
      {/* =======================Small devices=========================== */}
      {toggleDropDown && (
        <div
          className="z-50 h-screen w-screen absolute inset-0"
          onClick={() => {
            setUserMenuOpen(false);
            setToggleDropDown(false);
          }}
        >
          <div className="h-full w-full flex">
            <div
              className="w-1/3 bg-black opacity-70"
              onClick={() => setToggleDropDown(false)}
            ></div>
            <div className="bg-background w-2/3  relative">
              <div onClick={() => setToggleDropDown(false)} className="">
                <X
                  size={24}
                  className="top-4 right-10 absolute text-foreground"
                />
              </div>
              <div className=" absolute bottom-10 pl-2 left-1/2 -translate-x-1/2">
                {session?.user ? (
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600">
                      <User size={16} color="white" />
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="text-foreground text-sm flex items-center space-x-1"
                    >
                      <LogOut size={14} />
                      <span>Sign out</span>
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/sign-in"
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white text-sm"
                  >
                    Sign In
                  </Link>
                )}
              </div>
              <div className="flex flex-col items-center justify-center h-4/5 space-y-5">
                {routes.map((route) => (
                  <div key={route.label}>
                    <Link
                      href={route.href}
                      onClick={() => setToggleDropDown(false)}
                      className={cn(
                        "transition-colors",
                        route.active
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-foreground hover:text-blue-600 dark:text-foreground dark:hover:text-blue-400"
                      )}
                    >
                      <p className="text-xl">{route.label}</p>
                    </Link>
                  </div>
                ))}
              </div>
              <div></div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================Large devices=============================== */}
    </div>
  );
};

export default Navbar;
