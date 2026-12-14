import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UsersManagement } from "./users-management";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const session = await auth();
  if (!session?.user || !session.user.id || session.user.role !== "ADMIN") redirect("/dashboard");
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, image: true }, orderBy: { createdAt: "desc" } });
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header>
        <p className="text-sm font-medium text-primary">ADMINISTRATION</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">User management</h1>
        <p className="mt-2 text-muted-foreground">Create accounts and manage workspace access.</p>
      </header>
      <UsersManagement initialUsers={users} />
    </div>
  );
}
