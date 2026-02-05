"use client";

import { createAuthClient } from "better-auth/react";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu} from "lucide-react";
import { useSidebar } from "./ui/sidebar";
import { ProfileMenu } from "./profilemenu";

const { useSession } = createAuthClient();

const navItems = [
  { title: "Home", href: "/" },
  { title: "Explore", href: "/docs" },
  { title: "About", href: "/about" },
];

export function NavBar() {
  const pathname = usePathname();
  const { data: session, isPending, error } = useSession();
  const { toggleSidebar, isMobile } = useSidebar();

  return (
    <>
      {/* ===== Desktop / Top Nav ===== */}
      <nav className="hidden fixed sm:block w-full border-b border-border bg-background/60 backdrop-blur-md backdrop-saturate-150 supports-backdrop-filter:bg-background/50 z-50">
        <div className="mx-auto px-8 py-4 flex items-center justify-around">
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

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative font-mono text-base transition-colors duration-200",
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
          {isPending ? (
            <span className="text-xs font-mono text-muted-foreground">
              Loading...
            </span>
          ) : error ? (
            <span className="text-xs font-mono text-red-500">
              Error loading session
            </span>
          ) : session?.user?.name ? (
            <div className="flex items-center gap-3">
              {/* Desktop theme toggle */}
              <div className="hidden sm:block">
                <ThemeToggle />
              </div>

              {/* Profile dropdown */}
              <ProfileMenu name={session.user.name} />
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link href="/auth/login">
                <Button
                  variant="outline"
                  className="rounded-none border-border bg-transparent text-xs font-mono h-8"
                >
                  login
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button className="bg-accent text-accent-foreground rounded-none text-xs font-mono h-8">
                  signup
                </Button>
              </Link>

              {/* Desktop theme toggle when logged out */}
              <div className="hidden lg:block">
                <ThemeToggle />
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* ===== Mobile Top Bar ===== */}
      <div className={cn("sm:hidden fixed top-0 left-0 right-0 h-12 border-b border-border bg-background/60 backdrop-blur-md backdrop-saturate-150 supports-backdrop-filter:bg-background/50 flex items-center justify-between  z-50", !pathname.includes("/docs")? " px-8":" px-4")}>
        <button
          onClick={() => isMobile && toggleSidebar()}
          className={cn("p-2 rounded-md hover:bg-accent/10 transition", !pathname.includes("/docs") && "hidden",)}
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="font-bold text-sm text-accent font-mono">/SYMDOC</div>
        <div className="flex">
          <ThemeToggle />
          <ProfileMenu name={session?.user.name} />
        </div>
      </div>

      {/* ===== Mobile Bottom Nav ===== */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-background/60 backdrop-blur-md backdrop-saturate-150 supports-backdrop-filter:bg-background/50 z-50">
        <div className="flex items-center justify-around h-14">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center text-sm font-mono transition-colors",
                  isActive
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{item.title}</span>
                <span
                  className={cn(
                    "mt-1 h-0.5 w-6 bg-accent transition-all duration-300",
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

      {/* Spacers so content isn’t hidden */}
      <div className="sm:hidden h-12" />
      <div className="sm:hidden h-14" />
    </>
  );
}
