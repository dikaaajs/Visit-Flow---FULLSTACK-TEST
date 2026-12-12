import { describe, expect, it } from "vitest";
import { activityCreateSchema, activityFilterSchema } from "./activity";

describe("activity validation", () => {
  it("requires entity, assigned sales, and visit date", () => {
    expect(activityCreateSchema.safeParse({ entityId: "", assignedToId: "", visitDate: "" }).success).toBe(false);
    expect(activityCreateSchema.safeParse({ entityId: "entity-1", assignedToId: "sales-1", visitDate: null }).success).toBe(false);
  });

  it("accepts valid activity input", () => {
    expect(activityCreateSchema.safeParse({ entityId: "entity-1", assignedToId: "sales-1", visitDate: "2026-12-20" }).success).toBe(true);
  });

  it("rejects an inverted date range", () => {
    expect(activityFilterSchema.safeParse({ startDate: "2026-12-20", endDate: "2026-12-01" }).success).toBe(false);
  });
});
