import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import Link from "next/link";
import { Users, FileText, ArrowLeft, Tags } from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const reqHeaders = await headers();
  const authReq = new Request("http://localhost", { headers: reqHeaders });
  const session = await getAuth(authReq);

  // Strictly enforce super_admin role
  if (!session || session.user.role !== "super_admin") {
    redirect("/");
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] w-full">
      {/* Admin Sidebar */}
      <aside className="w-64 border-r bg-muted/20 flex flex-col hidden md:flex">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold tracking-tight text-foreground flex items-center gap-2">
            Super Admin
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            System management
          </p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link
            href="/admin/users"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground text-muted-foreground transition-colors"
          >
            <Users className="h-4 w-4" />
            Users
          </Link>
          <Link
            href="/admin/prompts"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground text-muted-foreground transition-colors"
          >
            <FileText className="h-4 w-4" />
            Prompts
          </Link>
          <Link
            href="/admin/categories"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground text-muted-foreground transition-colors"
          >
            <Tags className="h-4 w-4" />
            Categories
          </Link>
        </nav>
        <div className="p-4 border-t">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to App
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
