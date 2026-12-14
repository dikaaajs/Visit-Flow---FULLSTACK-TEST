import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@/lib/prisma";
import { canManageUsers } from "@/lib/permissions";
import { profileUpdateSchema } from "@/lib/validation/user";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
const adminUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.email().optional(),
  phone: z.preprocess(value => value === "" ? null : value, z.string().trim().max(25).nullable().optional()),
  role: z.enum(["ADMIN","MANAGER","SALES"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ message: "Invalid body" }, { status: 400 });

  if (id === session.user.id && ("name" in body || "email" in body || "phone" in body) && !("role" in body) && !("isActive" in body)) {
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ message: "Invalid profile", errors: parsed.error.flatten() }, { status: 400 });
    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (existing) return NextResponse.json({ message: "Email already exists" }, { status: 409 });
    const user = await prisma.user.update({ where: { id }, data: { name: parsed.data.name, email, phone: parsed.data.phone }, select: { id:true,name:true,email:true,phone:true,role:true,image:true,isActive:true } });
    return NextResponse.json({ data: user });
  }

  if (!canManageUsers(session.user.role)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const parsed = adminUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Invalid user data", errors: parsed.error.flatten() }, { status: 400 });
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ message: "User not found" }, { status: 404 });
  const nextRole = parsed.data.role ?? target.role;
  const nextActive = parsed.data.isActive ?? target.isActive;
  if (id === session.user.id && (nextRole !== "ADMIN" || !nextActive)) {
    return NextResponse.json({ message: "You cannot remove Admin access or deactivate your own account." }, { status: 400 });
  }
  if (target.role === "ADMIN" && target.isActive && (nextRole !== "ADMIN" || !nextActive)) {
    const activeAdmins = await prisma.user.count({ where: { role: "ADMIN", isActive: true } });
    if (activeAdmins <= 1) return NextResponse.json({ message: "At least one active Admin account must remain." }, { status: 400 });
  }
  const email = parsed.data.email?.toLowerCase();
  if (email) {
    const existing = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (existing) return NextResponse.json({ message: "Email already exists" }, { status: 409 });
  }
  const user = await prisma.user.update({
    where: { id },
    data: { ...parsed.data, ...(email ? { email } : {}) },
    select: { id:true,name:true,email:true,phone:true,role:true,isActive:true,image:true },
  });
  return NextResponse.json({ data: user });
}
