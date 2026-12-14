import { describe, expect, it } from "vitest";
import { profileUpdateSchema, userCreateSchema } from "./user";

describe("user validation", () => {
  it("requires a valid email, role, and strong-enough password for new users", () => {
    expect(userCreateSchema.safeParse({ name: "Rani Putri", email: "rani@example.test", password: "SafePass123", role: "SALES" }).success).toBe(true);
    expect(userCreateSchema.safeParse({ name: "Rani", email: "bad-email", password: "123", role: "ROOT" }).success).toBe(false);
  });
  it("validates profile details", () => {
    expect(profileUpdateSchema.safeParse({ name: "Rani Putri", email: "rani@example.test" }).success).toBe(true);
    expect(profileUpdateSchema.safeParse({ name: "R", email: "bad" }).success).toBe(false);
  });
});
