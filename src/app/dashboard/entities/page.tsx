import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EntityManagement } from "./entity-management";

export const dynamic = "force-dynamic";

export default async function EntitiesPage() {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");
  const entities = await prisma.entity.findMany({ orderBy: [{ isActive: "desc" }, { name: "asc" }], select: { id: true, name: true, type: true, segment: true, region: true, address: true, contactPhone: true, isActive: true } });
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header>
        <p className="text-sm font-medium text-primary">MASTER DATA</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Entities</h1>
        <p className="mt-2 text-muted-foreground">Organizations and institutions available for visit planning.</p>
      </header>
      <EntityManagement initialEntities={entities} isAdmin={session.user.role === "ADMIN"} />
    </div>
  );
}
