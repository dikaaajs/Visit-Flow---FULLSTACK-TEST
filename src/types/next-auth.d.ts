import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "MANAGER" | "SALES";
      phone: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: "ADMIN" | "MANAGER" | "SALES";
    phone?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    role?: "ADMIN" | "MANAGER" | "SALES";
    disabled?: boolean;
    phone?: string | null;
  }
}
