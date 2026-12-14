import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { userCreateSchema } from "@/lib/validation/user";
import { canManageUsers } from "@/lib/permissions";
import { hash } from "bcryptjs";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(session.user.role)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const params = request.nextUrl.searchParams;
  const search = params.get("search")?.trim();
  const role = params.get("role");
  const requestedPage = Number(params.get("page") || 1);
  const requestedPageSize = Number(params.get("pageSize") || 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = Number.isInteger(requestedPageSize) ? Math.min(100, Math.max(1, requestedPageSize)) : 10;
  if (role && !["ADMIN", "MANAGER", "SALES"].includes(role)) return NextResponse.json({ message: "Invalid role" }, { status: 400 });
  const where = { ...(role ? { role: role as "ADMIN" | "MANAGER" | "SALES" } : {}), ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { email: { contains: search, mode: "insensitive" as const } }] } : {}) };
  const [data,total] = await Promise.all([
    prisma.user.findMany({ where, select: { id:true,name:true,email:true,phone:true,role:true,isActive:true,image:true,createdAt:true }, orderBy: { createdAt:"desc" }, skip:(page-1)*pageSize, take:pageSize }),
    prisma.user.count({ where }),
  ]);
  return NextResponse.json({ data, pagination: { page, pageSize, total, totalPages: Math.ceil(total/pageSize) } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(session.user.role)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const parsed = userCreateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid input", errors: parsed.error.flatten() }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  if (await prisma.user.findUnique({ where: { email } })) return NextResponse.json({ message: "Email already exists" }, { status: 409 });
  const user = await prisma.user.create({ data: { name: parsed.data.name, email, phone: parsed.data.phone ?? null, role: parsed.data.role, passwordHash: await hash(parsed.data.password, 12) }, select: { id:true,name:true,email:true,phone:true,role:true,isActive:true,image:true,createdAt:true } });
  return NextResponse.json({ data: user }, { status: 201 });
}
