import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@/lib/prisma";
import { entityCreateSchema } from "@/lib/validation/entity";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const { id } = await context.params;
  const parsed = entityCreateSchema.partial().extend({ isActive: z.boolean().optional() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) return NextResponse.json({ message: "Invalid entity data" }, { status: 400 });
  const existing = await prisma.entity.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ message: "Entity not found" }, { status: 404 });
  if (parsed.data.name && parsed.data.type) {
    const duplicate = await prisma.entity.findFirst({ where: { name: parsed.data.name, type: parsed.data.type, NOT: { id } } });
    if (duplicate) return NextResponse.json({ message: "An entity with this name and type already exists." }, { status: 409 });
  }
  const entity = await prisma.entity.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ data: entity });
}

export async function DELETE(_request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const { id } = await context.params;
  const entity = await prisma.entity.findUnique({ where: { id }, select: { id: true, name: true, _count: { select: { activities: true } } } });
  if (!entity) return NextResponse.json({ message: "Entity not found" }, { status: 404 });
  if (entity._count.activities > 0) {
    return NextResponse.json({ message: "This entity has visit history and cannot be deleted. Deactivate it instead to preserve its activity records." }, { status: 409 });
  }
  await prisma.entity.delete({ where: { id } });
  return NextResponse.json({ message: "Entity deleted successfully." });
}
