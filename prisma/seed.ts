import { PrismaClient, Role, EntityType, Segment, ActivityStatus } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("VisitFlowDemo!2026", 12);
  const users = [
    { name: "Alya Putri", email: "admin@visitflow.demo", role: Role.ADMIN },
    { name: "Bima Pratama", email: "manager@visitflow.demo", role: Role.MANAGER },
    { name: "Citra Lestari", email: "sales1@visitflow.demo", role: Role.SALES },
    { name: "Daffa Ramadhan", email: "sales2@visitflow.demo", role: Role.SALES },
  ];
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role, isActive: true },
      create: { ...user, passwordHash },
    });
  }

  const entities = [
    { name: "Dinas Pendidikan Kota Bandung", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "Dinas Kesehatan Kota Bandung", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "Badan Perencanaan Pembangunan Daerah", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "PT Nusantara Digital", type: EntityType.COMPANY, segment: Segment.B2B, region: "Jakarta" },
    { name: "PT Teknologi Bersama", type: EntityType.COMPANY, segment: Segment.B2B, region: "Bandung" },
    { name: "Universitas Mandiri", type: EntityType.EDUCATION, segment: Segment.B2B, region: "Bandung" },
    { name: "Yayasan Cipta Generasi", type: EntityType.ORGANIZATION, segment: Segment.B2B, region: "Cimahi" },
  ];
  const entityIds: string[] = [];
  for (const entity of entities) {
    const saved = await prisma.entity.upsert({
      where: { name_type: { name: entity.name, type: entity.type } },
      update: { segment: entity.segment, region: entity.region, isActive: true },
      create: entity,
    });
    entityIds.push(saved.id);
  }

  const sales = await prisma.user.findUniqueOrThrow({ where: { email: "sales1@visitflow.demo" } });
  const manager = await prisma.user.findUniqueOrThrow({ where: { email: "manager@visitflow.demo" } });
  for (let index = 0; index < entityIds.length; index += 1) {
    await prisma.activity.upsert({
      where: { id: `demo-activity-${index + 1}` },
      update: {},
      create: {
        id: `demo-activity-${index + 1}`,
        entityId: entityIds[index],
        assignedToId: sales.id,
        createdById: manager.id,
        visitDate: new Date(Date.now() + (index - 2) * 86400000),
        status: index % 3 === 0 ? ActivityStatus.VISITED : ActivityStatus.NOT_VISITED,
        visitedAt: index % 3 === 0 ? new Date() : null,
      },
    });
  }
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
