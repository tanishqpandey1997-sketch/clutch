import React, { useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Avatar, Button, Field, H2, Label, Panel, T, useToast } from "../components/ui";
import { useClutch } from "../lib/store";
import { avatarFor, PRIVACY_URL, SUPPORT_URL } from "../lib/logic";
import { color } from "../lib/theme";




export default function Profile() {
  const { d, store, mode, exitDemo } = useClutch();
  const toast = useToast();
  const demo = mode === "demo";
  const [name, setName] = useState(d.profile ? d.profile.name : ""), [wage, setWage] = useState(String(d.profile ? d.profile.wage : 100));
  const [confirm, setConfirm] = useState(false), [busy, setBusy] = useState(false);
  if (!d.profile) return null;

  const save = async () => {
    if (!name.trim()) return toast("Name can't be empty.");
    try { await store.saveProfile({ name, wage: +wage }); router.back(); toast("Saved."); } catch { toast("That didn't save. Try again."); }
  };
  const signOut = async () => { if (demo) exitDemo(); else await store.signOut(); router.replace("/auth"); };
  const del = async () => {
    setBusy(true);
    try { await store.deleteAccount(); router.replace("/auth"); toast("Your account and data are deleted."); }
    catch (e) {
      setBusy(false);
      if (e.code === "auth/requires-recent-login") toast("For your safety, sign out, sign back in, then delete your account.");
      else if (e.code !== "ERR_REQUEST_CANCELED") toast("Couldn't delete your account. Check your connection and try again.");
    }
  };

  return (
    <ScrollView style={{ backgroundColor: color.bg }} contentContainerStyle={{ padding: 20, gap: 12 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Avatar who={avatarFor(store.uid(), demo ? "aarav" : null)} size={52} />
        <View style={{ flex: 1 }}><H2 style={{ fontSize: 20, lineHeight: 26 }}>{d.profile.name}</H2><T muted style={{ fontSize: 13 }}>{demo ? "Demo mode. Nothing is saved." : d.user.email || "Signed in with Apple"}</T></View>
      </View>
      <Label>Name</Label><Field value={name} onChangeText={setName} maxLength={40} />
      <Label>Earnings per hour</Label><Field prefix="₹" value={wage} onChangeText={setWage} keyboardType="number-pad" suffix={<T muted style={{ paddingRight: 12 }}>/hr</T>} />
      <Button kind="primary" title="Save" onPress={save} />
      <Button title={demo ? "Exit demo" : "Sign out"} onPress={signOut} />
      <View style={{ flexDirection: "row", gap: 16, justifyContent: "center" }}>
        <Pressable onPress={() => Linking.openURL(PRIVACY_URL)} style={{ minHeight: 44, justifyContent: "center" }}><T style={{ color: color.indigo, fontSize: 14 }}>Privacy policy</T></Pressable>
        <Pressable onPress={() => Linking.openURL(SUPPORT_URL)} style={{ minHeight: 44, justifyContent: "center" }}><T style={{ color: color.indigo, fontSize: 14 }}>Help & support</T></Pressable>
      </View>
      {demo ? null : confirm ? (
        <Panel style={{ backgroundColor: color.blush, gap: 10 }}>
          <T weight="semibold">Delete your account?</T>
          <T style={{ fontSize: 14 }}>This permanently deletes your account, holds, score, coins and squad membership. It can't be undone.</T>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button title="Cancel" onPress={() => setConfirm(false)} style={{ flex: 1 }} />
            <Button title={busy ? "Deleting…" : "Delete for good"} onPress={del} disabled={busy} style={{ flex: 1.3, backgroundColor: color.warn, borderColor: color.warn }} />
          </View>
        </Panel>
      ) : (
        <Pressable onPress={() => setConfirm(true)} style={{ alignSelf: "center", minHeight: 44, justifyContent: "center" }}><T style={{ color: color.warn, fontSize: 14 }}>Delete account</T></Pressable>
      )}
      <T muted style={{ fontSize: 12, textAlign: "center" }}>Clutch is a savings tracker. It doesn't hold or move your money.</T>
    </ScrollView>
  );
}
