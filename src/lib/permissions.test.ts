import { describe, expect, it } from "vitest";
import {
  canManageActivities,
  canManageUsers,
  canUpdateActivity,
  canViewActivity,
} from "./permissions";

describe("role-based business rules", () => {
  describe("canManageUsers", () => {
    it("allows ADMIN to manage user accounts", () => {
      expect(canManageUsers("ADMIN")).toBe(true);
    });

    it("denies user management to MANAGER and SALES", () => {
      expect(canManageUsers("MANAGER")).toBe(false);
      expect(canManageUsers("SALES")).toBe(false);
    });
  });

  describe("canManageActivities", () => {
    it("allows ADMIN and MANAGER to manage activities", () => {
      expect(canManageActivities("ADMIN")).toBe(true);
      expect(canManageActivities("MANAGER")).toBe(true);
    });

    it("denies activity management to SALES", () => {
      expect(canManageActivities("SALES")).toBe(false);
    });
  });

  describe("canViewActivity", () => {
    it("allows ADMIN and MANAGER to view activities assigned to any user", () => {
      expect(canViewActivity("ADMIN", "admin-1", "sales-1")).toBe(true);
      expect(canViewActivity("MANAGER", "manager-1", "sales-1")).toBe(true);
    });

    it("allows SALES to view an activity assigned to themselves", () => {
      expect(canViewActivity("SALES", "sales-1", "sales-1")).toBe(true);
    });

    it("denies SALES access to another user's activity", () => {
      expect(canViewActivity("SALES", "sales-1", "sales-2")).toBe(false);
    });
  });

  describe("canUpdateActivity", () => {
    it("allows ADMIN and MANAGER to update any activity", () => {
      expect(canUpdateActivity("ADMIN", "admin-1", "sales-1")).toBe(true);
      expect(canUpdateActivity("MANAGER", "manager-1", "sales-1")).toBe(true);
    });

    it("allows SALES to update their own assigned activity", () => {
      expect(canUpdateActivity("SALES", "sales-1", "sales-1")).toBe(true);
    });

    it("denies SALES from updating another user's activity", () => {
      expect(canUpdateActivity("SALES", "sales-1", "sales-2")).toBe(false);
    });
  });
});
