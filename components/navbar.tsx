"use client";

import { useEffect } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import { useSidebar } from "./ui/sidebar";
import { ProfileMenu } from "./profilemenu";
import { authClient } from "@/lib/auth-client";

const navItems = [
  { title: "Home", href: "/" },
  { title: "Studio", href: "/chat" },
  { title: "Registry", href: "/discover" },
  { title: "Workspace", href: "/my-prompts" },
  { title: "About", href: "/about" },
];

export function NavBar() {
  const pathname = usePathname();
  const { data: session, isPending, refetch } = authClient.useSession();
  const { toggleSidebar, isMobile } = useSidebar();

  // Refetch session on mount so client always gets session with cookies (SSR may have no session)
  useEffect(() => {
    refetch();
  }, [refetch]);

  return (
    <>
      {/* ===== Desktop / Top Nav ===== */}
      <nav className="hidden sm:flex fixed top-0 left-0 right-0 h-14 border-b-2 border-border bg-background z-50">
        <div className="mx-auto w-full px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <div
              className={cn(
                "font-sans font-black text-2xl tracking-tighter uppercase text-foreground hover:text-accent transition-colors flex items-center gap-2",
                pathname.includes("/docs") && "hidden",
              )}
            >
              <div className="w-6 h-6 bg-accent border-2 border-foreground flex items-center justify-center">
                <span className="text-black text-xs font-black leading-none">
                  S
                </span>
              </div>
              SYMDOC
            </div>
          </Link>

          {/* Center nav */}
          <div className="flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = pathname === item.href;

              if (item.href === "/my-prompts" && !session?.user) {
                return null;
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative font-mono font-bold text-sm tracking-widest uppercase transition-colors duration-200 px-2 py-1",
                    isActive
                      ? "bg-accent text-black"
                      : "text-foreground hover:bg-foreground hover:text-background",
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isPending ? (
              <>
                <div className="h-6 w-16 bg-foreground/10 animate-pulse" />
                <div className="h-8 w-8 bg-foreground/10 animate-pulse" />
                <ThemeToggle />
              </>
            ) : session?.user ? (
              <>
                <ThemeToggle />
                <ProfileMenu
                  name={session.user.name ?? session.user.email ?? "Account"}
                />
              </>
            ) : (
              <>
                <Link href="/signin">
                  <Button
                    variant="outline"
                    className="rounded-none border-2 border-foreground bg-transparent text-sm font-sans font-bold uppercase h-10 px-6 hover:bg-foreground hover:text-background transition-colors brutal-shadow-hover"
                  >
                    Log In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="rounded-none border-2 border-foreground bg-accent text-black text-sm font-sans font-bold uppercase h-10 px-6 hover:bg-white transition-colors brutal-shadow-hover">
                    Deploy
                  </Button>
                </Link>
                <ThemeToggle />
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ===== Mobile Top Bar ===== */}
      <div className="sm:hidden fixed top-0 left-0 right-0 h-14 border-b-2 border-border bg-background flex items-center justify-between z-50 px-3">
        {pathname.includes("/docs") ? (
          <button
            onClick={() => isMobile && toggleSidebar()}
            className="p-2 border-2 border-foreground hover:bg-foreground hover:text-background transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : (
          <div className="w-9" />
        )}

        <Link
          href="/"
          className="font-sans font-black text-lg uppercase tracking-tighter text-foreground flex items-center gap-1.5"
        >
          <div className="w-5 h-5 bg-accent border-2 border-foreground flex items-center justify-center shrink-0">
            <span className="text-black text-[10px] font-black leading-none">
              S
            </span>
          </div>
          SYMDOC
        </Link>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {isPending ? (
            <div className="h-7 w-7 bg-foreground/10 animate-pulse" />
          ) : session?.user ? (
            <ProfileMenu
              name={session.user.name ?? session.user.email ?? "Account"}
            />
          ) : (
            <>
              <Link href="/signin">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-none border-2 border-foreground bg-transparent text-[11px] font-sans font-bold uppercase h-7 px-2"
                >
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  size="sm"
                  className="rounded-none border-2 border-foreground bg-accent text-black text-[11px] font-sans font-bold uppercase h-7 px-2"
                >
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ===== Mobile Bottom Nav ===== */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 h-14 border-t-2 border-border bg-background z-50">
        <div className="flex items-center justify-around h-full">
          {navItems
            .filter((item) => {
              if (item.href === "/my-prompts" && !session?.user) return false;
              return true;
            })
            .slice(0, 5)
            .map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center w-full h-full text-[10px] font-mono font-bold uppercase transition-colors px-1",
                    isActive
                      ? "bg-foreground text-background"
                      : "text-foreground hover:bg-accent hover:text-black",
                  )}
                >
                  <span className="truncate max-w-full">{item.title}</span>
                </Link>
              );
            })}
        </div>
      </nav>
    </>
  );
}
