import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export function hapticSelection(): void {
  if (Platform.OS === "web") return;
  void Haptics.selectionAsync().catch(() => {});
}

export function hapticImpactLight(): void {
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function hapticSuccess(): void {
  if (Platform.OS === "web") return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function hapticWarning(): void {
  if (Platform.OS === "web") return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
}
