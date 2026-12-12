import { z } from "zod";

export const activityCreateSchema = z.object({
  entityId: z.string().min(1, "Entity wajib dipilih."),
  assignedToId: z.string().min(1, "Sales wajib ditugaskan."),
  visitDate: z.preprocess(value => value === null || value === "" ? undefined : value, z.coerce.date()),
  notes: z.string().max(1000).optional(),
});

export const activityFilterSchema = z.object({
  search: z.string().trim().optional(),
  segment: z.enum(["B2G", "B2B"]).optional(),
  status: z.enum(["NOT_VISITED", "VISITED"]).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
}).refine((value) => !value.startDate || !value.endDate || value.startDate <= value.endDate, {
  message: "Tanggal awal tidak boleh melewati tanggal akhir.",
  path: ["endDate"],
});
