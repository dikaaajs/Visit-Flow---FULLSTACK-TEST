import { describe, expect, it } from "vitest";
import { entityCreateSchema } from "./entity";

describe("entity validation", () => {
  it("accepts a government B2G entity", () => {
    expect(entityCreateSchema.safeParse({ name: "Dinas Contoh", type: "GOVERNMENT", segment: "B2G", region: "Bandung" }).success).toBe(true);
  });
  it("rejects invalid segment and short names", () => {
    expect(entityCreateSchema.safeParse({ name: "A", type: "COMPANY", segment: "B2C", region: "Bandung" }).success).toBe(false);
  });
});
