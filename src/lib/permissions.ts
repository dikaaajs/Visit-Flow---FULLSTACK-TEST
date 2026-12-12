import type { Role } from "@prisma/client";

export function canManageUsers(role: Role) {
  return role === "ADMIN";
}

export function canManageActivities(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}

export function canViewActivity(role: Role, userId: string, assignedToId: string) {
  return role !== "SALES" || userId === assignedToId;
}

export function canUpdateActivity(role: Role, userId: string, assignedToId: string) {
  return role === "ADMIN" || role === "MANAGER" || (role === "SALES" && userId === assignedToId);
}
