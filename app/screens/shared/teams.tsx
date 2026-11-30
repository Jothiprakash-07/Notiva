import { useCallback, useRef, useState } from "react";
import { BackHandler, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../contexts/AuthContext";
import { OrganizationSwitcher, TeamAction as Action, TeamField as Field, TeamDirectoryPage, teamUI as ui, TeamRow, TeamAvatar, SharedMessage, sharedStyles } from "../../../components/shared/SharedUI";
import { organizationApi } from "../../../services/sharedApi";
import type { OrganizationEntry, OrganizationPerson, OrganizationTeam } from "../../../types/shared";

export default function TeamsScreen({ organizationId, workspaceRoot = false }: { organizationId?: string; workspaceRoot?: boolean } = {}) {
  const { session } = useAuth(), account = session?.user.id;
  const params = useLocalSearchParams<{ organizationId: string; userId?: string }>();
  const org = organizationId ?? (typeof params.organizationId === "string" ? params.organizationId : ""), user = typeof params.userId === "string" ? params.userId : "";
  const [entry, setEntry] = useState<OrganizationEntry>(), [teams, setTeams] = useState<OrganizationTeam[]>([]);
  const [people, setPeople] = useState<OrganizationPerson[]>([]), [teamMembers, setTeamMembers] = useState<{ userId: string; fullName?: string; notivaId?: string }[]>([]);
  const [selected, setSelected] = useState<OrganizationTeam>(), [name, setName] = useState("");
  const [creating, setCreating] = useState(false), [editing, setEditing] = useState(false), [confirmArchive, setConfirmArchive] = useState(false);
  const [error, setError] = useState(""), [message, setMessage] = useState(""), [busy, setBusy] = useState(false), [loading, setLoading] = useState(true), [revision, setRevision] = useState(0);
  const sequence = useRef(0), lock = useRef(false);
  useFocusEffect(useCallback(() => {
    const subscription = BackHandler?.addEventListener("hardwareBackPress", () => {
      if (editing || creating) { setEditing(false); setCreating(false); return true; }
      if (selected) { setSelected(undefined); setConfirmArchive(false); return true; }
      return false;
    });
    return () => subscription?.remove();
  }, [editing, creating, selected]));
  const can = (permission: string) => entry?.membership.role === "owner" || (entry?.membership.role === "admin" && entry.membership.permissions.includes(permission));
  useFocusEffect(useCallback(() => {
    void revision;
    const stamp = ++sequence.current;
    setLoading(true); setEntry(undefined); setTeams([]); setPeople([]); setTeamMembers([]); setError("");
    if (!account || !org) { setLoading(false); return; }
    void (async () => {
      try {
        const detail = await organizationApi.detail(account, org);
        const rows = user ? await organizationApi.memberTeams(account, org, user) : await organizationApi.teams(account, org);
        let directory: OrganizationPerson[] = [], links: typeof teamMembers = [];
        if (selected && !user) {
          links = await organizationApi.teamMembers(account, org, selected.id);
          if (detail.membership.role === "owner" || (detail.membership.role === "admin" && detail.membership.permissions.includes("assign_team_members"))) directory = await organizationApi.members(account, org);
        }
        if (stamp !== sequence.current) return;
        setEntry(detail); setTeams(rows); setPeople(directory); setTeamMembers(links);
      } catch (failure) { if (stamp === sequence.current) setError(failure instanceof Error ? failure.message : "Could not load teams."); }
      finally { if (stamp === sequence.current) setLoading(false); }
    })();
    return () => { ++sequence.current; };
  }, [account, org, user, selected, revision]));
  const mutate = async (operation: () => Promise<unknown>, success: string, close = false) => {
    if (lock.current || loading) return;
    const stamp = sequence.current; lock.current = true; setBusy(true); setError(""); setMessage("");
    try {
      await operation();
      if (stamp !== sequence.current) return;
      setMessage(success); setCreating(false); setEditing(false); setConfirmArchive(false);
      if (close) setSelected(undefined);
      setRevision(value => value + 1);
    } catch (failure) { if (stamp === sequence.current) setError(failure instanceof Error ? failure.message : "Could not update team."); }
    finally { lock.current = false; setBusy(false); }
  };
  const activeTeam = teams.find(team => team.id === selected?.id) ?? selected;
  const memberCount = (count: number) => `${count} ${count === 1 ? "member" : "members"}`;
  const reload = () => setRevision(value => value + 1);
  return <TeamDirectoryPage back={!workspaceRoot} title={user ? "Member teams" : activeTeam?.name ?? (creating ? "Create team" : "Teams")} subtitle={entry?.organization.name}>
    {workspaceRoot && !selected && !creating && <OrganizationSwitcher />}
    {loading && <SharedMessage loading message="Loading teams…" />}
    {!!error && <SharedMessage message={error} retry={reload} />}
    {!!message && <Text accessibilityRole="alert" style={ui.success}>{message}</Text>}
    {!selected && !creating && <>
      <View style={sharedStyles.row}>
        {!loading && <Text style={[ui.subtitle, ui.flex]}>{teams.length} {teams.length === 1 ? "team" : "teams"}</Text>}
        {!user && can("manage_teams") && <Action icon="add" label="Create Team" disabled={busy || loading} onPress={() => { setName(""); setCreating(true); setMessage(""); }} />}
      </View>
      {!loading && !error && !teams.length && <SharedMessage title="No active teams" message={user ? "This member has no assigned teams." : "Teams will appear here when they’re created."} />}
      {teams.map(team => <TeamRow key={team.id} icon="people-outline" title={team.name} detail={typeof team.memberCount === "number" ? memberCount(team.memberCount) : undefined} disabled={busy || loading} onPress={user ? undefined : () => { setSelected(team); setMessage(""); }} />)}
    </>}
    {(creating || editing) && can("manage_teams") && <View style={ui.card}>
      <Field label="Team name" value={name} onChangeText={setName} maxLength={100} editable={!busy} />
      <View style={sharedStyles.row}>
        <Action label={creating ? "Save team" : "Save changes"} disabled={!name.trim() || busy || loading} onPress={() => void mutate(() => creating ? organizationApi.createTeam(account!, org, name) : organizationApi.editTeam(account!, org, selected!.id, name), creating ? "Team created." : "Team updated.", true)} />
        <Action label="Cancel" secondary disabled={busy} onPress={() => { setCreating(false); setEditing(false); }} />
      </View>
    </View>}
    {selected && !editing && <>
      <View style={sharedStyles.row}>
        <Action label="Back to teams" icon="arrow-back" secondary disabled={busy} onPress={() => { setSelected(undefined); setConfirmArchive(false); }} />
        {can("manage_teams") && <Action label="Edit team" icon="create-outline" secondary disabled={busy || loading} onPress={() => { setName(selected.name); setEditing(true); }} />}
      </View>
      <View style={ui.card}>
        <Text style={ui.heading}>Members</Text>
        {!loading && <Text style={ui.subtitle}>{memberCount(teamMembers.length)}</Text>}
        {teamMembers.map(person => {
          const profile = people.find(row => row.userId === person.userId)?.profile;
          const name = person.fullName ?? profile?.fullName;
          const notivaId = person.notivaId ?? profile?.notivaId;
          return <View key={person.userId} style={ui.row}><TeamAvatar name={name} /><View style={ui.flex}>
            <Text style={ui.rowTitle}>{name || "Organization member"}</Text>{notivaId && <Text style={ui.subtitle}>{notivaId}</Text>}
          </View>{can("assign_team_members") && <Action label="Remove" accessibilityLabel={`Remove: ${notivaId || person.userId}`} secondary disabled={busy || loading}
            onPress={() => void mutate(() => organizationApi.removeTeamMember(account!, org, selected.id, person.userId), "Member removed from this team.")} />}</View>;
        })}
      </View>
      {can("assign_team_members") && <View style={ui.card}>
        <Text style={ui.heading}>Assign members</Text>
        {people.filter(person => !teamMembers.some(link => link.userId === person.userId)).map(person => <View key={person.userId} style={ui.row}>
          <TeamAvatar name={person.profile?.fullName} /><View style={ui.flex}><Text style={ui.rowTitle}>{person.profile?.fullName || "Organization member"}</Text>
            {person.profile?.notivaId && <Text style={ui.subtitle}>{person.profile.notivaId}</Text>}</View>
          <Action label="Assign" accessibilityLabel={`Assign: ${person.profile?.notivaId || person.userId}`} secondary disabled={busy || loading}
            onPress={() => void mutate(() => organizationApi.assignTeam(account!, org, selected.id, person.userId), "Member assigned.")} />
        </View>)}
      </View>}
      {can("manage_teams") && <Action label={confirmArchive ? "Confirm archive" : "Archive team"} destructive disabled={busy || loading} onPress={() => confirmArchive ? void mutate(() => organizationApi.archiveTeam(account!, org, selected.id), "Team archived.", true) : setConfirmArchive(true)} />}
    </>}
    <Action label="Refresh" icon="refresh" secondary disabled={busy || loading} onPress={reload} />
  </TeamDirectoryPage>;
}
