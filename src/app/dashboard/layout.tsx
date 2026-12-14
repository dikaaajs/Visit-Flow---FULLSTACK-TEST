import { auth, signOut } from "../../../auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { DashboardPageTransition } from "@/components/dashboard-page-transition";
import { LogOut } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");

  return (
    <div className="min-h-screen bg-muted/30 md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b bg-card px-5 py-6 md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <Link href="/" className="text-xl font-bold tracking-tight">visit<span className="text-primary">flow</span></Link>
        <div className="mt-8">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
          <DashboardNavigation role={session.user.role} />
        </div>
        <div className="mt-auto pt-8">
          <Separator className="mb-5" />
          <div className="flex items-center justify-between gap-3 px-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{session.user.name}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">{session.user.email}</p>
            </div>
            <Badge variant="secondary">{session.user.role}</Badge>
          </div>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}>
            <Button className="mt-4 w-full" variant="outline" size="sm" type="submit">
              <LogOut data-icon="inline-start" />
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-6 md:px-10 md:py-9">
        <DashboardPageTransition>{children}</DashboardPageTransition>
      </main>
    </div>
  );
}
