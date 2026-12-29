import { Pressable, StyleSheet, Text, View, type PressableProps } from "react-native";

const alertLabels: Record<number, string> = {
  0: "None", 5: "5 min", 10: "10 min", 15: "15 min", 30: "30 min",
  60: "1 hr", 1440: "1 day", 2880: "2 days", 10080: "1 week",
};

export function shortAlertLabel(minutes: number) {
  return alertLabels[minutes] ?? minutes + " min";
}

type Props = Pick<PressableProps, "onPress" | "disabled" | "accessibilityRole" | "accessibilityState" | "accessibilityLabel"> & {
  label: string;
  selected?: boolean;
  shared?: boolean;
  priorityColor?: { backgroundColor: string; color: string };
};

export function FormChip({ label, selected, shared, priorityColor, ...props }: Props) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityState={shared ? { selected, disabled: !!props.disabled } : undefined}
      {...props}
      style={[styles.target, props.disabled && styles.disabled]}
    >
      <View style={[
        styles.face,
        shared && styles.shared,
        selected && (shared ? styles.sharedActive : styles.active),
        priorityColor && { backgroundColor: priorityColor.backgroundColor, borderColor: priorityColor.color },
      ]}>
        <Text style={[
          styles.label,
          shared && !selected && styles.sharedLabel,
          selected && !shared && styles.activeLabel,
          priorityColor && { color: priorityColor.color },
        ]}>{label}</Text>
      </View>
    </Pressable>
  );
}

export const chipRow = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", columnGap: 6, alignItems: "center" },
}).row;

const styles = StyleSheet.create({
  target: { minWidth: 48, minHeight: 48, maxWidth: "100%", justifyContent: "center" },
  face: {
    minHeight: 36, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10,
    borderWidth: 1, borderColor: "#cfcaff", backgroundColor: "#ffffff",
    justifyContent: "center", alignItems: "center",
  },
  label: { fontSize: 13, lineHeight: 18, fontWeight: "500", textAlign: "center", color: "#4d3fe6" },
  active: { backgroundColor: "#4d3fe6", borderColor: "#4d3fe6" },
  activeLabel: { color: "#ffffff" },
  shared: { backgroundColor: "#FBFAFE", borderColor: "#E7E2F3" },
  sharedLabel: { color: "#302A40" },
  sharedActive: { backgroundColor: "#EFEDFF", borderColor: "#4d3fe6" },
  disabled: { opacity: 0.5 },
});
