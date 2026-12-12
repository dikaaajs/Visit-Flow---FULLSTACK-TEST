import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session=await auth();
  if(!session?.user) return NextResponse.json({message:"Unauthorized"},{status:401});
  const where=session.user.role==="SALES"?{assignedToId:session.user.id}:{};
  const [total,visited,notVisited,b2g,b2b]=await Promise.all([
    prisma.activity.count({where}),
    prisma.activity.count({where:{...where,status:"VISITED"}}),
    prisma.activity.count({where:{...where,status:"NOT_VISITED"}}),
    prisma.activity.count({where:{...where,entity:{segment:"B2G"}}}),
    prisma.activity.count({where:{...where,entity:{segment:"B2B"}}}),
  ]);
  return NextResponse.json({data:{total,visited,notVisited,b2g,b2b}});
}
