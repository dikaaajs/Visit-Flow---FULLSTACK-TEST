import { auth } from "../../../auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, CheckCircle2, Clock3, ListChecks } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user || !session.user.id) return null;
  const where = session.user.role === "SALES" ? { assignedToId: session.user.id } : {};
  const [total, visited, pending, upcoming] = await Promise.all([
    prisma.activity.count({ where }),
    prisma.activity.count({ where: { ...where, status: "VISITED" } }),
    prisma.activity.count({ where: { ...where, status: "NOT_VISITED" } }),
    prisma.activity.findMany({ where: { ...where, visitDate: { gte: new Date() } }, include: { entity: true, assignedTo: true }, orderBy: { visitDate: "asc" }, take: 5 }),
  ]);

  const stats = [
    { label: "Total activities", value: total, icon: ListChecks, detail: "All assigned visit plans" },
    { label: "Visited", value: visited, icon: CheckCircle2, detail: "Completed visits" },
    { label: "Not visited", value: pending, icon: Clock3, detail: "Visits awaiting completion" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">OVERVIEW</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Good day, {session.user.name?.split(" ")[0]}.</h1>
          <p className="mt-2 text-muted-foreground">Here is what is happening with your visits.</p>
        </div>
        <Badge variant="secondary" className="px-3 py-1.5">{session.user.role}</Badge>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, detail }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tracking-tight">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <CardTitle>Upcoming visits</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No upcoming visits found.</div>
          ) : (
            <div className="divide-y">
              {upcoming.map((activity) => (
                <div key={activity.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-medium">{activity.entity.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{activity.entity.region} · {activity.entity.segment} · {activity.assignedTo.name}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    {activity.visitDate.toLocaleDateString("id-ID")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
