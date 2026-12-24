// Screen chrome shared by the tabs: safe area, top bar with logo / title, alerts and profile.
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Avatar, Icon, Logo, Pill, T, useToast } from "./ui";
import { I } from "../lib/art";
import { useClutch } from "../lib/store";
import { H, avatarFor, stats } from "../lib/logic";
import { color } from "../lib/theme";

export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

export function TopBar({ title, right }) {
  const { d, store, mode } = useClutch();
  const toast = useToast();
  const soon = stats(d, store.uid()).open.filter(i => i.ends - Date.now() < 6 * H).length;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8, minHeight: 56 }}>
      {title ? <T weight="semibold" style={{ fontSize: 17 }}>{title}</T> : <Logo />}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {right}
        {mode === "demo" ? <Pill bg={color.lime}>Demo</Pill> : null}
        {title ? null : (
          <Pressable accessibilityRole="button" accessibilityLabel="Alerts" hitSlop={6}
            onPress={() => toast(soon ? `${soon} ${soon === 1 ? "hold ends" : "holds end"} in the next 6 hours. Stay strong.` : "No holds ending soon. You're good.")}
            style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: color.line, alignItems: "center", justifyContent: "center" }}>
            <Icon xml={I.bell} size={18} />
          </Pressable>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel="Your profile" onPress={() => router.push("/profile")} hitSlop={6}>
          <Avatar who={avatarFor(store.uid(), mode === "demo" ? "aarav" : null)} size={40} />
        </Pressable>
      </View>
    </View>
  );
}

export function Screen({ title, right, children, scroll = true }) {
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: color.bg }}>
      <TopBar title={title} right={right} />
      {scroll
        ? <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        : <View style={{ flex: 1, paddingHorizontal: 20 }}>{children}</View>}
    </SafeAreaView>
  );
}
