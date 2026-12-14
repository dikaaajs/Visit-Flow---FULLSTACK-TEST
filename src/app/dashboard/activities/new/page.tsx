import { auth } from "../../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NewActivityForm } from "./new-activity-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function NewActivityPage() {
  const session = await auth();
  if (!session?.user || !session.user.id || session.user.role === "SALES") redirect("/dashboard/activities");
  const [entities, sales] = await Promise.all([
    prisma.entity.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true, segment: true, region: true } }),
    prisma.user.findMany({ where: { isActive: true, role: "SALES" }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true, phone: true, image: true } }),
  ]);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-sm font-medium text-primary">VISIT PLANNING</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Create visit plan</h1>
        <p className="mt-2 text-muted-foreground">Choose an entity, visit date, and registered Sales representative.</p>
      </header>
      <Card>
        <CardHeader><CardTitle>Visit details</CardTitle><CardDescription>Complete the information below to schedule a visit.</CardDescription></CardHeader>
        <CardContent><NewActivityForm entities={entities} sales={sales} /></CardContent>
      </Card>
    </div>
  );
}
