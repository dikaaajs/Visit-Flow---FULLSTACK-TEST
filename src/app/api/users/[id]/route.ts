import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@/lib/prisma";
import { canManageUsers } from "@/lib/permissions";
import { profileUpdateSchema } from "@/lib/validation/user";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ message: "Invalid body" }, { status: 400 });

  if (id === session.user.id && ("name" in body || "email" in body)) {
    const parsed = profileUpdateSchema.safeParse({ name: body.name, email: body.email });
    if (!parsed.success) return NextResponse.json({ message: "Invalid profile", errors: parsed.error.flatten() }, { status: 400 });
    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (existing) return NextResponse.json({ message: "Email already exists" }, { status: 409 });
    const user = await prisma.user.update({ where: { id }, data: { name: parsed.data.name, email }, select: { id:true,name:true,email:true,role:true,image:true,isActive:true } });
    return NextResponse.json({ data: user });
  }

  if (!canManageUsers(session.user.role)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ message: "User not found" }, { status: 404 });
  if (id === session.user.id && body.isActive === false) return NextResponse.json({ message: "You cannot deactivate your own account" }, { status: 400 });
  const data: { name?: string; role?: "ADMIN"|"MANAGER"|"SALES"; isActive?: boolean } = {};
  if (typeof body.name === "string" && body.name.trim().length >= 2) data.name = body.name.trim();
  if (body.role === "ADMIN" || body.role === "MANAGER" || body.role === "SALES") data.role = body.role;
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;
  const user = await prisma.user.update({ where: { id }, data, select: { id:true,name:true,email:true,role:true,isActive:true,image:true } });
  return NextResponse.json({ data: user });
}
