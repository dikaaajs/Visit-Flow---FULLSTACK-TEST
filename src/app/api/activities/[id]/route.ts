import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@/lib/prisma";
import { canUpdateActivity } from "@/lib/permissions";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const activity = await prisma.activity.findUnique({ where: { id }, select: { id: true, assignedToId: true, status: true } });
  if (!activity) return NextResponse.json({ message: "Activity not found" }, { status: 404 });
  if (!canUpdateActivity(session.user.role, session.user.id, activity.assignedToId)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => null) as { status?: unknown; notes?: unknown } | null;
  if (!body || (body.status !== "VISITED" && body.status !== "NOT_VISITED")) return NextResponse.json({ message: "Status must be VISITED or NOT_VISITED" }, { status: 400 });
  const updated = await prisma.activity.update({
    where: { id },
    data: { status: body.status, visitedAt: body.status === "VISITED" ? new Date() : null, ...(typeof body.notes === "string" ? { notes: body.notes.slice(0, 1000) } : {}) },
    include: { entity: true, assignedTo: { select: { id: true, name: true, email: true, image: true } } },
  });
  return NextResponse.json({ data: updated });
}
