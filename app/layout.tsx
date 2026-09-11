import React from "react";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Plus_Jakarta_Sans, Fira_Code, Newsreader } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/navbar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { CommandPalette } from "@/components/CommandPalette";
import { Toaster } from "sonner";
import { SettingsModal } from "@/components/SettingsModal";

const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const firaCode = Fira_Code({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-serif", display: "swap", style: ['normal', 'italic'] });

export const metadata: Metadata = {
  title: "System Prompt Library",
  description:
    "A developer-focused documentation site for system prompt templates",
  applicationName: "SymDoc",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plusJakartaSans.variable} ${firaCode.variable} ${newsreader.variable} font-sans antialiased bg-background text-foreground min-h-screen selection:bg-primary selection:text-primary-foreground`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <SidebarProvider defaultOpen={false}>
            <NavBar />
            <CommandPalette />
            <Toaster
              position="bottom-right"
              toastOptions={{
                classNames: {
                  toast: "!rounded-xl !border !border-border !font-sans !font-medium !text-sm !bg-card !text-foreground !shadow-none",
                  success: "!text-foreground",
                  error: "!border-destructive/30 !text-destructive",
                  info: "!text-foreground",
                },
              }}
            />
            <main className="min-h-screen flex flex-col w-full bg-background pt-16 pb-14 sm:pb-0">
              {children}
            </main>
            <SettingsModal />
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
