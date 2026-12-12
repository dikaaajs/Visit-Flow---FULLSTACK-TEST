import { NextRequest, NextResponse } from "next/server";
import { compare, hash } from "bcryptjs";
import { auth } from "../../../../../../auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(72),
});

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (id !== session.user.id) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Password must contain at least 8 characters." }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { id }, select: { passwordHash: true } });
  if (!user || !(await compare(parsed.data.currentPassword, user.passwordHash))) {
    return NextResponse.json({ message: "Current password is incorrect." }, { status: 400 });
  }
  await prisma.user.update({ where: { id }, data: { passwordHash: await hash(parsed.data.newPassword, 12) } });
  return NextResponse.json({ message: "Password updated successfully." });
}
