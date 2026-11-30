import { useCallback, useEffect, useState } from "react";
import { Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { useOrganization } from "../../contexts/OrganizationContext";
import { SharedPage, OrganizationSwitcher, SharedMessage, SharedCard, Choice, sharedStyles, TeamAction as Action, teamUI as ui } from "./SharedUI";
import { canCreateSharedItem, hasOrganizationPermission, sharedDisplayStatus } from "../../utils/sharedPermissions";
import { loadSharedList, sharedErrorMessage } from "../../services/sharedWorkspace";
import { organizationApi } from "../../services/sharedApi";
import type { OrganizationPerson, OrganizationTeam, SharedEntry, SharedView } from "../../types/shared";
import TeamsScreen from "../../app/screens/shared/teams";
import OrganizationDetailsScreen from "../../app/screens/shared/organization";
import { deriveSharedOccurrence, isSharedRecurring } from "../../utils/sharedRecurrence";
export default function SharedWorkspace({ section = "inbox" }: { section?: "inbox" | "created" | "teams" | "organization" }) {
  const { session } = useAuth(), workspace = useOrganization(), account = session?.user.id;
  const { refresh } = workspace;
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  if (workspace.current && (section === "teams" || section === "organization")) {
    const Screen = section === "teams" ? TeamsScreen : OrganizationDetailsScreen;
    return <Screen key={account + ":" + workspace.current.organization.id} organizationId={workspace.current.organization.id} workspaceRoot />;
  }
  return <SharedPage title={section === "created" ? "Created" : section === "teams" ? "Teams" : section === "organization" ? "Organization" : "Inbox"} back={false} refreshing={workspace.loading} onRefresh={() => { void workspace.refresh(); }}>
    {workspace.error && <SharedMessage message={workspace.error} retry={() => { void workspace.refresh(); }} />}
    {workspace.organizations.length > 0 && <OrganizationSwitcher />}
    {!workspace.current ? <SharedMessage loading={workspace.loading} title={workspace.loading ? undefined : "No active organizations"} message={workspace.loading ? "Loading organizations…" : "Create an organization or join one to start sharing."} /> :
      account && <WorkspaceLists key={`${account}:${workspace.current.organization.id}`} account={account} org={workspace.current.organization.id} initialView={section === "created" ? "created" : "inbox"} />}
    <View style={sharedStyles.row}>
      <Action label="Create Organization" secondary onPress={() => router.push("/screens/shared/create-organization")} />
      <Action label="Join Organization" secondary onPress={() => router.push("/screens/profile/JoinOrganizationScreen")} />
      {workspace.current && <Action label="Open Organization" secondary onPress={() => router.push({ pathname: "/screens/shared/organization", params: { organizationId: workspace.current!.organization.id } })} />}
    </View>
  </SharedPage>;
}
function WorkspaceLists({ account, org, initialView }: { account: string; org: string; initialView: "inbox" | "created" }) {
  const workspace = useOrganization(), [view, setView] = useState<SharedView>(initialView), [filter, setFilter] = useState("active");
  const [entries, setEntries] = useState<SharedEntry[]>([]), [people, setPeople] = useState<OrganizationPerson[]>([]);
  const [teams, setTeams] = useState<OrganizationTeam[]>([]);
  const [loading, setLoading] = useState(true), [error, setError] = useState(""), [cached, setCached] = useState(false);
  const role = workspace.current?.membership.role;
  const version = workspace.version;
  const manage = hasOrganizationPermission(workspace.current, "edit_shared_items");
  useEffect(() => { if (view === "management" && !manage) { setView("inbox"); setEntries([]); } }, [view, manage]);
  useEffect(() => {
    let active = true; setLoading(true); setError("");
    void loadSharedList(account, org, view).then(result => { if (active) { setEntries(result.entries); setCached(result.cached); } }).catch(error => { if (active) setError(sharedErrorMessage(error)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [account, org, view, workspace.version]);
  useEffect(() => { let active = true; void organizationApi.members(account, org).then(rows => { if (active) setPeople(rows); }).catch(() => {}); return () => { active = false; }; }, [account, org]);
  useEffect(() => {
    if (view === "inbox" || role === "member") return;
    let active = true;
    void organizationApi.teams(account, org).then(rows => { if (active) setTeams(rows); }).catch(() => {});
    return () => { active = false; };
  }, [account, org, view, role, version]);
  const values = entries.map(entry => deriveSharedOccurrence(entry, entry.pendingOccurrenceActions)).filter(entry => {
    if (view === "inbox" && isSharedRecurring(entry) && !entry.occurrence && entry.item.status === "active") return false;
    const status = view === "inbox" || isSharedRecurring(entry) ? sharedDisplayStatus(entry) : entry.item.status;
    return filter === "all" || (filter === "active" ? !["completed", "cancelled"].includes(status) : status === filter);
  });
  return <>
    <View style={sharedStyles.row}>
      {canCreateSharedItem(workspace.current) && <Action icon="add" label="Create shared item" disabled={!workspace.fresh} onPress={() => router.push({ pathname: "/screens/shared/create", params: { organizationId: org } })} />}
      {manage && <Choice label="Manage" selected={view === "management"} onPress={() => { setFilter("active"); setView(view === "management" ? initialView : "management"); }} />}
      {initialView === "inbox" && <Action label="Created by Me" secondary onPress={() => router.navigate("/(tabs)/created")} />}
    </View>
    <View style={sharedStyles.segments}>{["active", "completed", view === "inbox" ? "all" : "cancelled"].map(value => <Choice segment key={value} label={value[0].toUpperCase() + value.slice(1)} selected={filter === value} onPress={() => setFilter(value)} />)}</View>
    {cached && <Text style={ui.subtitle}>Saved snapshot · reconnect to refresh. Opened saved details are read-only.</Text>}
    {loading && !entries.length ? <SharedMessage message="Loading shared items…" loading /> : error ? <SharedMessage title="Couldn’t load shared items" message={error} retry={() => { void workspace.refresh(); }} /> : values.length ? <View style={sharedStyles.list}>{values.map(entry =>
      <SharedCard key={entry.item.id} entry={entry} people={people} teams={teams} organization={workspace.current?.organization.name} management={view !== "inbox"} onPress={() => router.push({ pathname: "/screens/shared/item", params: { organizationId: org, id: entry.item.id } })} />)}</View> :
      <SharedMessage title={view === "created" ? "No created items" : "Inbox is empty"} message={view === "created" ? "No created items in this filter." : "No shared items in this filter."} />}
    {entries.length >= (view === "inbox" ? 200 : 50) && <Text style={ui.subtitle}>Showing the {view === "inbox" ? 200 : 50} most recent items.</Text>}
  </>;
}
