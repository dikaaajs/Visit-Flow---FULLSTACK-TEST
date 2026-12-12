import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EntityManagement } from "./entity-management";

export const dynamic = "force-dynamic";

export default async function EntitiesPage() {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");
  const entities = await prisma.entity.findMany({ orderBy: [{isActive:"desc"},{name:"asc"}], select:{id:true,name:true,type:true,segment:true,region:true,address:true,isActive:true} });
  return <div className="mx-auto max-w-7xl"><p className="text-sm font-medium text-blue-600">MASTER DATA</p><h1 className="mt-2 text-3xl font-bold">Entities</h1><p className="mt-2 text-slate-500">Organizations and institutions available for visit planning.</p><div className="mt-8"><EntityManagement initialEntities={entities} isAdmin={session.user.role==="ADMIN"}/></div></div>;
}
