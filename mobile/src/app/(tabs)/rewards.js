import React from "react";
import { View } from "react-native";
import * as Haptics from "expo-haptics";
import { Art, Button, Eyebrow, Glyph, H2, Panel, Pill, T, useToast } from "../../components/ui";
import { Screen } from "../../components/Screen";
import { useClutch } from "../../lib/store";
import { DROPS, needed, stats, weekKey } from "../../lib/logic";
import { color } from "../../lib/theme";

const TAG = { cashback: color.lilac, tote: color.lime, coldbrew: color.aqua, mystery: color.blush };

export default function Rewards() {
  const { d, store } = useClutch();
  const toast = useToast();
  if (!d.profile) return null;
  const st = stats(d, store.uid()), wk = weekKey(Date.now()), n = needed(st);
  const claim = async r => {
    try { await store.claim(`${r.id}-${wk}`, r.cost, r.name); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); toast(`${r.name} copped. Enjoy, you earned it.`, { win: true }); }
    catch (e) { toast(e.message === "already-claimed" ? "You already copped this one this week." : "That didn't save. Try again."); }
  };
  return (
    <Screen title="Rewards" right={<Pill bg={color.lilac}>{`${st.coins} coins`}</Pill>}>
      <View style={{ borderRadius: 16, padding: 20, backgroundColor: st.ok ? color.lime : color.blush, flexDirection: "row", gap: 12, alignItems: "center" }}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Glyph name={st.ok ? "spark" : "snow"} /><T mono style={{ fontSize: 12 }}>{st.ok ? "DROPS ARE LIVE" : "DROPS FROZEN"}</T></View>
          <H2 style={{ marginTop: 4 }}>{st.ok ? "Treat yourself, you earned it" : `Score ${st.score}. Need 75.`}</H2>
          <T style={{ fontSize: 14, marginTop: 6 }}>{st.ok ? "You're above 75, so this week's drops are open. Go off." : `Skip ${n} more ${n === 1 ? "buy" : "buys"} to unlock this week's drops. Don't miss out.`}</T>
        </View>
        <Art name="gift" rounded={16} style={{ width: 92, height: 92 }} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}><T weight="semibold" style={{ fontSize: 18 }}>This week's drops</T><Eyebrow>Resets Monday</Eyebrow></View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {DROPS.map(r => {
          const got = d.claims.some(c => c.id === `${r.id}-${wk}`), can = st.ok && st.coins >= r.cost && !got;
          return (
            <View key={r.id} style={{ width: "48.4%", borderRadius: 16, borderWidth: 1, borderColor: color.line, overflow: "hidden" }}>
              <View><Art name={r.art} rounded={0} style={{ height: 120 }} /><Pill bg={color.paper} style={{ position: "absolute", top: 8, left: 8 }}>{r.note}</Pill></View>
              <View style={{ padding: 12, gap: 8 }}>
                <T weight="medium" style={{ fontSize: 14 }}>{r.name}</T>
                <T muted style={{ fontSize: 12 }}>{r.cost} coins</T>
                <Button small kind={can ? "primary" : "secondary"} disabled={!can} onPress={() => claim(r)} title={got ? "Copped" : !st.ok ? "Frozen" : st.coins < r.cost ? "Not yet" : "Cop it"} />
              </View>
            </View>
          );
        })}
      </View>
      <Panel><T style={{ fontSize: 14 }}><T weight="semibold" style={{ fontSize: 14 }}>How coins work. </T><T muted style={{ fontSize: 14 }}>Every ₹20 you skip earns 1 coin. Coins never expire, no cap. Drops only open while your Clutch Score is 75 or more. Rewards are previews in this version.</T></T></Panel>
    </Screen>
  );
}
