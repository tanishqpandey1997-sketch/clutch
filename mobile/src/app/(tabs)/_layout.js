import React from "react";
import { Pressable, View } from "react-native";
import { Redirect, Tabs } from "expo-router";
import * as Haptics from "expo-haptics";
import { Icon, T } from "../../components/ui";
import { I } from "../../lib/art";
import { useClutch } from "../../lib/store";
import { stats } from "../../lib/logic";
import { color } from "../../lib/theme";

const META = { home: ["Home", I.home], hold: ["On hold", I.hold], add: ["", I.plus], squad: ["Squad", I.squad], rewards: ["Rewards", I.gift] };

function ClutchTabBar({ state, navigateToTab, insets }) {
  const { d, store } = useClutch();
  const open = stats(d, store.uid()).open.length;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.bg, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 10), paddingHorizontal: 8 }}>
      {state.routes.map((r, i) => {
        const [label, icon] = META[r.name] || [r.name, I.home];
        const active = state.index === i;
        const go = () => { Haptics.selectionAsync().catch(() => {}); navigateToTab(r.key); };
        if (r.name === "add") return (
          <View key={r.key} style={{ flex: 1, alignItems: "center" }}>
            <Pressable onPress={go} accessibilityRole="button" accessibilityLabel="Put a buy on hold"
              style={({ pressed }) => ({ width: 56, height: 56, borderRadius: 28, backgroundColor: color.indigo, alignItems: "center", justifyContent: "center", marginTop: -22, shadowColor: color.indigo, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 6, transform: [{ scale: pressed ? 0.94 : 1 }] })}>
              <Icon xml={icon} size={26} tint={color.paper} />
            </Pressable>
          </View>
        );
        return (
          <Pressable key={r.key} onPress={go} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={label + (r.name === "hold" && open ? `, ${open} waiting` : "")}
            style={{ flex: 1, alignItems: "center", gap: 2, paddingVertical: 6, minHeight: 48 }}>
            <View>
              <Icon xml={icon} size={22} tint={active ? color.fg : color.muted} />
              {r.name === "hold" && open ? (
                <View style={{ position: "absolute", top: -4, right: -10, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: color.orange, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 }}>
                  <T weight="semibold" style={{ fontSize: 10, lineHeight: 12 }}>{open}</T>
                </View>
              ) : null}
            </View>
            <T weight={active ? "semibold" : "regular"} style={{ fontSize: 11, lineHeight: 14, color: active ? color.fg : color.muted }}>{label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { d, mode } = useClutch();
  if (mode === "live" && d.ready && !d.user) return <Redirect href="/auth" />;
  if (mode === "live" && d.ready && d.user && !d.profile) return <Redirect href="/setup" />;
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }} tabBar={p => <ClutchTabBar {...p} />}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="hold" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="squad" />
      <Tabs.Screen name="rewards" />
    </Tabs>
  );
}
