import React from "react";
import { StyleSheet, Text, type TextProps } from "react-native";
import { BIAZINI_FONTS } from "@/theme/colors";

export type AppTextWeight = "regular" | "medium" | "semibold" | "bold" | "extrabold";

interface AppTextProps extends TextProps {
  weight?: AppTextWeight;
}

const FONT_MAP: Record<AppTextWeight, string> = {
  regular: BIAZINI_FONTS.regular,
  medium: BIAZINI_FONTS.medium,
  semibold: BIAZINI_FONTS.semibold,
  bold: BIAZINI_FONTS.bold,
  extrabold: BIAZINI_FONTS.extrabold,
};

export function AppText({ weight = "regular", style, ...rest }: AppTextProps) {
  return <Text {...rest} style={[styles.base, { fontFamily: FONT_MAP[weight] }, style]} />;
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
