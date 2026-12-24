import React, { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Art, Button, H1, Logo, T } from "../components/ui";
import { SEEN_INTRO } from "../lib/store";
import { color } from "../lib/theme";

const SLIDES = [
  { art: "hourglass", t: "Hold it before you cop it", p: "Drop any buy into Clutch. A timer starts and you see what it really costs in hours of grind. No cap." },
  { art: "vault", t: "Skip it. Stash it. Take the W.", p: "Every buy you skip counts toward your Stash and stacks coins. Lowkey a cheat code." },
  { art: "beach", t: "Stay above 75 or it's an L", p: "Dip under 75 and your rewards freeze. The squad is counting on you for the trip, fr." },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1, o = SLIDES[i];
  const done = async () => { await AsyncStorage.setItem(SEEN_INTRO, "1").catch(() => {}); router.replace("/auth"); };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 8 }}>
        <Logo />
        <Button small title="Skip" onPress={done} />
      </View>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Art name={o.art} rounded={32} style={{ width: "100%", maxWidth: 320, aspectRatio: 1 }} />
      </View>
      <View style={{ paddingHorizontal: 24, paddingBottom: 16, gap: 12 }}>
        <View style={{ flexDirection: "row", gap: 6 }} accessibilityLabel={`Step ${i + 1} of ${SLIDES.length}`}>
          {SLIDES.map((_, k) => <View key={k} style={{ height: 8, width: k === i ? 24 : 8, borderRadius: 8, backgroundColor: k === i ? color.fg : color.line }} />)}
        </View>
        <H1>{o.t}</H1>
        <T muted style={{ fontSize: 18, lineHeight: 25 }}>{o.p}</T>
        <Button kind="primary" title={last ? "Let's gooo" : "Next"} onPress={() => (last ? done() : setI(i + 1))} style={{ marginTop: 4 }} />
      </View>
    </SafeAreaView>
  );
}
