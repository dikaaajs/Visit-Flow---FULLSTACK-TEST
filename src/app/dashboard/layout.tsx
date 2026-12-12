import { auth, signOut } from "../../../auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");
  return <div className="min-h-screen md:flex">
    <aside className="w-full border-b border-slate-200 bg-white p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <Link href="/" className="text-xl font-bold">visit<span className="text-blue-600">flow</span></Link>
      <p className="mt-8 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
      <nav className="mt-3 space-y-1">
        <Link href="/dashboard" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Overview</Link>
        <Link href="/dashboard/activities" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Visit activities</Link>
        <Link href="/dashboard/entities" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Entities</Link>
        <Link href="/dashboard/profile" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">My profile</Link>
        {session.user.role === "ADMIN" && <Link href="/dashboard/users" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">User management</Link>}
      </nav>
      <div className="mt-8 border-t border-slate-100 pt-5">
        <p className="text-sm font-semibold">{session.user.name}</p><p className="mt-1 text-xs text-slate-500">{session.user.role}</p>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}><button className="mt-4 text-sm font-medium text-slate-500 hover:text-red-600">Sign out</button></form>
      </div>
    </aside>
    <main className="min-w-0 flex-1 p-5 md:p-10">{children}</main>
  </div>;
}
