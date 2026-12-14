import { z } from "zod";

const optionalPhone = z.preprocess(
  value => value === "" ? null : value,
  z.string().trim().max(25, "Phone number is too long.").nullable().optional(),
);

export const entityCreateSchema = z.object({
  name: z.string().trim().min(2).max(150),
  type: z.enum(["GOVERNMENT","COMPANY","EDUCATION","ORGANIZATION"]),
  segment: z.enum(["B2G","B2B"]),
  region: z.string().trim().min(2).max(100),
  address: z.string().trim().max(250).optional(),
  contactPhone: optionalPhone,
});
