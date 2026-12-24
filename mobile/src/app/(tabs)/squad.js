import React, { useState } from "react";
import { Pressable, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Art, Avatar, Button, Card, Chip, Field, H1, Label, Meter, Panel, Pill, T, useToast } from "../../components/ui";
import { Screen } from "../../components/Screen";
import { useClutch } from "../../lib/store";
import { D, ago, avatarFor, inr, stats } from "../../lib/logic";
import { color } from "../../lib/theme";

function NoSquad() {
  const { store } = useClutch();
  const toast = useToast();
  const [name, setName] = useState(""), [goal, setGoal] = useState(""), [days, setDays] = useState(60), [code, setCode] = useState(""), [busy, setBusy] = useState(false);
  const create = async () => {
    if (!name.trim()) return toast("Name your goal, like Goa, January.");
    if (!(+goal >= 100)) return toast("Set a goal of at least ₹100.");
    setBusy(true);
    try { const c = await store.createSquad({ name, goal: +goal, deadline: Date.now() + days * D }); toast(`Squad created. Invite code ${c}.`, { win: true }); }
    catch (e) { toast(e.message === "demo" ? "Squads need an account. Exit the demo to make one." : "Couldn't create the squad. Try again."); }
    setBusy(false);
  };
  const join = async () => {
    if (code.trim().length < 4) return toast("Type the invite code your friend sent.");
    setBusy(true);
    try { await store.joinSquad(code); toast("You're in. Let's get it.", { win: true }); }
    catch (e) { toast(e.message === "bad-code" ? "That code doesn't match any squad. Check it and try again." : e.message === "demo" ? "Squads need an account. Exit the demo to join one." : "Couldn't join. The squad may be full (8 max)."); }
    setBusy(false);
  };
  return (
    <>
      <Art name="squadArt" rounded={16} style={{ height: 170 }} />
      <View><H1 style={{ fontSize: 26, lineHeight: 30 }}>Save for something with your people</H1><T muted style={{ marginTop: 6 }}>A trip, a concert, a gift. Everyone sees who's locked in and who's slacking.</T></View>
      <Card style={{ gap: 10 }}>
        <T weight="semibold">Start a squad</T>
        <Label>Goal name</Label><Field value={name} onChangeText={setName} placeholder="Goa, January" maxLength={40} />
        <Label>Total goal</Label><Field prefix="₹" value={goal} onChangeText={setGoal} placeholder="48000" keyboardType="number-pad" />
        <Label>Deadline</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{[30, 60, 90, 180].map(n => <Chip key={n} label={`${n} days`} active={days === n} onPress={() => setDays(n)} />)}</View>
        <Button kind="primary" title="Create squad" onPress={create} disabled={busy} />
      </Card>
      <Card style={{ gap: 10 }}>
        <T weight="semibold">Got an invite code?</T>
        <Field value={code} onChangeText={setCode} placeholder="ABC123" autoCapitalize="characters" autoCorrect={false} maxLength={8} suffix={<Button small kind="primary" title="Join" onPress={join} disabled={busy} />} />
      </Card>
    </>
  );
}

