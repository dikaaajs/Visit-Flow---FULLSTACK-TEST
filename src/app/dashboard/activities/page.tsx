import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ActivityTable } from "./activity-table";

export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");
  const where = session.user.role === "SALES" ? { assignedToId: session.user.id } : {};
  const [activities,total,salesUsers] = await Promise.all([
    prisma.activity.findMany({ where, include: { entity:true, assignedTo:{select:{id:true,name:true,email:true,image:true}} }, orderBy:{visitDate:"desc"}, take:10 }),
    prisma.activity.count({where}),
    session.user.role==="SALES" ? Promise.resolve([]) : prisma.user.findMany({where:{role:"SALES",isActive:true},select:{id:true,name:true,email:true},orderBy:{name:"asc"}}),
  ]);
  const initial = activities.map(item=>({
    id:item.id, entity:{id:item.entity.id,name:item.entity.name,segment:item.entity.segment,region:item.entity.region},
    assignedTo:item.assignedTo, visitDate:item.visitDate.toISOString(), status:item.status, notes:item.notes,
  }));
  return <div className="mx-auto max-w-7xl">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-blue-600">WORKSPACE</p><h1 className="mt-2 text-3xl font-bold">Visit activities</h1><p className="mt-2 text-slate-500">Browse, filter, and track planned visits.</p></div>{session.user.role!=="SALES"&&<Link href="/dashboard/activities/new" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Create visit plan</Link>}</div>
    <div className="mt-8"><ActivityTable initialData={initial} initialTotal={total} canManage={session.user.role!=="SALES"} salesOptions={salesUsers}/></div>
  </div>;
}
