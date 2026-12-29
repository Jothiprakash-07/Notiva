import type { PropsWithChildren } from "react";
import { useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { purple, ui } from "../profile/ProfileUI";
import { statusColors } from "../../constants/itemColors";
import { useOrganization } from "../../contexts/OrganizationContext";
import { useAuth } from "../../contexts/AuthContext";
import type { OrganizationPerson, OrganizationTeam, SharedEntry, SharedTarget } from "../../types/shared";
import { completionSummary, sharedDisplayStatus } from "../../utils/sharedPermissions";
import { formatDate, formatTime } from "../../utils/dateFormat";
import { isSharedRecurring, repeatLabel } from "../../utils/sharedRecurrence";
export function SharedPage({ compact, title, subtitle, back = true, backToProfile = false, refreshing = false, onRefresh, children }: PropsWithChildren<{
  compact?: boolean; title: string; subtitle?: string; back?: boolean; backToProfile?: boolean; refreshing?: boolean; onRefresh?: () => void }>) {
  return <SafeAreaView edges={["top", "left", "right", ...(back ? ["bottom" as const] : [])]} style={styles.safe}>
    <View style={styles.header}><View style={[styles.headerInner, compact && { paddingVertical: 6 }]}>
      {back && <Pressable accessibilityRole="button" accessibilityLabel={backToProfile ? "Go back" : "Back to shared workspace"} onPress={() => router.canGoBack() ? router.back() : router.replace(backToProfile ? "/(tabs)/profile" : "/(tabs)/team")} style={[ui.back, compact && styles.formTarget]}><Ionicons name="arrow-back" size={22} color={purple} /></Pressable>}
      <View style={ui.flex}>
        <Text style={styles.eyebrow}>{subtitle || "Team workspace"}</Text>
        <Text accessibilityRole="header" style={[styles.title, compact && { fontSize: 23 }]}>{title}</Text>
      </View>
    </View></View>
    <KeyboardAvoidingView style={ui.flex} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, compact && { padding: 12, gap: 8 }]} refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={purple} /> : undefined}>{children}</ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
