"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { LogOut, Settings, LifeBuoy, Shield } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { openSettingsModal } from "./SettingsModal";
import Link from "next/link";

interface ProfileMenuProps {
  name: string | undefined;
  image?: string | null;
  role?: string | null;
  onOpenSettings?: () => void;
}

function getInitials(name: string | undefined): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
}

export function ProfileMenu({ name, image, role, onOpenSettings }: ProfileMenuProps) {
  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.href = "/";
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center justify-center rounded-full h-9 w-9 border border-border hover:bg-foreground/5 transition-all overflow-hidden shrink-0 cursor-pointer">
          {image ? (
            <img src={image} alt={name ?? "User avatar"} className="h-full w-full object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full w-full bg-accent/10 text-accent font-bold text-xs uppercase">
              {getInitials(name)}
            </div>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel asChild>
          <span className="truncate font-sans font-semibold text-sm px-3">{name ?? "Account"}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {role === "super_admin" && (
          <>
            <Link href="/admin/users">
              <DropdownMenuItem className="flex items-center gap-2 cursor-pointer text-blue-500 focus:text-blue-500">
                <Shield className="h-4 w-4" />
                Admin Panel
              </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => {
            if (onOpenSettings) {
              onOpenSettings();
            } else {
              openSettingsModal();
            }
          }}
        >
          <Settings className="h-4 w-4" />
          Settings
        </DropdownMenuItem>

        <Link href="/support">
          <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
            <LifeBuoy className="h-4 w-4" />
            Help & Support
          </DropdownMenuItem>
        </Link>

        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="flex items-center gap-2 text-red-500 focus:text-red-500 cursor-pointer font-sans font-semibold"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
