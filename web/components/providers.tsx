"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AmetistaProvider, Box, Main, type ThemeTokens } from "@opalacorp/ametista";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

/**
 * Golden Ratio / 60-30-10 color tokens derived from the Biazini Veiculos logo:
 * - 60% neutral light/dark surfaces (#ffffff / #f4f4f5)
 * - 30% deep black/graphite (#09090b / #18181b)
 * - 10% racing red accent for CTAs and highlights (#dc2626)
 */
const BIAZINI_THEME_TOKENS: ThemeTokens = {
  colorScheme: "light",
  background: "#ffffff",
  surface: "#ffffff",
  surfaceMuted: "#f4f4f5",
  foreground: "#09090b",
  muted: "#52525b",
  border: "#e4e4e7",
  primary: "#dc2626",
  primaryHover: "#b91c1c",
  primaryActive: "#991b1b",
  primaryFg: "#ffffff",
  secondary: "#18181b",
  secondaryHover: "#27272a",
  secondaryFg: "#ffffff",
  focus: "#dc2626",
};

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isShellPanel = pathname === "/admin" || pathname === "/vendedor";
  const isBackofficeRoute =
    (pathname?.startsWith("/admin") ?? false) || (pathname?.startsWith("/vendedor") ?? false);

  return (
    <AmetistaProvider skin="rubi" density="comfortable" tokens={BIAZINI_THEME_TOKENS}>
      <Box className="flex min-h-screen flex-col">
        {!isBackofficeRoute && <Header />}
        {isShellPanel ? (
          children
        ) : (
          <Main className="flex flex-1 flex-col">{children}</Main>
        )}
        {!isBackofficeRoute && <Footer />}
      </Box>
    </AmetistaProvider>
  );
}
