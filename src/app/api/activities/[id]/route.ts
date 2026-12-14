import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@/lib/prisma";
import { canUpdateActivity, canManageActivities } from "@/lib/permissions";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  status: z.enum(["VISITED","NOT_VISITED"]).optional(),
  notes: z.string().max(1000).nullable().optional(),
  assignedToId: z.string().min(1).optional(),
  entityId: z.string().min(1).optional(),
  visitDate: z.coerce.date().optional(),
}).refine(value => Object.values(value).some(item => item !== undefined));

export async function PATCH(request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const activity = await prisma.activity.findUnique({ where: { id }, select: { id: true, assignedToId: true } });
  if (!activity) return NextResponse.json({ message: "Activity not found" }, { status: 404 });
  if (!canUpdateActivity(session.user.role, session.user.id, activity.assignedToId)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid activity update", errors: parsed.error.flatten() }, { status: 400 });
  if (session.user.role === "SALES" && (parsed.data.assignedToId !== undefined || parsed.data.notes !== undefined || parsed.data.entityId !== undefined || parsed.data.visitDate !== undefined)) {
    return NextResponse.json({ message: "Sales can only update the visit status." }, { status: 403 });
  }
  if (!canManageActivities(session.user.role) && (parsed.data.assignedToId !== undefined || parsed.data.entityId !== undefined || parsed.data.visitDate !== undefined || parsed.data.notes !== undefined)) {
    return NextResponse.json({ message: "Only Admin or Manager can edit visit details." }, { status: 403 });
  }
  if (parsed.data.assignedToId) {
    const assignee = await prisma.user.findFirst({ where: { id: parsed.data.assignedToId, role: "SALES", isActive: true } });
    if (!assignee) return NextResponse.json({ message: "Assigned user must be an active Sales account." }, { status: 400 });
  }
  if (parsed.data.entityId) {
    const entity = await prisma.entity.findFirst({ where: { id: parsed.data.entityId, isActive: true } });
    if (!entity) return NextResponse.json({ message: "Entity not found or inactive." }, { status: 400 });
  }
  const updated = await prisma.activity.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status, visitedAt: parsed.data.status === "VISITED" ? new Date() : null } : {}),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      ...(parsed.data.assignedToId ? { assignedToId: parsed.data.assignedToId } : {}),
      ...(parsed.data.entityId ? { entityId: parsed.data.entityId } : {}),
      ...(parsed.data.visitDate ? { visitDate: parsed.data.visitDate } : {}),
    },
    include: { entity: true, assignedTo: { select: { id: true, name: true, email: true, phone: true, image: true } } },
  });
  return NextResponse.json({ data: updated });
}

export async function DELETE(_request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!canManageActivities(session.user.role)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const { id } = await context.params;
  const activity = await prisma.activity.findUnique({ where: { id }, select: { id: true } });
  if (!activity) return NextResponse.json({ message: "Activity not found" }, { status: 404 });
  await prisma.activity.delete({ where: { id } });
  return NextResponse.json({ message: "Activity deleted successfully." });
}
