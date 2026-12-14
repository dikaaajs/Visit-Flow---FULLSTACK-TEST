import { PrismaClient, Role, EntityType, Segment, ActivityStatus } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("VisitFlowDemo!2026", 12);
  const users = [
    {
      name: "Alya Putri",
      email: "admin@visitflow.demo",
      role: Role.ADMIN,
      phone: "+6281234500001",
      image: "https://i.pinimg.com/236x/1c/b9/b8/1cb9b83fcb0a701da6be485a2e369223.jpg",
    },
    {
      name: "Bima Pratama",
      email: "manager@visitflow.demo",
      role: Role.MANAGER,
      phone: "+6281234500002",
      image: "https://i.pinimg.com/736x/f5/f0/d0/f5f0d002c2d91c8415f1d9fdd49272ed.jpg",
    },
    {
      name: "Citra Lestari",
      email: "sales1@visitflow.demo",
      role: Role.SALES,
      phone: "+6281234500003",
      image: "https://i.pinimg.com/1200x/d5/9a/cb/d59acbded0fcf95a7d185b4b5fed8c71.jpg",
    },
    {
      name: "Daffa Ramadhan",
      email: "sales2@visitflow.demo",
      role: Role.SALES,
      phone: "+6281234500004",
      image: "https://i.pinimg.com/736x/39/6a/eb/396aeb4a0027dd1e42aacbd17c7fbba5.jpg",
    },
    {
      name: "Eka Saputra",
      email: "sales3@visitflow.demo",
      role: Role.SALES,
      phone: "+6281234500005",
      image: "https://i.pinimg.com/736x/c4/c0/03/c4c003506c0fb9c5b7f59cb1cbfc8a54.jpg",
    },
    {
      name: "Farah Nabila",
      email: "sales4@visitflow.demo",
      role: Role.SALES,
      phone: "+6281234500006",
      image: "https://i.pinimg.com/736x/94/ca/78/94ca78b57f8e42051ed51e1faaf37b57.jpg",
    },
    {
      name: "Gilang Prakoso",
      email: "sales5@visitflow.demo",
      role: Role.SALES,
      phone: "+6281234500007",
      image: "https://i.pinimg.com/736x/27/31/c2/2731c258bcd05893a49dce393453c13f.jpg",
    },
  ];
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        phone: user.phone,
        image: user.image,
        isActive: true,
      },
      create: { ...user, passwordHash },
    });
  }

  const entities = [
    { name: "Dinas Pendidikan Kota Bandung", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "Dinas Kesehatan Kota Bandung", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "Badan Perencanaan Pembangunan Daerah", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "Dinas Komunikasi dan Informatika Kota Cimahi", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Cimahi" },
    { name: "Sekretariat Daerah Kabupaten Bandung", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Soreang" },
    { name: "Dinas Perhubungan Kota Bandung", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "Dinas Sosial Kabupaten Sumedang", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Sumedang" },
    { name: "Badan Kepegawaian Daerah Jawa Barat", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "Kantor Kecamatan Coblong", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "UPT Pelayanan Terpadu Kota Bandung", type: EntityType.GOVERNMENT, segment: Segment.B2G, region: "Bandung" },
    { name: "PT Nusantara Digital", type: EntityType.COMPANY, segment: Segment.B2B, region: "Jakarta" },
    { name: "PT Teknologi Bersama", type: EntityType.COMPANY, segment: Segment.B2B, region: "Bandung" },
    { name: "Universitas Mandiri", type: EntityType.EDUCATION, segment: Segment.B2B, region: "Bandung" },
    { name: "Yayasan Cipta Generasi", type: EntityType.ORGANIZATION, segment: Segment.B2B, region: "Cimahi" },
    { name: "PT Solusi Data Indonesia", type: EntityType.COMPANY, segment: Segment.B2B, region: "Bandung" },
    { name: "PT Kreasi Teknologi Digital", type: EntityType.COMPANY, segment: Segment.B2B, region: "Jakarta" },
    { name: "Institut Teknologi Cendekia", type: EntityType.EDUCATION, segment: Segment.B2B, region: "Bandung" },
    { name: "Sekolah Tinggi Inovasi", type: EntityType.EDUCATION, segment: Segment.B2B, region: "Garut" },
    { name: "Koperasi Mitra Usaha", type: EntityType.ORGANIZATION, segment: Segment.B2B, region: "Sumedang" },
    { name: "PT Aplikasi Niaga", type: EntityType.COMPANY, segment: Segment.B2B, region: "Bekasi" },
  ];
  const savedEntities = [];
  for (const entity of entities) {
    const saved = await prisma.entity.upsert({ where: { name_type: { name: entity.name, type: entity.type } }, update: { segment: entity.segment, region: entity.region, isActive: true }, create: entity });
    savedEntities.push(saved);
  }

  const manager = await prisma.user.findUniqueOrThrow({ where: { email: "manager@visitflow.demo" } });
  const salesUsers = await prisma.user.findMany({ where: { role: Role.SALES }, orderBy: { email: "asc" } });
  for (let index = 0; index < 30; index += 1) {
    const entity = savedEntities[index % savedEntities.length];
    const assignee = salesUsers[index % salesUsers.length];
    const visitDate = new Date();
    visitDate.setDate(visitDate.getDate() + index - 10);
    const status = index % 4 === 0 ? ActivityStatus.VISITED : ActivityStatus.NOT_VISITED;
    await prisma.activity.upsert({
      where: { id: `demo-activity-${index + 1}` },
      update: { entityId: entity.id, assignedToId: assignee.id, createdById: manager.id, visitDate, status, visitedAt: status === ActivityStatus.VISITED ? visitDate : null },
      create: { id: `demo-activity-${index + 1}`, entityId: entity.id, assignedToId: assignee.id, createdById: manager.id, visitDate, status, visitedAt: status === ActivityStatus.VISITED ? visitDate : null },
    });
  }
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
