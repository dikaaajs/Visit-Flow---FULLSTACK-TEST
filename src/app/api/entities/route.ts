import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const entities = await prisma.entity.findMany({ where: { isActive: true }, orderBy: [{ name: "asc" }, { type: "asc" }], select: { id: true, name: true, type: true, segment: true, region: true } });
  return NextResponse.json({ data: entities });
}
