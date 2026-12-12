import { z } from "zod";

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z.string().min(8).max(72),
  role: z.enum(["ADMIN", "MANAGER", "SALES"]),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
});