export function TeamDirectoryPage({ children, ...props }: PropsWithChildren<{ title: string; subtitle?: string; back?: boolean }>) {
  const { session, isLoading } = useAuth();
  return <SharedPage {...props} backToProfile>{isLoading ? <SharedMessage loading message="Loading workspace…" /> : session ? children :
    <View style={teamUI.card}><Text style={teamUI.heading}>Sign in to manage your profile</Text><TeamAction label="Sign In" onPress={() => router.replace("/screens/login/LoginScreen")} /></View>}
  </SharedPage>;
}
type IconName = keyof typeof Ionicons.glyphMap;
export function TeamIcon({ name }: { name: IconName }) {
  return <View style={styles.icon}><Ionicons name={name} size={19} color={purple} /></View>;
}
export function TeamAvatar({ name }: { name?: string | null }) {
  const initials = name?.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join("").toUpperCase();
  return initials ? <View style={styles.icon}><Text style={styles.eyebrow}>{initials}</Text></View> : <TeamIcon name="person-outline" />;
}
export function TeamMeta({ label, value }: { label: string; value: string }) {
  return <Text style={ui.subtitle}><Text style={ui.label}>{label}</Text>{"  "}{value}</Text>;
}
export function TeamAction({ compact, label, onPress, busy = false, disabled = false, destructive = false, secondary = false, icon, accessibilityLabel }: {
  compact?: boolean; label: string; onPress: () => void; busy?: boolean; disabled?: boolean; destructive?: boolean; secondary?: boolean; icon?: IconName; accessibilityLabel?: string;
}) {
  const color = destructive ? "#B43242" : secondary ? purple : "white";
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress}
    style={({ pressed }) => [styles.action, compact && { minHeight: 52 }, secondary && styles.secondary, destructive && ui.destructive, pressed && ui.pressed, (disabled || busy) && ui.disabled]}>
    {busy ? <ActivityIndicator color={color} /> : <>{icon && <Ionicons name={icon} color={color} size={17} />}<Text style={[ui.buttonText, styles.controlText, { color }]}>{label}</Text></>}
  </Pressable>;
}
export function TeamField({ compact, label, multiline, ...props }: TextInputProps & { label: string; compact?: boolean }) {
  return <View style={ui.field}><Text style={[ui.label, compact && teamUI.formLabel]}>{label}</Text>
    <TextInput {...props} accessibilityLabel={label} multiline={multiline} placeholderTextColor="#777184" style={[ui.inputWrap, styles.input, multiline && styles.multiline, compact && teamUI.formInput, compact && multiline && { minHeight: 90 }]} />
  </View>;
}
export function TeamStatus({ status }: { status: string }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ");
  const colors = statusColors[label as keyof typeof statusColors];
  return <View style={[styles.status, colors && { backgroundColor: colors.backgroundColor }]}><Text style={[styles.statusText, colors && { color: colors.color }]}>{label}</Text></View>;
}
export function TeamRow({ icon, title, detail, onPress, disabled = false }: { icon: IconName; title: string; detail?: string; onPress?: () => void; disabled?: boolean }) {
  const content = <><TeamIcon name={icon} /><View style={ui.flex}><Text style={teamUI.rowTitle}>{title}</Text>{!!detail && <Text style={ui.subtitle}>{detail}</Text>}</View>
    {onPress && <Ionicons name="chevron-forward" size={16} color={purple} />}</>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress} style={({ pressed }) => [teamUI.listRow, pressed && ui.pressed, disabled && ui.disabled]}>{content}</Pressable>
    : <View style={teamUI.listRow}>{content}</View>;
}
export function Choice({ compact, label, selected, onPress, disabled = false, segment = false }: { label: string; selected: boolean; onPress: () => void; disabled?: boolean; compact?: boolean; segment?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress} style={[styles.choice, compact && styles.formTarget, segment && styles.segment, selected && styles.selected, disabled && ui.disabled]}><Text style={[ui.rowTitle, styles.controlText, selected && { color: purple }]}>{label}</Text></Pressable>;
}
export function OrganizationSwitcher() {
  const { organizations, current, select } = useOrganization(), [open, setOpen] = useState(false);
  return <View style={styles.switcher}><Pressable accessibilityRole="button" accessibilityLabel="Switch organization" accessibilityState={{ expanded: open }} onPress={() => setOpen(value => !value)} style={teamUI.row}>
    <TeamIcon name="business-outline" /><View style={ui.flex}><Text style={teamUI.rowTitle}>{current?.organization.name ?? "Choose organization"}</Text><Text style={styles.role}>{current?.membership.role}</Text></View><Ionicons name={open ? "chevron-up" : "chevron-down"} size={16} color={purple} />
  </Pressable>{open && organizations.map(row => <Choice key={row.organization.id} label={`${row.organization.name} · ${row.membership.role}`} selected={row.organization.id === current?.organization.id}
    onPress={() => { setOpen(false); void select(row.organization.id); }} />)}</View>;
}
export function SharedMessage({ message, retry, loading, title }: { message: string; retry?: () => void; loading?: boolean; title?: string }) {
  return <View style={teamUI.card}><View style={teamUI.row}>{loading ? <ActivityIndicator color={purple} /> : <TeamIcon name={retry ? "information-circle-outline" : "file-tray-outline"} />}
    <View style={ui.flex}>{title && <Text style={teamUI.rowTitle}>{title}</Text>}<Text accessibilityRole="alert" style={ui.subtitle}>{message}</Text></View>
  </View>{retry && <TeamAction label="Retry" secondary onPress={retry} />}</View>;
}
export function scheduleLabel(entry: SharedEntry) {
  if (isSharedRecurring(entry) && !entry.occurrence) return "No occurrence today";
  const start = new Date(entry.occurrence?.startAt ?? entry.item.schedule.startAt);
  return `${formatDate(start, "shortYear")} · ${entry.item.schedule.allDay ? "All day" : formatTime(start)}`;
}
export function sharedTargetLabel(target: SharedTarget, people: OrganizationPerson[], teams: OrganizationTeam[]) {
  if (target.targetType === "organization") return "Entire organization · snapshot";
  if (target.targetType === "team") return teams.find(team => team.id === target.targetId)?.name ?? "Selected team";
  return people.find(person => person.userId === target.targetId)?.profile?.fullName ?? "Selected employee";
}
export const sharedTypeIcons = { reminder: "notifications-outline", task: "checkbox-outline", event: "calendar-outline" } as const;
export function SharedCard({ entry, people = [], teams = [], organization, onPress, management = false }: { entry: SharedEntry; people?: OrganizationPerson[]; teams?: OrganizationTeam[]; organization?: string; onPress: () => void; management?: boolean }) {
  const summary = completionSummary(entry), status = management ? entry.item.status : sharedDisplayStatus(entry);
  const count = entry.recipientCount ?? summary?.total;
  const creator = people.find(row => row.userId === entry.item.createdByUserId)?.profile?.fullName;
  const completedBy = people.find(row => row.userId === entry.item.completedByUserId)?.profile?.fullName;
  return <Pressable accessibilityRole="button" accessibilityLabel={`Open shared ${entry.item.type}: ${entry.item.title}`} onPress={onPress} style={({ pressed }) => [teamUI.card, styles.cardRow, pressed && ui.pressed]}>
    <TeamIcon name={sharedTypeIcons[entry.item.type]} />
    <View style={[ui.flex, styles.cardBody]}>
      <View style={styles.cardHeading}><Text style={styles.eyebrow}>SHARED {entry.item.type.toUpperCase()}</Text><TeamStatus status={status} /></View>
      <Text style={teamUI.rowTitle}>{entry.item.title}</Text>
      <Text style={ui.subtitle}>{scheduleLabel(entry)}{isSharedRecurring(entry) ? ` · ${repeatLabel(entry.item.recurrence?.repeat)}` : ""}</Text>
      {management && Array.isArray(entry.targets) && entry.targets.length > 0 && <Text style={ui.subtitle}>{entry.targets.map(target => sharedTargetLabel(target, people, teams)).join(" + ")}</Text>}
      {!management && organization && <Text style={ui.subtitle}>{organization}{creator ? ` · Created by ${creator}` : ""}</Text>}
      {entry.pendingOccurrenceActions?.length ? <Text style={ui.subtitle}>Response pending sync</Text> : null}
      {entry.item.type === "task" && <Text style={ui.subtitle}>{entry.item.completionMode === "collective" ? "Any one recipient · " : "Individual · "}{summary?.label ?? (entry.item.status === "completed" ? "Completed" : "Waiting")}</Text>}
      {count !== undefined && <Text style={ui.subtitle}>{count} {count === 1 ? "recipient" : "recipients"}</Text>}
      {completedBy && <Text style={ui.success}>Completed by {completedBy}</Text>}
    </View>
  </Pressable>;
}
export const sharedStyles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" },
  segments: { flexDirection: "row", flexWrap: "wrap", gap: 3, padding: 3, backgroundColor: "#F0EDFF", borderRadius: 14 },
  list: { gap: 8 },
});
export const teamUI = {
  ...ui,
  ...StyleSheet.create({
    formCard: { padding: 12, gap: 6 },
    formLabel: { fontSize: 14 },
    formInput: { minHeight: 48, fontSize: 16 },
    formRow: { minHeight: 48, flexWrap: "wrap" },
    card: { padding: 14, gap: 8, borderRadius: 16, backgroundColor: "white", borderWidth: 1, borderColor: "#E9E5F0" },
    rowTitle: { fontSize: 16, fontWeight: "700", color: "#302A40", flexShrink: 1 },
    row: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
    listRow: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 56, padding: 10, borderRadius: 14, backgroundColor: "white", borderWidth: 1, borderColor: "#E9E5F0" },
  }),
};
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F7F7FC" },
  header: { backgroundColor: "white", borderBottomWidth: 1, borderBottomColor: "#E9E5F0" },
  headerInner: { flexDirection: "row", gap: 8, alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, maxWidth: 720, width: "100%", alignSelf: "center" },
  title: { fontSize: 28, color: "#171329", fontWeight: "800" },
  eyebrow: { fontSize: 12, color: purple, fontWeight: "700", flexShrink: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 28, maxWidth: 720, width: "100%", alignSelf: "center" },
  switcher: { borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, gap: 6, backgroundColor: "white", borderWidth: 1, borderColor: "#E9E5F0" },
  role: { ...ui.subtitle, marginTop: 0, textTransform: "capitalize" },
  icon: { ...ui.icon, width: 36, height: 36, borderRadius: 11 },
  action: { flexDirection: "row", flexWrap: "wrap", gap: 6, alignSelf: "flex-start", maxWidth: "100%", justifyContent: "center", alignItems: "center", minHeight: 44, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 11, backgroundColor: purple },
  secondary: { backgroundColor: "#F0EDFF" },
  controlText: { fontSize: 13, flexShrink: 1, textAlign: "center" },
  input: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 8, color: "#171329", fontSize: 14 },
  multiline: { minHeight: 60, textAlignVertical: "top" },
  formTarget: { minWidth: 48, minHeight: 48, paddingHorizontal: 8 },
  choice: { minHeight: 44, maxWidth: "100%", justifyContent: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: "#E7E2F3", backgroundColor: "#FBFAFE" },
  segment: { flexGrow: 1, borderColor: "transparent", backgroundColor: "transparent" },
  selected: { backgroundColor: "#EFEDFF", borderColor: purple },
  cardRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardBody: { gap: 2 },
  cardHeading: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 4, alignItems: "center" },
  status: { alignSelf: "flex-start", flexShrink: 1, minHeight: 28, justifyContent: "center", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, backgroundColor: "#F0EDFF" },
  statusText: { fontSize: 12, fontWeight: "700", color: "#6F6582" },
});
