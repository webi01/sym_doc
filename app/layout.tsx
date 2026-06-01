import React from "react";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Unbounded, Fira_Code } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/navbar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { CommandPalette } from "@/components/CommandPalette";
import { Toaster } from "sonner";

const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const firaCode = Fira_Code({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "System Message Library",
  description:
    "A developer-focused documentation site for system message templates",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${unbounded.variable} ${firaCode.variable} font-sans antialiased bg-background text-foreground min-h-screen selection:bg-accent selection:text-black`}>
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
                  toast: "!rounded-none !border-2 !border-foreground !font-mono !font-bold !text-xs !uppercase !tracking-widest !bg-background !text-foreground brutal-shadow",
                  success: "!border-foreground",
                  error: "!border-destructive !text-destructive",
                  info: "!border-foreground",
                },
              }}
            />
            <main className="pt-14 sm:pt-16 pb-14 sm:pb-0 min-h-screen flex flex-col w-full">
              {children}
            </main>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
