"use client";

import { History, Pin, Search, PlusCircle, Settings, Box, LogIn, LifeBuoy } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { ProfileMenu } from "./profilemenu";
import { openSettingsModal } from "./SettingsModal";
import { Button } from "./ui/button";

export function TemporalSidebar() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="hidden sm:flex flex-col w-64 h-screen fixed top-0 left-0 border-r border-border bg-card/50 backdrop-blur-sm z-40 overflow-y-auto">
      
      {/* Brand & Global Controls */}
      <div className="p-4 flex items-center justify-between border-b border-border">
        <Link href="/">
          <div className="font-sans font-bold text-base tracking-tight text-foreground hover:text-accent transition-colors flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-accent to-accent/60 flex items-center justify-center text-accent-foreground font-black text-[10px]">
              S
            </div>
            SYMDOC
          </div>
        </Link>
      </div>

      <div className="p-4">
        <Link href="/">
          <button className="w-full flex items-center justify-center gap-2 p-2 rounded-xl bg-primary text-primary-foreground font-sans font-bold text-sm transition-all">
            <PlusCircle className="w-4 h-4" />
            New Stream
          </button>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto font-sans">
        
        {/* Pinned Contexts */}
        <div className="mb-6 px-3">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-2 flex items-center gap-1">
            <Pin className="w-3 h-3" /> Pinned Contexts
          </div>
          <div className="space-y-1">
            <SidebarItem href="/stream/q3-planning" title="Q3 Marketing Planning" isActive={pathname === "/stream/q3-planning"} />
            <SidebarItem href="/stream/agent-guidelines" title="Agent Protocol Guidelines" isActive={pathname === "/stream/agent-guidelines"} />
          </div>
        </div>

        {/* Temporal History */}
        <div className="mb-6 px-3">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-2 flex items-center gap-1">
            <History className="w-3 h-3" /> Today
          </div>
          <div className="space-y-1">
            <SidebarItem href="/stream/12345" title="Analyze user telemetry data" isActive={pathname === "/stream/12345"} />
            <SidebarItem href="/stream/12346" title="Draft blog post on AI native UX" isActive={pathname === "/stream/12346"} />
          </div>
        </div>

        <div className="mb-6 px-3">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 px-2 flex items-center gap-1">
            <History className="w-3 h-3" /> Previous 7 Days
          </div>
          <div className="space-y-1">
            <SidebarItem href="/stream/12347" title="Refactor authentication module" isActive={pathname === "/stream/12347"} />
            <SidebarItem href="/stream/12348" title="Research competitors" isActive={pathname === "/stream/12348"} />
            <SidebarItem href="/stream/12349" title="Debug deployment pipeline" isActive={pathname === "/stream/12349"} />
          </div>
        </div>
      </div>

      {/* Vault & Registry (Static Anchors) */}
      <div className="p-3 border-t border-border mt-auto font-sans bg-card/50">
        <SidebarItem href="/my-prompts" title="My Workspace (Vault)" icon={<Box className="w-4 h-4 mr-2 text-muted-foreground" />} />
        <SidebarItem href="/discover" title="Global Registry" icon={<Search className="w-4 h-4 mr-2 text-muted-foreground" />} />
        <SidebarItem href="/support" title="Support & Help" icon={<LifeBuoy className="w-4 h-4 mr-2 text-muted-foreground" />} />
        <button 
          onClick={openSettingsModal}
          className="flex items-center w-full px-3 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors"
        >
          <Settings className="w-4 h-4 mr-2 text-muted-foreground" />
          Settings
        </button>
      </div>

      {/* Auth / Profile */}
      <div className="p-3 border-t border-border bg-card/50 flex items-center justify-between">
        {isPending ? (
          <div className="flex gap-2 items-center">
            <div className="h-8 w-8 bg-foreground/10 animate-pulse rounded-full" />
            <div className="h-4 w-20 bg-foreground/10 animate-pulse rounded" />
          </div>
        ) : session?.user ? (
          <div className="flex w-full items-center">
            <ProfileMenu
              name={session.user.name ?? session.user.email ?? "Account"}
              image={session.user.image}
              role={session.user.role}
              onOpenSettings={() => {}} // Will be overridden or we can export openSettingsModal
            />
            <div className="ml-2 text-sm font-sans font-medium truncate max-w-[140px] text-muted-foreground">
              {session.user.name ?? session.user.email}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 w-full">
            <Link href="/auth/login">
              <Button
                variant="outline"
                className="w-full rounded-lg border border-border bg-transparent text-xs font-sans font-semibold h-8 transition-colors hover:bg-foreground/5 hover:text-foreground"
              >
                <LogIn className="w-3.5 h-3.5 mr-2" />
                Log In
              </Button>
            </Link>
          </div>
        )}
      </div>

    </div>
  );
}

function SidebarItem({ href, title, isActive, icon }: { href: string, title: string, isActive?: boolean, icon?: React.ReactNode }) {
  return (
    <Link href={href}>
      <div className={cn(
        "flex items-center w-full px-3 py-2 text-sm rounded-lg transition-colors font-medium",
        isActive 
          ? "bg-accent/10 text-accent font-bold" 
          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
      )}>
        {icon}
        <span className="truncate">{title}</span>
      </div>
    </Link>
  );
}
