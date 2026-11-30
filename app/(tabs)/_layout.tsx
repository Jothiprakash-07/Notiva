import { Tabs, useSegments } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  Image,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const homeIcon = require("../../assets/icon/Nav/home.png");
const fileIcon = require("../../assets/icon/Nav/file-text.png");
const teamIcon = require("../../assets/icon/Nav/building-2.png");
const userIcon = require("../../assets/icon/Nav/user.png");

const ACTIVE_COLOR = "#4d3fe6";
const INACTIVE_COLOR = "#8b8f9c";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const { session } = useAuth();
  const workspace = ["team", "created", "teams", "organization"].includes(segments[segments.length - 1] ?? "");
  // Reserve the system area once, with a small baseline on inset-free phones.
  // Keep the icon/label area constant even when Android reports a larger inset.
  const bottomPadding = Math.max(insets.bottom, 6);

  return (
    <Tabs
      key={session?.sessionId ?? session?.user.id ?? "signed-out"}
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor:
          ACTIVE_COLOR,

        tabBarInactiveTintColor:
          INACTIVE_COLOR,

        tabBarHideOnKeyboard: true,
        tabBarLabelPosition: "below-icon",

        tabBarStyle: {
          height: (workspace ? 52 : 54) + bottomPadding,

          paddingTop: 6,

          paddingBottom: bottomPadding,

          backgroundColor:
            "#ffffff",

          borderTopWidth: 1,

          borderTopColor:
            "#eceaf7",

          elevation: workspace ? 0 : 8,

          shadowColor:
            "#171329",

          shadowOpacity: workspace ? 0 : 0.08,

          shadowRadius: 10,

          shadowOffset: {
            width: 0,
            height: -3,
          },
        },

        tabBarLabelStyle: {
          fontSize: 10,
          lineHeight: 12,
          fontWeight: "700",
          marginTop: 2,
        },

        tabBarIconStyle: {
          width: 34,
          height: 30,
        },

        tabBarItemStyle: {
          paddingVertical: 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <TabIcon
              source={homeIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="reminders"
        options={{
          title: "Reminders",
          href: workspace ? null : undefined,

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <TabIcon
              source={fileIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="analytics"
        options={{
          title: "Analytics",
          href: workspace ? null : undefined,

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
              <Ionicons name="stats-chart-outline" size={21} color={color} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="team"
        options={{
          title: workspace ? "Inbox" : "Team",

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <TabIcon
              source={teamIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          href: workspace ? null : undefined,

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <TabIcon
              source={userIcon}
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      {([
        ["created", "Created", "create-outline"],
        ["teams", "Teams", "people-outline"],
        ["organization", "Organization", "business-outline"],
      ] as const).map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{
        title, href: workspace ? undefined : null,
        tabBarIcon: ({ color, focused }) => <View style={[styles.iconWrap, focused && styles.iconWrapActive]}><Ionicons name={icon} size={21} color={color} /></View>,
      }} />)}
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}

function TabIcon({
  source,
  color,
  focused,
}: {
  source: any;
  color: string;
  focused: boolean;
}) {
  return (
    <View
      style={[
        styles.iconWrap,

        focused &&
          styles.iconWrapActive,
      ]}
    >
      <Image
        source={source}
        style={[
          styles.icon,
          {
            tintColor: color,
          },
        ]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 34,
    height: 30,

    borderRadius: 10,

    alignItems: "center",
    justifyContent: "center",
  },

  iconWrapActive: {
    backgroundColor: "#efedff",
  },

  icon: {
    width: 21,
    height: 21,
  },
});
