import { auth } from "../../../auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user || !session.user.id) return null;
  const where = session.user.role === "SALES" ? { assignedToId: session.user.id } : {};
  const [total, visited, pending, upcoming] = await Promise.all([
    prisma.activity.count({ where }), prisma.activity.count({ where: { ...where, status: "VISITED" } }),
    prisma.activity.count({ where: { ...where, status: "NOT_VISITED" } }),
    prisma.activity.findMany({ where: { ...where, visitDate: { gte: new Date() } }, include: { entity: true, assignedTo: true }, orderBy: { visitDate: "asc" }, take: 5 }),
  ]);
  const stats = [["Total activities", total], ["Visited", visited], ["Not visited", pending]] as const;
  return <div className="mx-auto max-w-7xl">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-blue-600">OVERVIEW</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Good day, {session.user.name?.split(" ")[0]}.</h1><p className="mt-2 text-slate-500">Here is what is happening with your visits.</p></div><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">{session.user.role}</span></div>
    <div className="mt-8 grid gap-4 sm:grid-cols-3">{stats.map(([label,value])=><div key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold">{value}</p></div>)}</div>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Upcoming visits</h2><div className="mt-4 divide-y divide-slate-100">{upcoming.length===0?<p className="py-8 text-center text-sm text-slate-500">No upcoming visits found.</p>:upcoming.map((activity)=><div key={activity.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-semibold">{activity.entity.name}</p><p className="mt-1 text-sm text-slate-500">{activity.entity.region} · {activity.entity.segment} · {activity.assignedTo.name}</p></div><p className="text-sm text-slate-600">{activity.visitDate.toLocaleDateString("id-ID")}</p></div>)}</div></section>
  </div>;
}
