import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ActivitiesPage() {
  const session = await auth();
  if (!session?.user) return null;
  const where = session.user.role === "SALES" ? { assignedToId: session.user.id } : {};
  const activities = await prisma.activity.findMany({ where, include: { entity:true, assignedTo:{select:{name:true,image:true}} }, orderBy:{visitDate:"desc"}, take:50 });
  return <div className="mx-auto max-w-7xl">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-blue-600">WORKSPACE</p><h1 className="mt-2 text-3xl font-bold">Visit activities</h1><p className="mt-2 text-slate-500">Browse and track planned visits.</p></div>{session.user.role!=="SALES"&&<Link href="/dashboard/activities/new" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Create visit plan</Link>}</div>
    <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Entity</th><th className="px-5 py-4">Segment</th><th className="px-5 py-4">Sales</th><th className="px-5 py-4">Visit date</th><th className="px-5 py-4">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{activities.map(item=><tr key={item.id}><td className="px-5 py-4 font-semibold">{item.entity.name}<p className="mt-1 text-xs font-normal text-slate-500">{item.entity.region}</p></td><td className="px-5 py-4">{item.entity.segment}</td><td className="px-5 py-4">{item.assignedTo.name}</td><td className="px-5 py-4">{item.visitDate.toLocaleDateString("id-ID")}</td><td className="px-5 py-4"><span className={item.status==="VISITED"?"rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700":"rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700"}>{item.status==="VISITED"?"Visited":"Not visited"}</span></td></tr>)}</tbody></table></div>{activities.length===0&&<p className="p-10 text-center text-sm text-slate-500">No activities yet.</p>}</div>
  </div>;
}
