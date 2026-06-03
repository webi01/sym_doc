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
      {/* ===== Full-Width Desktop Top Nav ===== */}
      <nav className="hidden sm:flex fixed top-0 left-0 right-0 h-12 border-b border-border bg-card/85 backdrop-blur-md z-50 items-center">
        <div className="w-full px-6 flex items-center justify-between h-full">
          {/* Logo */}
          <Link href="/">
            <div
              className={cn(
                "font-sans font-bold text-base tracking-tight text-foreground hover:text-accent transition-colors flex items-center gap-1.5",
                pathname.includes("/docs") && "hidden",
              )}
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-accent to-accent/60 flex items-center justify-center text-accent-foreground font-black text-xs brutal-shadow-sm">
                S
              </div>
              SYMDOC
            </div>
          </Link>

          {/* Center nav with premium centered bottom indicator line */}
          <div className="flex items-center gap-1 h-full">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/chat" && pathname.startsWith("/chat/"));

              if (item.href === "/my-prompts" && !session?.user) {
                return null;
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative font-sans font-semibold text-xs tracking-wider uppercase transition-all duration-200 px-4 h-12 flex items-center justify-center text-center",
                    isActive
                      ? "text-accent font-bold bg-accent/[0.02]"
                      : "text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground",
                  )}
                >
                  {item.title}
                  {isActive && (
                    <span className="absolute bottom-0 left-4 right-4 h-[3px] bg-accent rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isPending ? (
              <>
                <div className="h-5 w-14 bg-foreground/10 animate-pulse rounded" />
                <div className="h-7 w-7 bg-foreground/10 animate-pulse rounded-full" />
                <ThemeToggle />
              </>
            ) : session?.user ? (
              <>
                <ThemeToggle />
                <ProfileMenu
                  name={session.user.name ?? session.user.email ?? "Account"}
                  image={session.user.image}
                />
              </>
            ) : (
              <>
                <Link href="/signin">
                  <Button
                    variant="outline"
                    className="rounded-lg border border-border bg-transparent text-xs font-sans font-semibold h-8 px-3.5 transition-colors hover:bg-foreground/5"
                  >
                    Log In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="rounded-lg border border-border bg-accent text-accent-foreground text-xs font-sans font-semibold h-8 px-3.5 transition-colors hover:bg-accent/90 brutal-shadow-sm-hover">
                    Deploy
                  </Button>
                </Link>
                <ThemeToggle />
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ===== Full-Width Mobile Top Bar ===== */}
      <div className="sm:hidden fixed top-0 left-0 right-0 h-12 border-b border-border bg-card/85 backdrop-blur-md flex items-center justify-between z-50 px-4">
        {pathname.includes("/docs") ? (
          <button
            onClick={() => isMobile && toggleSidebar()}
            className="p-2 rounded-lg border border-border hover:bg-foreground/5 transition-colors"
          >
            <Menu className="h-4 w-4" />
          </button>
        ) : (
          <div className="w-8" />
        )}

        <Link
          href="/"
          className="font-sans font-bold text-base tracking-tight text-foreground flex items-center gap-1.5"
        >
          <div className="w-6 h-6 bg-gradient-to-tr from-accent to-accent/60 rounded-lg flex items-center justify-center shrink-0 brutal-shadow-sm">
            <span className="text-accent-foreground text-[10px] font-black leading-none">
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
              image={session.user.image}
            />
          ) : (
            <>
              <Link href="/signin">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg border border-border bg-transparent text-[11px] font-sans font-semibold h-8 px-2.5 hover:bg-foreground/5"
                >
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  size="sm"
                  className="rounded-lg border border-border bg-accent text-accent-foreground text-[11px] font-sans font-semibold h-8 px-2.5 hover:bg-accent/90"
                >
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ===== Full-Width Mobile Bottom Nav ===== */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 h-12 border-t border-border bg-card/85 backdrop-blur-md z-50 flex items-center">
        <div className="flex items-center justify-around h-full w-full">
          {navItems
            .filter((item) => {
              if (item.href === "/my-prompts" && !session?.user) return false;
              return true;
            })
            .slice(0, 5)
            .map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/chat" && pathname.startsWith("/chat/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center w-full h-full text-[10px] font-sans font-semibold tracking-wide transition-all relative px-1",
                    isActive
                      ? "text-accent font-bold bg-accent/[0.01]"
                      : "text-muted-foreground hover:bg-foreground/5",
                  )}
                >
                  <span className="truncate max-w-full">{item.title}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-accent rounded-full" />
                  )}
                </Link>
              );
            })}
        </div>
      </nav>
    </>
  );
}
