"use client";

import { useEffect } from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu, Home, MessageSquare, Search, Folder, Info, Users, HelpCircle } from "lucide-react";
import { useSidebar } from "./ui/sidebar";
import { ProfileMenu } from "./profilemenu";
import { authClient } from "@/lib/auth-client";

const navItems = [
  { title: "Home", href: "/", icon: Home },
  { title: "Registry", href: "/discover", icon: Search },
  { title: "Workspace", href: "/my-prompts", icon: Folder },
  { title: "Teams", href: "/teams", icon: Users },
  { title: "About", href: "/about", icon: Info },
  { title: "Support", href: "/support", icon: HelpCircle },
];

export function NavBar() {
  const pathname = usePathname();
  const { data: session, isPending, refetch } = authClient.useSession();
  const { toggleSidebar, isMobile } = useSidebar();

  // Refetch session on mount so client always gets session with cookies (SSR may have no session)
  useEffect(() => {
    refetch();
  }, [refetch]);

  // Hide the navbar completely on the studio/chat routes and auth routes
  if (pathname === "/chat" || pathname.startsWith("/chat/") || pathname.startsWith("/auth/")) {
    return null;
  }

  return (
    <>
      {/* ===== Full-Width Desktop Top Nav ===== */}
      <nav className="hidden sm:flex fixed top-0 left-0 right-0 h-16  bg-background/80 backdrop-blur-md z-50 items-center transition-colors duration-300">
        <div className="w-full px-6 sm:px-10 flex items-center justify-between h-full">
          
          {/* Left Side: Logo & Links */}
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/">
              <div
                className={cn(
                  "font-sans font-bold text-base tracking-tight text-foreground hover:text-accent transition-colors flex items-center gap-2",
                  pathname.includes("/docs") && "hidden",
                )}
              >
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-[10px]">
                  S
                </div>
                SYMDOC
              </div>
            </Link>

            {/* Nav Links */}
            <div className="flex items-center gap-8 text-sm font-medium text-muted-foreground">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href === "/chat" && pathname.startsWith("/chat/"));

                if ((item.href === "/my-prompts" || item.href === "/teams") && !session?.user) {
                  return null;
                }

                // Skip "Home" in desktop since the logo already goes there
                if (item.title === "Home") return null;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "transition-colors",
                      isActive
                        ? "text-foreground font-semibold"
                        : "hover:text-foreground",
                    )}
                  >
                    {item.title}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right side: Auth */}
          <div className="flex items-center gap-4">
            {isPending ? (
              <div className="h-8 w-24 bg-foreground/10 animate-pulse rounded-full" />
            ) : session?.user ? (
              <div className="flex items-center gap-4">
                <Link href="/chat">
                  <Button className="hidden sm:flex bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-5 h-9 rounded-xl">
                    Studio
                  </Button>
                </Link>
                <ProfileMenu
                  name={session.user.name ?? session.user.email ?? "Account"}
                  image={session.user.image}
                  role={session.user.role}
                />
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/auth/login">
                  <button className="text-sm font-semibold hover:text-foreground/80 transition-colors text-muted-foreground">
                    Log in
                  </button>
                </Link>
                <Link href="/auth/register">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-5 h-9 rounded-xl">
                    Try Studio ↗
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ===== Full-Width Mobile Top Bar ===== */}
      <div className="sm:hidden fixed top-0 left-0 right-0 h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between z-50 px-4">
        <div className="flex items-center gap-3">
          {pathname.includes("/docs") && (
            <button
              onClick={() => isMobile && toggleSidebar()}
              className="p-2 rounded-lg border border-border hover:bg-foreground/5 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <Link
            href="/"
            className="font-sans font-bold text-base tracking-tight text-foreground flex items-center gap-2"
          >
            <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center shrink-0">
              <span className="text-background text-[10px] font-black leading-none">
                S
              </span>
            </div>
            SYMDOC
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {isPending ? (
            <div className="h-7 w-7 bg-foreground/10 animate-pulse rounded-full" />
          ) : session?.user ? (
            <>
              <Link href="/chat">
                <Button size="sm" className="rounded-lg h-7 px-2.5 text-[10px] font-sans font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-none border border-border/10">
                  Studio
                </Button>
              </Link>
              <ProfileMenu
                name={session.user.name ?? session.user.email ?? "Account"}
                image={session.user.image}
              />
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg border border-border bg-transparent text-[11px] font-sans font-semibold h-8 px-2.5 hover:bg-foreground/5 hover:text-foreground"
                >
                  Log in
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button
                  size="sm"
                  className="rounded-lg border border-border bg-primary text-primary-foreground text-[11px] font-sans font-semibold h-8 px-2.5 hover:bg-primary/90"
                >
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ===== Full-Width Mobile Bottom Nav ===== */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 h-14 border-t border-border bg-card/85 backdrop-blur-md z-50 flex items-center pb-safe">
        <div className="flex items-center justify-around h-full w-full">
          {navItems
            .filter((item) => {
              if ((item.href === "/my-prompts" || item.href === "/teams") && !session?.user) return false;
              return true;
            })
            .slice(0, 6)
            .map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/chat" && pathname.startsWith("/chat/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center w-full h-full text-[10px] font-sans font-semibold tracking-wide transition-all relative px-1 py-1 gap-1",
                    isActive
                      ? "text-accent font-bold bg-accent/[0.01]"
                      : "text-muted-foreground hover:bg-foreground/5",
                  )}
                >
                  <item.icon className={cn("w-4 h-4", isActive ? "text-accent" : "text-muted-foreground")} />
                  <span className="truncate max-w-full leading-none">{item.title}</span>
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
