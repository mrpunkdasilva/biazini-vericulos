import { Platform, type ViewStyle } from "react-native";

export const BIAZINI_COLORS = {
  // Brand
  primary: "#DC2626",
  primaryDark: "#B91C1C",
  primaryDeep: "#991B1B",
  primarySoft: "#FEF2F2",
  primaryBorder: "#FECACA",

  // Neutrals (zinc scale aligned with web)
  background: "#F4F4F5",
  surface: "#FFFFFF",
  surfaceMuted: "#FAFAFA",
  surfaceDark: "#09090B",
  surfaceDarkElevated: "#141417",
  surfaceDarkMuted: "#1E1E22",
  foreground: "#09090B",
  foregroundSecondary: "#3F3F46",
  foregroundInverse: "#FFFFFF",
  muted: "#52525B",
  mutedLight: "#A1A1AA",
  border: "#E4E4E7",
  borderSubtle: "#F0F0F2",
  borderDark: "#27272A",

  // Semantic
  success: "#16A34A",
  successDark: "#15803D",
  successSoft: "#DCFCE7",
  warning: "#D97706",
  warningDark: "#B45309",
  warningSoft: "#FEF3C7",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  info: "#2563EB",
  infoSoft: "#DBEAFE",
  whatsapp: "#16A34A",
  whatsappDark: "#15803D",
} as const;

export const BIAZINI_FONTS = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extrabold: "PlusJakartaSans_800ExtraBold",
} as const;

export const BIAZINI_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const BIAZINI_SHADOWS: Record<"card" | "elevated" | "floating", ViewStyle> = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#09090B",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
    },
    android: { elevation: 0 },
    default: {
      shadowColor: "#09090B",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
    },
  })!,
  elevated: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#09090B",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
    android: { elevation: 3 },
    default: {
      shadowColor: "#09090B",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
  })!,
  floating: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#09090B",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.16,
      shadowRadius: 16,
    },
    android: { elevation: 6 },
    default: {
      shadowColor: "#09090B",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.16,
      shadowRadius: 16,
    },
  })!,
};

export const BIAZINI_STORE_INFO = {
  name: "Biazini Veículos",
  legalName: "Biazini Comércio de Veículos, Motos e Caminhões Limitada",
  cnpj: "44.539.985/0001-01",
  address: "Rua Doutor Hamilton Prado, 801 — Centro, Franco da Rocha - SP",
  shortAddress: "Franco da Rocha · SP",
  hours: "Seg a Sex: 09h às 18h · Sábado: 09h às 14h",
  whatsappDisplay: "(11) 94189-5523",
  phoneDisplay: "(11) 4819-7611",
  phoneTel: "tel:+551148197611",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Rua+Doutor+Hamilton+Prado+801+Franco+da+Rocha+SP",
  rating: "4,8",
  reviewCount: "~58",
} as const;
