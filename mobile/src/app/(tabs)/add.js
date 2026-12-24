import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Art, Button, Chip, Field, Icon, Label, Panel, T, useToast } from "../../components/ui";
import { Screen } from "../../components/Screen";
import { I } from "../../lib/art";
import { useClutch } from "../../lib/store";
import { CATS, future, hours, inr } from "../../lib/logic";
import { color } from "../../lib/theme";

export default function Add() {
  const { d, store } = useClutch();
  const toast = useToast();
  const [url, setUrl] = useState(""), [name, setName] = useState(""), [price, setPrice] = useState("");
  const [cat, setCat] = useState("tech"), [len, setLen] = useState(48), [busy, setBusy] = useState(false);
  if (!d.profile) return null;
  const wage = d.profile.wage || 100, p = Math.round(+price) || 0;

  const submit = async () => {
    if (!name.trim()) return toast("Add what you're about to buy.");
    if (!(p > 0)) return toast("Add a price above ₹0.");
    const shop = url.trim().replace(/^[a-z]+:\/\//i, "").replace(/^www\./i, "").split(/[\/?#\s]/)[0];
    const art = CATS.find(c => c[0] === cat)[2];
    setBusy(true);
    try {
      await store.addItem({ url: url.trim(), name, price: p, art, len, shop });
      setUrl(""); setName(""); setPrice("");
      router.navigate("/hold");
      toast(`${len}h hold started. We'll ping you when it's up.`);
    } catch { toast("That didn't save. Check your connection and try again."); }
    setBusy(false);
  };

  return (
    <Screen title="Hold up">
      <T muted>Before you cop, put it on hold. Paste the link if you have it.</T>
      <View style={{ gap: 10 }}>
        <Label>Product link (optional)</Label>
        <Field prefix={<Icon xml={I.link} size={18} tint={color.muted} />} value={url} onChangeText={setUrl} placeholder="Paste any link, like shop.com/item" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
        <Label>What is it?</Label>
        <Field value={name} onChangeText={setName} placeholder="e.g. Retro running sneakers" maxLength={80} />
        <Label>Price</Label>
        <Field prefix="₹" value={price} onChangeText={setPrice} placeholder="2499" keyboardType="number-pad" />
        <Label>Category</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {CATS.map(([k, l, a]) => (
            <Pressable key={k} onPress={() => setCat(k)} accessibilityRole="button" accessibilityState={{ selected: cat === k }} accessibilityLabel={l}
              style={{ width: "23%", alignItems: "center", gap: 6, paddingVertical: 8, borderRadius: 8, borderWidth: cat === k ? 2 : 1, borderColor: cat === k ? color.fg : color.line }}>
              <Art name={a} style={{ width: 40, height: 40 }} />
              <T weight={cat === k ? "semibold" : "regular"} style={{ fontSize: 12 }}>{l}</T>
            </Pressable>
          ))}
        </View>
        <Label>How long can you hold out?</Label>
        <View style={{ flexDirection: "row", gap: 8 }}>{[24, 48, 72].map(h => <Chip key={h} label={`${h}h`} active={len === h} onPress={() => setLen(h)} />)}</View>
        {p > 0 ? (
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Panel style={{ flex: 1 }}><T weight="semibold" style={{ fontSize: 20, lineHeight: 26 }}>{hours(p, wage) ? `${hours(p, wage)} hrs` : "—"}</T><T muted style={{ fontSize: 12 }}>of grind</T></Panel>
            <Panel style={{ flex: 1 }}><T weight="semibold" style={{ fontSize: 20, lineHeight: 26 }}>{inr(future(p))}</T><T muted style={{ fontSize: 12 }}>in 5 years</T></Panel>
          </View>
        ) : (
          <Panel style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Art name="hourglass" style={{ width: 56, height: 56 }} />
            <T muted style={{ flex: 1, fontSize: 14 }}>Most impulse buys hit different after 24 hours. Add a price to see what it really costs.</T>
          </Panel>
        )}
        <Button kind="primary" title={busy ? "Saving…" : `Hold it for ${len}h`} onPress={submit} disabled={busy} />
      </View>
    </Screen>
  );
}
