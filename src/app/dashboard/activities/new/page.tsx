import { auth } from "../../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NewActivityForm } from "./new-activity-form";

export const dynamic = "force-dynamic";

export default async function NewActivityPage() {
  const session = await auth();
  if (!session?.user || !session.user.id || session.user.role === "SALES") redirect("/dashboard/activities");
  const [entities, sales] = await Promise.all([
    prisma.entity.findMany({ where:{isActive:true}, orderBy:{name:"asc"}, select:{id:true,name:true,segment:true,region:true} }),
    prisma.user.findMany({ where:{isActive:true,role:"SALES"}, orderBy:{name:"asc"}, select:{id:true,name:true,email:true,image:true} }),
  ]);
  return <div className="mx-auto max-w-3xl"><p className="text-sm font-medium text-blue-600">VISIT PLANNING</p><h1 className="mt-2 text-3xl font-bold">Create visit plan</h1><p className="mt-2 text-slate-500">Choose an entity, visit date, and registered Sales account.</p><div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><NewActivityForm entities={entities} sales={sales} /></div></div>;
}
