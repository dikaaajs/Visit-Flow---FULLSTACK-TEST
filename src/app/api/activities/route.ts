import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { activityCreateSchema } from "@/lib/validation/activity";
import { canManageActivities } from "@/lib/permissions";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const params = request.nextUrl.searchParams;
  const search = params.get("search")?.trim();
  const segment = params.get("segment");
  const status = params.get("status");
  const start = params.get("startDate");
  const end = params.get("endDate");
  const requestedPage = Number(params.get("page") || 1);
  const requestedPageSize = Number(params.get("pageSize") || 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = Number.isInteger(requestedPageSize) ? Math.min(100, Math.max(1, requestedPageSize)) : 10;
  if (segment && !["B2G", "B2B"].includes(segment)) return NextResponse.json({ message: "Invalid segment" }, { status: 400 });
  if (status && !["VISITED", "NOT_VISITED"].includes(status)) return NextResponse.json({ message: "Invalid status" }, { status: 400 });
  const startDate = start ? new Date(start) : undefined;
  const endDate = end ? new Date(end) : undefined;
  if ((startDate && Number.isNaN(startDate.getTime())) || (endDate && Number.isNaN(endDate.getTime())) || (startDate && endDate && startDate > endDate)) return NextResponse.json({ message: "Invalid date range" }, { status: 400 });
  const where = {
    ...(session.user.role === "SALES" ? { assignedToId: session.user.id } : {}),
    ...(status ? { status: status as "VISITED" | "NOT_VISITED" } : {}),
    ...((search || segment) ? { entity: { ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}), ...(segment ? { segment: segment as "B2G" | "B2B" } : {}) } } : {}),
    ...(startDate || endDate ? { visitDate: { ...(startDate ? { gte: new Date(startDate.setHours(0,0,0,0)) } : {}), ...(endDate ? { lte: new Date(endDate.setHours(23,59,59,999)) } : {}) } } : {}),
  };
  const [data, total] = await Promise.all([
    prisma.activity.findMany({ where, include: { entity: true, assignedTo: { select: { id: true, name: true, email: true, phone: true, image: true } }, createdBy: { select: { id: true, name: true } } }, orderBy: { visitDate: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    prisma.activity.count({ where }),
  ]);
  return NextResponse.json({ data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!canManageActivities(session.user.role)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => null);
  const parsed = activityCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Invalid input", errors: parsed.error.flatten() }, { status: 400 });
  const [entity, assignee] = await Promise.all([
    prisma.entity.findFirst({ where: { id: parsed.data.entityId, isActive: true } }),
    prisma.user.findFirst({ where: { id: parsed.data.assignedToId, role: "SALES", isActive: true } }),
  ]);
  if (!entity) return NextResponse.json({ message: "Entity not found or inactive" }, { status: 400 });
  if (!assignee) return NextResponse.json({ message: "Assigned user must be an active Sales account" }, { status: 400 });
  const activity = await prisma.activity.create({ data: { entityId: entity.id, assignedToId: assignee.id, createdById: session.user.id, visitDate: parsed.data.visitDate, notes: parsed.data.notes }, include: { entity: true, assignedTo: { select: { id: true, name: true, email: true, phone: true, image: true } } } });
  return NextResponse.json({ data: activity }, { status: 201 });
}
