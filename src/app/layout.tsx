import type { Metadata } from "next";
import "./globals.css";
import { JetBrains_Mono, Merriweather } from "next/font/google";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { AppAnimationProvider } from "@/components/app-animation-provider";

const merriweatherHeading = Merriweather({ subsets: ["latin"], variable: "--font-heading" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Visit Flow | Visit Management",
  description: "A simple, role-aware visit management workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={cn("font-mono", jetbrainsMono.variable, merriweatherHeading.variable)}>
      <body>
        <AppAnimationProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </AppAnimationProvider>
      </body>
    </html>
  );
}
