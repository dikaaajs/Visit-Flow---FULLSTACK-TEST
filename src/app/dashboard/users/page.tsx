import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UsersManagement } from "./users-management";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const session=await auth();
  if(!session?.user || !session.user.id ||session.user.role!=="ADMIN") redirect("/dashboard");
  const users=await prisma.user.findMany({select:{id:true,name:true,email:true,role:true,isActive:true,image:true},orderBy:{createdAt:"desc"}});
  return <div className="mx-auto max-w-7xl"><p className="text-sm font-medium text-blue-600">ADMINISTRATION</p><h1 className="mt-2 text-3xl font-bold">User management</h1><p className="mt-2 text-slate-500">Create accounts and manage workspace access.</p><div className="mt-8"><UsersManagement initialUsers={users}/></div></div>;
}
