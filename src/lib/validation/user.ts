import { z } from "zod";

const optionalPhone = z.preprocess(
  value => value === "" ? null : value,
  z.string().trim().max(25, "Phone number is too long.").nullable().optional(),
);

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z.string().min(8).max(72),
  role: z.enum(["ADMIN", "MANAGER", "SALES"]),
  phone: optionalPhone,
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  phone: optionalPhone,
});
