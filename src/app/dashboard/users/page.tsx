import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function UsersPage() {
  const session=await auth();
  if(!session?.user||session.user.role!=="ADMIN") redirect("/dashboard");
  const users=await prisma.user.findMany({select:{id:true,name:true,email:true,role:true,isActive:true,image:true},orderBy:{createdAt:"desc"}});
  return <div className="mx-auto max-w-7xl"><p className="text-sm font-medium text-blue-600">ADMINISTRATION</p><h1 className="mt-2 text-3xl font-bold">User management</h1><p className="mt-2 text-slate-500">Manage registered workspace accounts and access roles.</p><div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-4">Name</th><th className="px-5 py-4">Email</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{users.map(user=><tr key={user.id}><td className="px-5 py-4 font-semibold">{user.name}</td><td className="px-5 py-4 text-slate-600">{user.email}</td><td className="px-5 py-4">{user.role}</td><td className="px-5 py-4"><span className={user.isActive?"text-emerald-700":"text-slate-400"}>{user.isActive?"Active":"Inactive"}</span></td></tr>)}</tbody></table></div></div></div>;
}
