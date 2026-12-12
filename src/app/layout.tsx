import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Visit Flow | Visit Management",
  description: "A simple, role-aware visit management workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
