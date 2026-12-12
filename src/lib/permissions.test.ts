import { describe, expect, it } from "vitest";
import { canManageActivities, canManageUsers, canUpdateActivity, canViewActivity } from "./permissions";

describe("role permissions", () => {
  it("allows only admins to manage users", () => {
    expect(canManageUsers("ADMIN")).toBe(true);
    expect(canManageUsers("MANAGER")).toBe(false);
    expect(canManageUsers("SALES")).toBe(false);
  });
  it("allows managers and admins to manage activities", () => {
    expect(canManageActivities("MANAGER")).toBe(true);
    expect(canManageActivities("ADMIN")).toBe(true);
    expect(canManageActivities("SALES")).toBe(false);
  });
  it("limits Sales to assigned activities", () => {
    expect(canViewActivity("SALES", "u1", "u1")).toBe(true);
    expect(canViewActivity("SALES", "u1", "u2")).toBe(false);
    expect(canUpdateActivity("SALES", "u1", "u2")).toBe(false);
    expect(canUpdateActivity("SALES", "u1", "u1")).toBe(true);
  });
  it("allows Admin and Manager to update any activity", () => {
    expect(canUpdateActivity("ADMIN", "admin", "sales-1")).toBe(true);
    expect(canUpdateActivity("MANAGER", "manager", "sales-1")).toBe(true);
  });
});
