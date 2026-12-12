import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { entityCreateSchema } from "@/lib/validation/entity";

export async function GET() {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const masterEntities = await prisma.entity.findMany({
    where: { isActive: true }, orderBy: [{ name: "asc" }, { type: "asc" }],
    select: { id: true, name: true, type: true, segment: true, region: true },
  });
  if (masterEntities.length > 0) return NextResponse.json({ data: masterEntities, source: "master" });
  const historicalEntities = await prisma.entity.findMany({
    where: { activities: { some: {} } }, distinct: ["name", "type"],
    orderBy: [{ name: "asc" }, { type: "asc" }],
    select: { id: true, name: true, type: true, segment: true, region: true },
  });
  return NextResponse.json({ data: historicalEntities, source: "history-fallback" });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const parsed = entityCreateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid entity data", errors: parsed.error.flatten() }, { status: 400 });
  const duplicate = await prisma.entity.findUnique({ where: { name_type: { name: parsed.data.name, type: parsed.data.type } } });
  if (duplicate) return NextResponse.json({ message: "An entity with this name and type already exists." }, { status: 409 });
  const entity = await prisma.entity.create({ data: parsed.data });
  return NextResponse.json({ data: entity }, { status: 201 });
}