export default function Squad() {
  const { d, store, mode } = useClutch();
  const toast = useToast();
  const [amt, setAmt] = useState(""), [msg, setMsg] = useState(""), [sure, setSure] = useState(false);
  if (!d.profile) return null;
  if (!d.squad) return <Screen title="Squad"><NoSquad /></Screen>;
  const st = stats(d, store.uid()), sq = d.squad, goal = sq.goal || 1, n = Math.max(1, d.members.length);
  const share = goal / n, total = d.members.reduce((t, m) => t + (m.saved || 0), 0), pct = Math.min(100, Math.round(100 * total / goal));
  const daysLeft = sq.deadline ? Math.max(0, Math.ceil((sq.deadline - Date.now()) / D)) : null;
  const free = Math.max(0, st.stash - st.mySaved);
  const invite = (d.members.find(m => m.invite) || {}).invite || d.invite;
  const members = d.members.slice().sort((a, b) => (b.saved || 0) - (a.saved || 0));
  const avatarOf = uid => avatarFor(uid, (d.members.find(m => m.uid === uid) || {}).avatar);

  const add = async () => {
    const a = Math.round(+amt);
    if (!(a > 0)) return toast("Type an amount to add.");
    if (a > free) return toast(`You only have ${inr(free)} in your Stash that isn't in a goal yet. Skip more buys to add more.`);
    try { await store.addToSquad(a); setAmt(""); toast(`${inr(a)} added to ${sq.name}.`, { win: true }); } catch { toast("That didn't save. Try again."); }
  };
  const send = async text => { if (!text.trim()) return; try { await store.sendMessage(text.trim()); setMsg(""); } catch { toast("Message didn't send. Try again."); } };
  const copy = async () => { try { await Clipboard.setStringAsync(invite); toast("Invite code copied. Send it to the besties."); } catch { toast(`Your invite code is ${invite}`); } };
  const leave = async () => { if (!sure) return setSure(true); try { await store.leaveSquad(); toast("You left the squad."); } catch { toast("Couldn't leave. Try again."); } setSure(false); };

  return (
    <Screen title="Squad">
      <View style={{ borderRadius: 16, overflow: "hidden" }}>
        <Art name="beach" rounded={0} style={{ height: 190 }} />
        <View style={{ position: "absolute", left: 10, right: 10, bottom: 10, backgroundColor: color.paper, borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flex: 1 }}><T mono muted style={{ fontSize: 12 }}>{sq.name.toUpperCase()}</T><T weight="semibold" style={{ fontSize: 24, lineHeight: 30 }}>{inr(total)}</T></View>
          <Pill bg={color.lime}>{daysLeft === null ? "No deadline" : `${daysLeft} days left`}</Pill>
        </View>
      </View>
      <View>
        <Meter value={pct} track={color.line} fill={color.indigo} mark={false} />
        <T muted style={{ fontSize: 13 }}>{pct}% of {inr(goal)}. That's {inr(share)} each for {n} {n === 1 ? "person" : "people"}. No one gets left behind.</T>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {members.map((m, k) => {
          const on = (m.saved || 0) >= share * 0.7, w = Math.min(100, 100 * (m.saved || 0) / share), me = m.uid === store.uid();
          return (
            <View key={m.uid} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: k < members.length - 1 ? 1 : 0, borderBottomColor: color.line }}>
              <Avatar who={avatarOf(m.uid)} />
              <View style={{ flex: 1 }}>
                <T weight="medium" style={{ fontSize: 14 }}>{m.name}{me ? " (you)" : ""}</T>
                <View style={{ height: 6, borderRadius: 6, backgroundColor: color.line, marginTop: 6, overflow: "hidden" }}><View style={{ width: `${w}%`, height: "100%", backgroundColor: on ? color.good : color.warn }} /></View>
              </View>
              <View style={{ alignItems: "flex-end" }}><T style={{ fontSize: 14 }}>{inr(m.saved)}</T><T style={{ fontSize: 11, color: on ? color.good : color.warn }}>{on ? "Locked in" : "Slacking"}</T></View>
            </View>
          );
        })}
      </Card>
      <Card style={{ gap: 10 }}>
        <T weight="semibold">Add to the goal</T>
        <T muted style={{ fontSize: 13 }}>You have {inr(free)} in your Stash that isn't in a goal yet.</T>
        <Field prefix="₹" value={amt} onChangeText={setAmt} placeholder={String(Math.min(free, 500) || 500)} keyboardType="number-pad" suffix={<Button small kind="primary" title="Add" onPress={add} />} />
      </Card>
      <Card style={{ gap: 12 }}>
        <T weight="semibold">Squad chat</T>
        {d.messages.slice(0, 5).map(m => (
          <View key={m.id} style={{ flexDirection: "row", gap: 10 }}>
            <Avatar who={avatarOf(m.from)} size={32} />
            <View style={{ flex: 1 }}><T muted style={{ fontSize: 12 }}>{m.name} · {ago(m.at)}</T><T style={{ fontSize: 14 }}>{m.text}</T></View>
          </View>
        ))}
        {d.messages.length ? null : <T muted style={{ fontSize: 13 }}>No messages yet. Hype the squad up.</T>}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{["Lock in fr", "Goa won't fund itself", "W, keep going"].map(t => <Chip key={t} label={t} onPress={() => send(t)} />)}</View>
        <Field value={msg} onChangeText={setMsg} placeholder="Send a nudge" maxLength={200} onSubmitEditing={() => send(msg)} returnKeyType="send" suffix={<Button small kind="primary" title="Send" onPress={() => send(msg)} />} />
      </Card>
      {invite ? (
        <Panel style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View><T mono muted style={{ fontSize: 12 }}>INVITE CODE</T><T weight="semibold" style={{ fontSize: 22, letterSpacing: 2 }}>{invite}</T></View>
          <Button small title="Copy" onPress={copy} />
        </Panel>
      ) : null}
      {mode === "live" ? <Pressable onPress={leave} style={{ alignSelf: "center", minHeight: 44, justifyContent: "center" }}><T style={{ color: color.warn, fontSize: 14 }}>{sure ? "Tap again to leave" : "Leave squad"}</T></Pressable> : null}
    </Screen>
  );
}
