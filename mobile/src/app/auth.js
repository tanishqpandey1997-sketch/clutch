import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, router } from "expo-router";
import * as AppleAuthentication from "expo-apple-authentication";
import { Art, Button, Field, H1, Label, Logo, Panel, T, useToast } from "../components/ui";
import { useClutch } from "../lib/store";
import { color } from "../lib/theme";

const authMsg = e => ({
  "auth/invalid-email": "That email doesn't look right.",
  "auth/missing-password": "Add a password.",
  "auth/weak-password": "Use at least 6 characters for your password.",
  "auth/email-already-in-use": "There's already an account with that email. Sign in instead.",
  "auth/invalid-credential": "Email or password is wrong. Try again or reset your password.",
  "auth/user-not-found": "No account with that email. Create one instead.",
  "auth/wrong-password": "Email or password is wrong.",
  "auth/too-many-requests": "Too many tries. Wait a minute and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/operation-not-allowed": "This sign-in method isn't switched on yet.",
}[e.code] ?? "Couldn't sign you in. Try again.");

export default function Auth() {
  const { d, store, startDemo, mode } = useClutch();
  const toast = useToast();
  const [up, setUp] = useState(false);
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [pass, setPass] = useState("");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [apple, setApple] = useState(false);
  useEffect(() => { if (Platform.OS === "ios") AppleAuthentication.isAvailableAsync().then(setApple).catch(() => {}); }, []);

  if (mode === "live" && d.user) return <Redirect href={d.profile ? "/home" : "/setup"} />;

  const submit = async () => {
    if (!email.trim() || !pass) return setErr("Add your email and password.");
    setBusy(true); setErr("");
    try { up ? await store.emailSignUp(name.trim(), email.trim(), pass) : await store.emailSignIn(email.trim(), pass); }
    catch (e) { setErr(authMsg(e)); }
    setBusy(false);
  };
  const withApple = async () => {
    setErr("");
    try { await store.apple(); }
    catch (e) { if (e.code !== "ERR_REQUEST_CANCELED") setErr("Sign in with Apple didn't work. Try again or use email."); }
  };
  const reset = async () => {
    if (!email.trim()) return setErr("Type your email above, then tap Forgot password.");
    try { await store.resetPassword(email.trim()); toast("Check your inbox for a reset link."); } catch (e) { setErr(authMsg(e)); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
          <Logo />
          <View style={{ marginTop: 8 }}>
            <H1>{up ? "Make your account" : "Welcome back"}</H1>
            <T muted style={{ marginTop: 6 }}>{up ? "Takes 20 seconds. Your holds and score sync across devices." : "Sign in to pick up where you left off."}</T>
          </View>
          {apple ? (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={up ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP : AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
              buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              cornerRadius={25} style={{ height: 50, width: "100%" }} onPress={withApple} />
          ) : null}
          {apple ? <T muted style={{ textAlign: "center", fontSize: 13 }}>or use email</T> : null}
          {up ? (<><Label>Your name</Label><Field value={name} onChangeText={setName} placeholder="What should we call you?" autoComplete="given-name" maxLength={40} /></>) : null}
          <Label>Email</Label>
          <Field value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
          <Label>Password</Label>
          <Field value={pass} onChangeText={setPass} placeholder={up ? "At least 6 characters" : "Your password"} secureTextEntry textContentType={up ? "newPassword" : "password"} onSubmitEditing={submit} />
          {err ? <Panel style={{ paddingVertical: 10 }}><T accessibilityRole="alert" style={{ color: color.warn, fontSize: 14 }}>{err}</T></Panel> : null}
          <Button kind="primary" title={busy ? "One sec…" : up ? "Create account" : "Sign in"} onPress={submit} disabled={busy} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}>
            <Pressable hitSlop={10} onPress={() => { setUp(!up); setErr(""); }} style={{ minHeight: 44, justifyContent: "center" }}><T style={{ color: color.indigo, fontSize: 14 }}>{up ? "Have an account? Sign in" : "New here? Create an account"}</T></Pressable>
            {up ? null : <Pressable hitSlop={10} onPress={reset} style={{ minHeight: 44, justifyContent: "center" }}><T style={{ color: color.indigo, fontSize: 14 }}>Forgot password</T></Pressable>}
          </View>
          <Panel style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Art name="vault" style={{ width: 48, height: 48 }} />
            <View style={{ flex: 1 }}><T weight="semibold">Just looking?</T><T muted style={{ fontSize: 13 }}>Try Clutch with sample data. Nothing is saved.</T></View>
            <Button small title="Try demo" onPress={() => { startDemo(); router.replace("/home"); }} />
          </Panel>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
