import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ActivityTable } from "./activity-table";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");
  const where = session.user.role === "SALES" ? { assignedToId: session.user.id } : {};
  const [activities, total, salesUsers, entities] = await Promise.all([
    prisma.activity.findMany({ where, include: { entity: true, assignedTo: { select: { id: true, name: true, email: true, image: true } } }, orderBy: { visitDate: "desc" }, take: 10 }),
    prisma.activity.count({ where }),
    session.user.role === "SALES" ? Promise.resolve([]) : prisma.user.findMany({ where: { role: "SALES", isActive: true }, select: { id: true, name: true, email: true, image: true }, orderBy: { name: "asc" } }),
    session.user.role === "SALES" ? Promise.resolve([]) : prisma.entity.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const initial = activities.map(item => ({
    id: item.id,
    entity: { id: item.entity.id, name: item.entity.name, segment: item.entity.segment, region: item.entity.region, contactPhone: item.entity.contactPhone },
    assignedTo: item.assignedTo,
    visitDate: item.visitDate.toISOString(),
    status: item.status,
    notes: item.notes,
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Visit activities</h1>
          <p className="mt-2 text-muted-foreground">Browse, filter, and track planned visits.</p>
        </div>
        {session.user.role !== "SALES" && <Button asChild><Link href="/dashboard/activities/new">Create visit plan</Link></Button>}
      </header>
      <ActivityTable initialData={initial} initialTotal={total} canManage={session.user.role !== "SALES"} salesOptions={salesUsers} entityOptions={entities} />
    </div>
  );
}
