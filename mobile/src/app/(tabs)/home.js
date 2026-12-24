import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Art, Card, Eyebrow, Glyph, H2, Meter, Panel, Pill, T, useToast } from "../../components/ui";
import { Screen, useNow } from "../../components/Screen";
import { useClutch } from "../../lib/store";
import { BONUS, countdown, inr, left, needed, stats } from "../../lib/logic";
import { color, font } from "../../lib/theme";

export default function Home() {
  const { d, store } = useClutch();
  const toast = useToast();
  useNow(1000);
  if (!d.profile) return null;
  const st = stats(d, store.uid()), n = needed(st);
  const recent = [
    ...d.items.filter(i => i.state).map(i => ({ at: i.decidedAt, t: i.state === "skip" ? `Skipped ${i.name}` : `Copped ${i.name} early`, s: i.state === "skip" ? "W, counted in your Stash" : "Clutch Score down, oof", amt: (i.state === "skip" ? "+" : "") + inr(i.price), c: i.state === "skip" ? color.lime : color.blush, up: i.state !== "skip" })),
    ...d.claims.map(c => ({ at: c.at, t: c.cost < 0 ? c.name : `Copped ${c.name}`, s: c.cost < 0 ? "Bonus coins" : "Reward claimed", amt: (c.cost < 0 ? "+" : "−") + Math.abs(c.cost) + " coins", c: color.lilac, up: c.cost > 0 })),
  ].sort((a, b) => b.at - a.at).slice(0, 4);
  const scoreInfo = st.fresh ? "Your score is the share of buys you skip this month. Decide on your first hold to start it." : `Your score is the share of buys you skipped this month. ${st.held} skipped out of ${st.held + st.impulse} = ${st.score}.`;

  return (
    <Screen>
      <View>
        <Eyebrow>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}</Eyebrow>
        <H2>Wassup {d.profile.name}</H2>
        <T muted style={{ fontSize: 14 }}>{st.fresh ? "Clean slate this month. Make it count." : st.ok ? "You're in your saving era." : "Time to lock in, bestie."}</T>
      </View>

      <View style={{ borderRadius: 16, padding: 20, backgroundColor: st.ok ? color.lime : color.blush }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <T mono style={{ fontSize: 12, letterSpacing: 0.48 }}>CLUTCH SCORE</T>
              <Pressable accessibilityRole="button" accessibilityLabel="How the Clutch Score works" hitSlop={12} onPress={() => toast(scoreInfo)}
                style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: color.ink, alignItems: "center", justifyContent: "center" }}>
                <T weight="semibold" style={{ fontSize: 11, lineHeight: 14 }}>?</T>
              </Pressable>
            </View>
            <T weight="semibold" style={{ fontSize: 56, lineHeight: 60, letterSpacing: -1.2, fontVariant: ["tabular-nums"] }}>{st.score}<T style={{ fontSize: 20 }}>/100</T></T>
          </View>
          <Pill bg={color.paper} glyph={st.fresh ? null : st.ok ? "spark" : "snow"}>{st.fresh ? "Clean slate" : st.ok ? "W era" : "Frozen"}</Pill>
        </View>
        <Meter value={st.score} />
        <T style={{ fontSize: 14, lineHeight: 20 }}>{st.fresh ? "Every buy you skip keeps you up here. Tap + to hold your first one." : st.ok ? "Above 75, you ate. Drops and your month-end bonus are unlocked." : `Under 75, bestie. Skip ${n} more ${n === 1 ? "buy" : "buys"} to unfreeze your rewards.`}</T>
      </View>

      <Card style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
        <Art name="vault" style={{ width: 64, height: 64 }} />
        <View style={{ flex: 1 }}>
          <Eyebrow>Month-end bonus · +{BONUS} coins</Eyebrow>
          <T mono style={{ fontSize: 20, lineHeight: 26, color: color.warn }}>{countdown()}</T>
          <T muted style={{ fontSize: 13, lineHeight: 18 }}>{st.ok ? "Finish the month above 75 to bag it. Don't fumble it." : "Under 75 when this hits zero and the bonus is gone. Don't fumble the bag."}</T>
        </View>
      </Card>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <Panel style={{ flex: 1 }}><T weight="semibold" style={{ fontSize: 22, lineHeight: 28 }}>{inr(st.stash)}</T><T muted style={{ fontSize: 12 }}>Stacked in your Stash</T></Panel>
        <Panel style={{ flex: 1 }}><T weight="semibold" style={{ fontSize: 22, lineHeight: 28 }}>{st.coins}</T><T muted style={{ fontSize: 12 }}>Clutch coins</T></Panel>
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <T weight="semibold" style={{ fontSize: 18 }}>Make the call</T>
        <Pressable hitSlop={10} onPress={() => router.navigate("/hold")} style={{ minHeight: 44, justifyContent: "center" }}><T style={{ color: color.indigo, fontSize: 14 }}>See all</T></Pressable>
      </View>
      {st.open.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {st.open.slice().sort((a, b) => a.ends - b.ends).map(i => (
            <Pressable key={i.id} onPress={() => router.push(`/item/${i.id}`)} style={{ width: 150 }} accessibilityRole="button" accessibilityLabel={`${i.name}, ${inr(i.price)}`}>
              <Art name={i.art} rounded={16} style={{ height: 150 }} />
              <T weight="medium" numberOfLines={1} style={{ fontSize: 14, marginTop: 8 }}>{i.name}</T>
              <T muted style={{ fontSize: 13 }}>{inr(i.price)} · {left(i.ends - Date.now())}</T>
            </Pressable>
          ))}
        </ScrollView>
      ) : <Panel><T muted style={{ fontSize: 14 }}>Nothing on hold. Tap + before your next cop.</T></Panel>}

      <T weight="semibold" style={{ fontSize: 18 }}>The receipts</T>
      <View>
        {recent.length ? recent.map((a, k) => (
          <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: k < recent.length - 1 ? 1 : 0, borderBottomColor: color.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: a.c, alignItems: "center", justifyContent: "center" }}><Glyph name={a.up ? "up" : "down"} size={16} /></View>
            <View style={{ flex: 1 }}><T weight="medium" numberOfLines={1} style={{ fontSize: 14 }}>{a.t}</T><T muted style={{ fontSize: 12 }}>{a.s}</T></View>
            <T style={{ fontSize: 14, fontFamily: font.regular }}>{a.amt}</T>
          </View>
        )) : <T muted style={{ fontSize: 14 }}>Your skips and cops will show up here.</T>}
      </View>
    </Screen>
  );
}
