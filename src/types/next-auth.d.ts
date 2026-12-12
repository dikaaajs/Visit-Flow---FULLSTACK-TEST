import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "MANAGER" | "SALES";
    } & DefaultSession["user"];
  }

  interface User {
    role: "ADMIN" | "MANAGER" | "SALES";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    role?: "ADMIN" | "MANAGER" | "SALES";
    disabled?: boolean;
  }
}
