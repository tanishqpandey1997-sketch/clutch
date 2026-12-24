import React, { useState } from "react";
import { Linking, Modal, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Svg, { Circle, Text as SvgText } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { Art, Button, Eyebrow, H2, Icon, Panel, T, useToast } from "../../components/ui";
import { useNow } from "../../components/Screen";
import { I } from "../../lib/art";
import { useClutch } from "../../lib/store";
import { H, future, hours, inr, left, scoreAfter, stats } from "../../lib/logic";
import { color, font } from "../../lib/theme";

export default function Item() {
  const { id } = useLocalSearchParams();
  const { d, store } = useClutch();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState(false);
  useNow(30000);
  const i = d.items.find(x => x.id === id);
  if (!i) return (
    <SafeAreaView style={{ flex: 1, padding: 20, gap: 16, backgroundColor: color.bg }}>
      <Button small title="Back" onPress={() => router.back()} style={{ alignSelf: "flex-start" }} />
      <T muted>This hold isn't here anymore.</T>
    </SafeAreaView>
  );
  const st = stats(d, store.uid()), wage = d.profile.wage || 100;
  const frac = i.state ? 1 : Math.min(1, Math.max(0, 1 - (i.ends - Date.now()) / ((i.holdHours || 48) * H)));
  const over = !i.state && i.ends <= Date.now();
  const R = 38, L = 2 * Math.PI * R;

  const decide = async how => {
    const before = stats(d, store.uid());
    setSheet(false);
    try { await store.decide(i.id, how); } catch { return toast("That didn't save. Check your connection and try again."); }
    const after = { ...before, held: before.held + (how === "skip" ? 1 : 0), impulse: before.impulse + (how === "buy" ? 1 : 0) };
    const score = Math.round(100 * after.held / (after.held + after.impulse));
    const undo = () => store.decide(i.id, null).then(() => toast("Undone. Back on hold.")).catch(() => {});
    if (how === "skip") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      toast(!before.ok && score >= 75 ? `Score ${score}. Rewards unfrozen, you ate.` : `${inr(i.price)} stashed. +${Math.floor(i.price / 20)} coins. W.`, { win: true, undo });
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      toast(before.ok && score < 75 ? `Score ${score}. Rewards frozen. That's an L.` : `Copped. Clutch Score now ${score}.`, { undo });
    }
  };
  const remove = async () => { try { await store.removeItem(i.id); router.back(); toast("Deleted from your history."); } catch { toast("Couldn't delete it. Try again."); } };
  const url = i.url ? (/^https?:\/\//i.test(i.url) ? i.url : "https://" + i.url) : null;
  const afterBuy = scoreAfter(st, false);

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View>
          <Art name={i.art} rounded={0} style={{ height: 300 + insets.top }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()}
            style={{ position: "absolute", top: insets.top + 8, left: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: color.paper, borderWidth: 1, borderColor: color.line, alignItems: "center", justifyContent: "center" }}>
            <Icon xml={I.back} size={18} />
          </Pressable>
        </View>
        <View style={{ padding: 20, gap: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <View style={{ flex: 1 }}>
              <Eyebrow>{i.shop || "On hold"}</Eyebrow>
              <H2>{i.name}</H2>
              <T weight="semibold" style={{ fontSize: 22, lineHeight: 28, marginTop: 2 }}>{inr(i.price)}</T>
              {url ? <Pressable onPress={() => Linking.openURL(url).catch(() => {})} hitSlop={8} style={{ minHeight: 44, justifyContent: "center" }}><T style={{ color: color.indigo, fontSize: 14 }}>Open product link</T></Pressable> : null}
            </View>
            <Svg width={88} height={88} viewBox="0 0 88 88" accessibilityLabel="Hold progress">
              <Circle cx={44} cy={44} r={R} fill="none" stroke={color.line} strokeWidth={8} />
              <Circle cx={44} cy={44} r={R} fill="none" stroke={color.indigo} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${L}`} strokeDashoffset={L * (1 - frac)} transform="rotate(-90 44 44)" />
              <SvgText x={44} y={48} textAnchor="middle" fontSize={11} fontFamily={font.mono} fill={color.fg}>{i.state ? "done" : over ? "time's up" : left(i.ends - Date.now())}</SvgText>
            </Svg>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Panel style={{ flex: 1 }}><T weight="semibold" style={{ fontSize: 20, lineHeight: 26 }}>{hours(i.price, wage) ? `${hours(i.price, wage)} hrs` : "—"}</T><T muted style={{ fontSize: 12 }}>of grinding at ₹{wage}/hr</T></Panel>
            <Panel style={{ flex: 1 }}><T weight="semibold" style={{ fontSize: 20, lineHeight: 26 }}>{inr(future(i.price))}</T><T muted style={{ fontSize: 12 }}>in 5 years. Future you says thx</T></Panel>
          </View>
          {i.state ? (
            <>
              <Panel><T style={{ textAlign: "center" }}>{i.state === "skip" ? "You skipped it. Absolute W." : "You copped this one early. It happens."}</T></Panel>
              <Pressable onPress={remove} style={{ alignSelf: "center", minHeight: 44, justifyContent: "center" }}><T style={{ color: color.indigo, fontSize: 14 }}>Delete from history</T></Pressable>
            </>
          ) : (
            <>
              <Panel style={{ backgroundColor: color.aqua }}>
                <T mono style={{ fontSize: 12 }}>IF YOU SKIP IT (W)</T>
                <T style={{ marginTop: 6 }}>{inr(i.price)} counts toward your Stash, you get <T weight="semibold">+{Math.floor(i.price / 20)} coins</T>, and your score goes to <T weight="semibold">{scoreAfter(st, true)}</T>.</T>
              </Panel>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Button title="Cop anyway" onPress={() => setSheet(true)} style={{ flex: 1 }} />
                <Button kind="primary" title="Skip & stash" onPress={() => decide("skip")} style={{ flex: 1.4 }} />
              </View>
              <T muted style={{ fontSize: 12, textAlign: "center" }}>Skipping logs the amount in Clutch. Move the cash to your savings account or UPI wallet yourself.</T>
            </>
          )}
        </View>
      </ScrollView>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} onPress={() => setSheet(false)} accessibilityLabel="Close" />
        <View style={{ backgroundColor: color.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 20, gap: 14 }}>
          <View style={{ width: 40, height: 4, borderRadius: 4, backgroundColor: color.line, alignSelf: "center" }} />
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Art name={i.art} style={{ width: 56, height: 56 }} />
            <View style={{ flex: 1 }}><T weight="semibold">Cop the {i.name.toLowerCase()} rn?</T><T muted style={{ fontSize: 14 }}>{left(i.ends - Date.now())} left on your hold</T></View>
          </View>
          <Panel style={{ backgroundColor: color.blush }}>
            <T>Your Clutch Score goes from <T weight="semibold">{st.score}</T> to <T weight="semibold">{afterBuy}</T>.{st.ok && afterBuy < 75 ? " That's under 75, so your rewards freeze. Big L." : " Is it really worth it tho?"}</T>
          </Panel>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button title="Cop anyway" onPress={() => decide("buy")} style={{ flex: 1 }} />
            <Button kind="primary" title="Nah, skip it" onPress={() => decide("skip")} style={{ flex: 1.4 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
