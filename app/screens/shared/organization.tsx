import { useCallback, useRef, useState } from "react";
import { BackHandler, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../contexts/AuthContext";
import { OrganizationSwitcher, TeamAction as Action, TeamDirectoryPage, teamUI as ui, TeamRow, TeamAvatar, TeamStatus, TeamMeta, SharedMessage, sharedStyles } from "../../../components/shared/SharedUI";
import { Info } from "../../../components/profile/ProfileUI";
import { organizationApi } from "../../../services/sharedApi";
import type { OrganizationEntry, OrganizationJoinRequest, OrganizationPerson } from "../../../types/shared";

export default function OrganizationDetailsScreen({ organizationId, workspaceRoot = false }: { organizationId?: string; workspaceRoot?: boolean } = {}) {
  const { session } = useAuth(), account = session?.user.id;
  const params = useLocalSearchParams<{ organizationId: string }>();
  const org = organizationId ?? (typeof params.organizationId === "string" ? params.organizationId : "");
  const [entry, setEntry] = useState<OrganizationEntry>(), [view, setView] = useState<"details" | "requests" | "members">("details");
  const [requests, setRequests] = useState<OrganizationJoinRequest[]>([]), [members, setMembers] = useState<OrganizationPerson[]>([]);
  const [counts, setCounts] = useState<{ members?: number; teams?: number; pending?: number }>({});
  const [error, setError] = useState(""), [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [revision, setRevision] = useState(0);
  const sequence = useRef(0), lock = useRef(false);
  useFocusEffect(useCallback(() => {
    const subscription = BackHandler?.addEventListener("hardwareBackPress", () => {
      if (view === "details") return false;
      setView("details"); return true;
    });
    return () => subscription?.remove();
  }, [view]));
  useFocusEffect(useCallback(() => {
    // A decision or manual refresh advances this revision to reload server state.
    void revision;
    const stamp = ++sequence.current;
    setEntry(undefined); setRequests([]); setMembers([]); setCounts({}); setError(""); setLoading(true); setBusy(false);
    if (!account || !org) { setLoading(false); return; }
    void (async () => {
      try {
        const value = await organizationApi.detail(account, org);
        if (stamp !== sequence.current) return;
        setEntry(value);
        if (view === "requests") {
          const rows = await organizationApi.requests(account, org);
          if (stamp === sequence.current) setRequests(rows);
        } else if (view === "members") {
          const rows = await organizationApi.members(account, org);
          if (stamp === sequence.current) setMembers(rows);
        } else {
          const mayReview = value.membership.role === "owner" || (value.membership.role === "admin" && value.membership.permissions.includes("approve_join_requests"));
          const [directory, teams, pending] = await Promise.allSettled([
            organizationApi.members(account, org),
            organizationApi.teams(account, org),
            mayReview ? organizationApi.requests(account, org) : undefined,
          ]);
          if (stamp === sequence.current) setCounts({
            members: directory.status === "fulfilled" ? directory.value.length : undefined,
            teams: teams.status === "fulfilled" ? teams.value.length : undefined,
            pending: pending.status === "fulfilled" ? pending.value?.filter(row => row.status === "pending").length : undefined,
          });
        }
      } catch (failure) { if (stamp === sequence.current) setError(failure instanceof Error ? failure.message : "Could not load organization."); }
      finally { if (stamp === sequence.current) setLoading(false); }
    })();
    return () => { ++sequence.current; };
  }, [account, org, view, revision]));
  const decide = async (id: string, action: "approve" | "reject") => {
    if (!account || lock.current) return;
    const stamp = sequence.current; lock.current = true; setBusy(true); setError("");
    try {
      await organizationApi.decide(account, org, id, action);
      if (stamp === sequence.current) setRevision(value => value + 1);
    } catch (failure) { if (stamp === sequence.current) setError(failure instanceof Error ? failure.message : "Could not update join request."); }
    finally { lock.current = false; if (stamp === sequence.current) setBusy(false); }
  };
  const canApprove = entry?.membership.role === "owner" || (entry?.membership.role === "admin" && entry.membership.permissions.includes("approve_join_requests"));
  const reload = () => setRevision(value => value + 1);
  return <TeamDirectoryPage back={!workspaceRoot} title={view === "members" ? "Members & roles" : view === "requests" ? "Join Requests" : "Organization"} subtitle={view === "details" ? undefined : entry?.organization.name}>
    {workspaceRoot && view === "details" && <OrganizationSwitcher />}
    {view !== "details" && <Action label="Back to organization" icon="arrow-back" secondary onPress={() => setView("details")} />}
    {!!error && <SharedMessage message={error} retry={reload} />}
    {loading && <SharedMessage loading message="Loading organization…" />}
    {entry && <>
      {view === "details" && <View style={ui.card}>
        <View style={ui.row}><View style={ui.flex}><Text style={ui.heading}>{entry.organization.name}</Text></View><TeamStatus status={entry.membership.role} /></View>
        <View style={sharedStyles.row}>
          {counts.members !== undefined && <Text style={ui.subtitle}>{counts.members} {counts.members === 1 ? "member" : "members"}</Text>}
          {counts.teams !== undefined && <Text style={ui.subtitle}>{counts.teams} {counts.teams === 1 ? "team" : "teams"}</Text>}
        </View>
        {!!entry.organization.joinCode && <Info label="Join Code" value={entry.organization.joinCode} />}
      </View>}
      <View style={sharedStyles.list}>
        {canApprove && <TeamRow icon="person-add-outline" title="Join Requests" detail={counts.pending === undefined ? undefined : `${counts.pending} pending`} disabled={busy} onPress={() => setView("requests")} />}
        <TeamRow icon="people-outline" title="Members" detail="Roles and team assignments" disabled={busy} onPress={() => setView("members")} />
        <TeamRow icon="layers-outline" title="Teams" onPress={() => router.push({ pathname: "/screens/shared/teams", params: { organizationId: org } })} />
      </View>
    </>}
    {view === "requests" && canApprove && !loading && <>
      <Text style={ui.heading}>Approval history</Text>
      {!requests.length && <SharedMessage title="No join requests" message="New requests will appear here." />}
      {requests.map(request => <View key={request.id} style={ui.card}>
        <View style={ui.row}><TeamAvatar name={request.requester?.fullName} /><View style={ui.flex}>
          <Text style={ui.rowTitle}>{request.requester?.fullName || "Unavailable user"}</Text>
          {request.requester?.notivaId && <Text style={ui.subtitle}>{request.requester.notivaId}</Text>}
        </View><TeamStatus status={request.status} /></View>
        <TeamMeta label="Requested" value={new Date(request.requestedAt).toLocaleString()} />
        {request.actedAt && <><TeamMeta label="Acted by" value={request.actedBy?.fullName || "Unavailable user"} /><TeamMeta label="Acted at" value={new Date(request.actedAt).toLocaleString()} /></>}
        {request.status === "pending" && <View style={sharedStyles.row}><Action label="Approve" disabled={busy} onPress={() => void decide(request.id, "approve")} /><Action label="Reject" destructive disabled={busy} onPress={() => void decide(request.id, "reject")} /></View>}
      </View>)}
    </>}
    {view === "members" && !loading && <>
      <Text style={ui.heading}>Members</Text>
      {members.map(member => <View key={member.userId} style={ui.card}>
        <View style={ui.row}><TeamAvatar name={member.profile?.fullName} /><View style={ui.flex}>
          <Text style={ui.rowTitle}>{member.profile?.fullName || "Unavailable user"}</Text>
          {member.profile?.notivaId && <Text style={ui.subtitle}>{member.profile.notivaId}</Text>}
        </View><TeamStatus status={member.role} /></View>
        {member.joinedAt && <TeamMeta label="Joined" value={new Date(member.joinedAt).toLocaleString()} />}
        <View style={sharedStyles.row}>
          <Action label="View teams" accessibilityLabel={`View teams: ${member.profile?.fullName || member.userId}`} secondary onPress={() => router.push({ pathname: "/screens/shared/teams", params: { organizationId: org, userId: member.userId } })} />
          {entry?.membership.role === "owner" && member.role !== "owner" && <Action label="Manage role" accessibilityLabel={`Manage member: ${member.profile?.fullName || member.userId}`} secondary onPress={() => router.push({ pathname: "/screens/shared/member-role", params: { organizationId: org, userId: member.userId } })} />}
        </View>
      </View>)}
    </>}
    <Action label="Refresh" icon="refresh" secondary disabled={loading || busy} onPress={reload} />
  </TeamDirectoryPage>;
}
