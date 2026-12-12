import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../auth";
import { prisma } from "@/lib/prisma";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { randomUUID } from "node:crypto";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxSize = 2 * 1024 * 1024;

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, context: Context) {
  const session = await auth();
  if (!session?.user || !session.user.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  if (id !== session.user.id) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "Image file is required" }, { status: 400 });
  if (!allowedTypes.includes(file.type) || file.size > maxSize || file.size === 0) return NextResponse.json({ message: "Use JPG, PNG, or WebP up to 2 MB" }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { id }, select: { imagePath: true } });
  if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
  const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
  const path = `avatars/${id}/${randomUUID()}.${extension}`;
  const supabase = createSupabaseAdminClient();
  const bucket = "profile-avatars";
  const bytes = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: file.type, upsert: false });
  if (uploadError) return NextResponse.json({ message: "Unable to upload avatar" }, { status: 500 });
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  await prisma.user.update({ where: { id }, data: { image: data.publicUrl, imagePath: path } });
  if (user.imagePath) await supabase.storage.from(bucket).remove([user.imagePath]);
  return NextResponse.json({ data: { image: data.publicUrl, imagePath: path } });
}
