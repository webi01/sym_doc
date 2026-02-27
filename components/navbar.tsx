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
  { title: "Discover", href: "/discover" },
  { title: "My Prompts", href: "/my-prompts" },
  { title: "About", href: "/about" },
];

export function NavBar() {
  const pathname = usePathname();
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const { toggleSidebar, isMobile } = useSidebar();

  // Refetch session on mount so client always gets session with cookies (SSR may have no session)
  useEffect(() => {
    refetch();
  }, [refetch]);

  return (
    <>
      {/* ===== Desktop / Top Nav ===== */}
      <nav className="hidden sm:flex fixed top-0 left-0 right-0 h-16 border-b border-border bg-background/80 backdrop-blur-md z-50">
        <div className="mx-auto w-full  px-8 flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <div
              className={cn(
                "font-bold text-lg text-accent font-mono cursor-pointer hover:opacity-80 transition-opacity",
                pathname.includes("/docs") && "hidden",
              )}
            >
              /SYMDOC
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
                    "relative font-mono text-sm transition-colors duration-200",
                    isActive
                      ? "text-accent"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.title}
                  <span
                    className={cn(
                      "absolute -bottom-1 left-0 h-0.5 w-full bg-accent transition-all duration-300",
                      isActive
                        ? "opacity-100 scale-x-100"
                        : "opacity-0 scale-x-0",
                    )}
                  />
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isPending ? (
              <span className="text-xs font-mono text-muted-foreground">
                Loading...
              </span>
            ) : error ? (
              <span className="text-xs font-mono text-red-500">
                Error
              </span>
            ) : session?.user ? (
              <>
                <ThemeToggle />
                <ProfileMenu name={session.user.name ?? session.user.email ?? "Account"} />
              </>
            ) : (
              <>
                <Link href="/signin">
                  <Button
                    variant="outline"
                    className="rounded-none border-border bg-transparent text-xs font-mono h-8"
                  >
                    login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-accent text-accent-foreground rounded-none text-xs font-mono h-8">
                    signup
                  </Button>
                </Link>
                <ThemeToggle />
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ===== Mobile Top Bar ===== */}
      <div className={cn("sm:hidden fixed top-0 left-0 right-0 h-14 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between z-50 px-4")}>
        <button
          onClick={() => isMobile && toggleSidebar()}
          className={cn("p-2 rounded-md hover:bg-accent/10 transition", !pathname.includes("/docs") && "hidden")}
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link href="/" className="font-bold text-sm text-accent font-mono">/SYMDOC</Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {session?.user ? (
            <ProfileMenu name={session.user.name ?? session.user.email ?? "Account"} />
          ) : (
            <>
              <Link href="/signin">
                <Button variant="ghost" size="sm" className="text-xs font-mono h-8">login</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="bg-accent text-accent-foreground text-xs font-mono h-8">signup</Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ===== Mobile Bottom Nav ===== */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 h-14 border-t border-border bg-background/80 backdrop-blur-md z-50">
        <div className="flex items-center justify-around h-full">
          {navItems.slice(0, 4).map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center text-xs font-mono transition-colors px-2 py-1",
                  isActive
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{item.title}</span>
                <span
                  className={cn(
                    "mt-0.5 h-0.5 w-4 bg-accent transition-all duration-300",
                    isActive
                      ? "opacity-100 scale-x-100"
                      : "opacity-0 scale-x-0",
                  )}
                />
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
