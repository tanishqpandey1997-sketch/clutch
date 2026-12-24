import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, router } from "expo-router";
import { Button, Chip, Eyebrow, Field, H1, Label, Logo, T, useToast } from "../components/ui";
import { useClutch } from "../lib/store";
import { color } from "../lib/theme";

export default function Setup() {
  const { d, store } = useClutch();
  const toast = useToast();
  const [name, setName] = useState((d.user && d.user.name) || "");
  const [wage, setWage] = useState("100");
  if (!d.user) return <Redirect href="/auth" />;
  const save = async () => {
    if (!name.trim()) return toast("Add your name first.");
    try { await store.saveProfile({ name, wage: +wage >= 0 ? +wage : 100 }); router.replace("/home"); toast(`Welcome to Clutch, ${name.trim()}.`, { win: true }); }
    catch { toast("That didn't save. Check your connection and try again."); }
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }} keyboardShouldPersistTaps="handled">
          <Logo />
          <View style={{ marginTop: 8 }}><Eyebrow>Quick setup</Eyebrow><H1>Let's set you up</H1></View>
          <Label>Your name</Label>
          <Field value={name} onChangeText={setName} placeholder="What should we call you?" maxLength={40} />
          <Label>What do you earn per hour?</Label>
          <Field prefix="₹" value={wage} onChangeText={setWage} keyboardType="number-pad" suffix={<T muted style={{ paddingRight: 12 }}>/hr</T>} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {[50, 100, 200, 500].map(w => <Chip key={w} label={`₹${w}/hr`} active={+wage === w} onPress={() => setWage(String(w))} />)}
          </View>
          <T muted style={{ fontSize: 13 }}>We use this to show every price in hours of grind. Pocket money counts. Only you can see it.</T>
          <Button kind="primary" title="Start clutching" onPress={save} style={{ marginTop: 8 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
