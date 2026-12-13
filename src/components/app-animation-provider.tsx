"use client";

import type { ReactNode } from "react";
import { AnimateUIProvider } from "@animate-ui/react/provider";

export function AppAnimationProvider({ children }: { children: ReactNode }) {
  return (
    <AnimateUIProvider tempo={0.9} reducedMotion="user">
      {children}
    </AnimateUIProvider>
  );
}
