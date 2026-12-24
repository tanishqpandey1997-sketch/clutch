// Clutch data layer for the mobile app: Firebase (live) or sample data (demo), behind one React context.
// Phase 1 rules: a tracker. Amounts are logged; no real money moves.
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Notifications from "expo-notifications";
import { initializeApp, getApps, getApp } from "firebase/app";
import * as FA from "firebase/auth";
import {
  initializeFirestore, doc, getDoc, getDocs, setDoc, updateDoc, addDoc, deleteDoc, writeBatch,
  collection, query, where, orderBy, limit, onSnapshot, arrayUnion, arrayRemove, increment,
} from "firebase/firestore";
import { H } from "./logic";

const firebaseConfig = {
  apiKey: "AIzaSyDYOq3q4v4iZowvaFBPZle3v4FjxiMaNqg",
  authDomain: "clutch-app-261127.firebaseapp.com",
  projectId: "clutch-app-261127",
  storageBucket: "clutch-app-261127.firebasestorage.app",
  messagingSenderId: "639973388460",
  appId: "1:639973388460:web:73284ac446cc97c7e2ef09",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
// Keep people signed in between launches (AsyncStorage on phones, the browser's storage on web).
const auth = (() => {
  try {
    return Platform.OS === "web"
      ? FA.getAuth(app)
      : FA.initializeAuth(app, { persistence: FA.getReactNativePersistence(AsyncStorage) });
  } catch { return FA.getAuth(app); }
})();
const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });

export const SEEN_INTRO = "clutch.seenIntro";
const empty = () => ({ ready: false, user: null, profile: null, items: [], claims: [], squad: null, members: [], messages: [], invite: null });
const code6 = () => Array.from(Crypto.getRandomBytes(6), b => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[b % 31]).join("");

/* ---------------- hold reminders (local notifications, phones only) ---------------- */
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}
async function remind(item) {
  if (Platform.OS === "web") return;
  try {
    const perm = await Notifications.getPermissionsAsync();
    const ok = perm.granted || (await Notifications.requestPermissionsAsync()).granted;
    if (!ok || item.ends <= Date.now() + 60e3) return;
    await Notifications.scheduleNotificationAsync({
      identifier: "hold-" + item.id,
      content: { title: "Your hold is up", body: `Time to decide on ${item.name}. Skip it and take the W?` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(item.ends) },
    });
  } catch {}
}
const unremind = id => { if (Platform.OS !== "web") Notifications.cancelScheduledNotificationAsync("hold-" + id).catch(() => {}); };

/* ---------------- live store ---------------- */
function useLive(setData) {
  const subs = useRef([]), squadSubs = useRef([]), watching = useRef(null), data = useRef(empty());
  const emit = () => setData({ ...data.current });
  const dropSquad = () => { squadSubs.current.forEach(f => f()); squadSubs.current = []; watching.current = null; };
  const warn = e => console.warn("[clutch]", e.code || e.message);

  const watchSquad = (sid, tries = 0) => {
    dropSquad(); watching.current = sid;
    const sref = doc(db, "squads", sid);
    const retry = e => { warn(e); if (e.code === "permission-denied" && tries < 5 && watching.current === sid) setTimeout(() => watching.current === sid && watchSquad(sid, tries + 1), 1200 * (tries + 1)); };
    squadSubs.current.push(onSnapshot(collection(sref, "members"), qs => { data.current.members = qs.docs.map(x => ({ uid: x.id, ...x.data() })); emit(); }, retry));
    squadSubs.current.push(onSnapshot(query(collection(sref, "messages"), orderBy("at", "desc"), limit(20)), qs => { data.current.messages = qs.docs.map(x => ({ id: x.id, ...x.data() })); emit(); }, retry));
  };

  useEffect(() => FA.onAuthStateChanged(auth, u => {
    subs.current.forEach(f => f()); subs.current = []; dropSquad();
    data.current = empty();
    if (!u) { data.current.ready = true; return emit(); }
    data.current.user = { uid: u.uid, email: u.email, name: u.displayName || "", provider: (u.providerData[0] || {}).providerId };
    const uref = doc(db, "users", u.uid);
    subs.current.push(onSnapshot(uref, s => { data.current.profile = s.exists() ? s.data() : null; data.current.ready = true; emit(); }, warn));
    subs.current.push(onSnapshot(query(collection(uref, "items"), orderBy("createdAt", "desc"), limit(300)), qs => { data.current.items = qs.docs.map(x => ({ id: x.id, ...x.data() })); emit(); }, warn));
    subs.current.push(onSnapshot(collection(uref, "claims"), qs => { data.current.claims = qs.docs.map(x => ({ id: x.id, ...x.data() })); emit(); }, warn));
    subs.current.push(onSnapshot(query(collection(db, "squads"), where("members", "array-contains", u.uid), limit(1)), { includeMetadataChanges: true }, qs => {
      const s = qs.docs[0];
      if (!s) { dropSquad(); Object.assign(data.current, { squad: null, members: [], messages: [] }); return emit(); }
      data.current.squad = { id: s.id, ...s.data() };
      if (!s.metadata.hasPendingWrites && watching.current !== s.id) watchSquad(s.id);
      emit();
    }, warn));
  }), []);

  const uid = () => auth.currentUser && auth.currentUser.uid;
  const uref = (...p) => doc(db, "users", uid(), ...p);

  return {
    mode: "live",
    uid,
    appleAvailable: () => Platform.OS === "ios" && AppleAuthentication.isAvailableAsync(),
    async apple() {
      const raw = Crypto.randomUUID();
      const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
      const c = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
        nonce: hashed,
      });
      const cred = new FA.OAuthProvider("apple.com").credential({ idToken: c.identityToken, rawNonce: raw });
      const res = await FA.signInWithCredential(auth, cred);
      const n = c.fullName && [c.fullName.givenName, c.fullName.familyName].filter(Boolean).join(" ");
      if (n && !res.user.displayName) await FA.updateProfile(res.user, { displayName: n });
    },
    async emailSignUp(name, email, pass) { const c = await FA.createUserWithEmailAndPassword(auth, email, pass); if (name) await FA.updateProfile(c.user, { displayName: name }); },
    emailSignIn: (email, pass) => FA.signInWithEmailAndPassword(auth, email, pass),
    resetPassword: email => FA.sendPasswordResetEmail(auth, email),
    signOut: () => FA.signOut(auth),

    saveProfile: p => setDoc(uref(), { name: p.name.trim().slice(0, 40), wage: Math.max(0, Math.round(+p.wage || 0)), ...(data.current.profile ? {} : { createdAt: Date.now() }) }, { merge: true }),

    async addItem(it) {
      const now = Date.now();
      const ref = await addDoc(collection(uref(), "items"), {
        name: it.name.trim().slice(0, 80), shop: (it.shop || "").slice(0, 60), url: (it.url || "").slice(0, 500),
        price: Math.round(+it.price), art: it.art, holdHours: it.len, createdAt: now, ends: now + it.len * H, state: null, decidedAt: null,
      });
      remind({ id: ref.id, name: it.name.trim(), ends: now + it.len * H });
    },
    async decide(id, state) {
      await updateDoc(uref("items", id), { state, decidedAt: state ? Date.now() : null });
      if (state) unremind(id); else { const i = data.current.items.find(x => x.id === id); if (i) remind(i); }
    },
    removeItem: id => { unremind(id); return deleteDoc(uref("items", id)); },
    async claim(id, cost, name) {
      const ref = uref("claims", id);
      if ((await getDoc(ref)).exists()) throw new Error("already-claimed");
      return setDoc(ref, { cost, name, at: Date.now() });
    },

    async createSquad({ name, goal, deadline }) {
      const sref = doc(collection(db, "squads"));
      await setDoc(sref, { name: name.trim().slice(0, 40), goal: Math.round(+goal), deadline, owner: uid(), members: [uid()], createdAt: Date.now() });
      await setDoc(doc(sref, "members", uid()), { name: data.current.profile.name, saved: 0, joinedAt: Date.now() });
      let code;
      for (let i = 0; i < 5; i++) {
        code = code6();
        try { const iref = doc(db, "invites", code); if (!(await getDoc(iref)).exists()) { await setDoc(iref, { squadId: sref.id, owner: uid() }); break; } } catch (e) { warn(e); }
      }
      await setDoc(doc(sref, "members", uid()), { invite: code }, { merge: true });
      return code;
    },
    async joinSquad(raw) {
      const code = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      const inv = await getDoc(doc(db, "invites", code));
      if (!inv.exists()) throw new Error("bad-code");
      const sref = doc(db, "squads", inv.data().squadId);
      await updateDoc(sref, { members: arrayUnion(uid()) });
      await setDoc(doc(sref, "members", uid()), { name: data.current.profile.name, saved: 0, joinedAt: Date.now(), invite: code });
      await addDoc(collection(sref, "messages"), { from: uid(), name: data.current.profile.name, text: "just joined the squad. Let's get it.", at: Date.now() });
    },
    addToSquad: amount => updateDoc(doc(db, "squads", data.current.squad.id, "members", uid()), { saved: increment(Math.round(amount)), name: data.current.profile.name }),
    sendMessage: text => addDoc(collection(db, "squads", data.current.squad.id, "messages"), { from: uid(), name: data.current.profile.name, text: text.slice(0, 200), at: Date.now() }),
    async leaveSquad() {
      const sid = data.current.squad.id;
      await deleteDoc(doc(db, "squads", sid, "members", uid())).catch(() => {});
      await updateDoc(doc(db, "squads", sid), { members: arrayRemove(uid()) });
    },

    // App Store guideline 5.1.1(v): people can delete their account and data from inside the app.
    async deleteAccount() {
      const u = auth.currentUser; if (!u) return;
      // Sign in with Apple accounts must also have their Apple token revoked (Apple requirement).
      if (data.current.user.provider === "apple.com" && Platform.OS === "ios") {
        const c = await AppleAuthentication.signInAsync({ requestedScopes: [] });
        if (c.authorizationCode) await FA.revokeAccessToken(auth, c.authorizationCode).catch(warn);
      }
      if (data.current.squad) await this.leaveSquad().catch(warn);
      const uref0 = doc(db, "users", u.uid);
      for (const sub of ["items", "claims"]) {
        const qs = await getDocs(collection(uref0, sub));
        for (let i = 0; i < qs.docs.length; i += 400) {
          const b = writeBatch(db); qs.docs.slice(i, i + 400).forEach(x => b.delete(x.ref)); await b.commit();
        }
      }
      await deleteDoc(uref0).catch(warn);
      if (Platform.OS !== "web") await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
      await FA.deleteUser(u);
    },
  };
}

/* ---------------- demo store (sample data, nothing saved) ---------------- */
function demoData() {
  const now = Date.now(), mStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const past = i => mStart + (i + 1) * 3 * H;
  const skipped = [["Phone case", 699, "phone"], ["Bubble tea", 260, "coffee"], ["Graphic tee", 899, "jacket"], ["Gaming skin", 450, "gift"], ["Late-night pizza", 540, "burger"], ["Sneaker restock", 1999, "sneakers"], ["Mini speaker", 649, "earbuds"], ["Movie combo", 380, "ticket"], ["Cold brew pack", 324, "coffee"]];
  const bought = [["Gym shorts", 899, "jacket"], ["Burger combo", 380, "burger"], ["Keychain", 199, "gift"], ["Cab upgrade", 240, "ticket"]];
  return {
    ready: true, user: { uid: "me", name: "Aarav" }, profile: { name: "Aarav", wage: 100 }, claims: [], invite: "GOA26X",
    items: [
      { id: "d1", name: "Wireless earbuds", shop: "Flash sale", price: 2499, art: "earbuds", ends: now + 31 * H, holdHours: 48, createdAt: now - 17 * H, state: null },
      { id: "d2", name: "Oversized denim jacket", shop: "Fashion app", price: 3990, art: "jacket", ends: now + 12 * H, holdHours: 48, createdAt: now - 36 * H, state: null },
      { id: "d3", name: "Midnight burger combo", shop: "Food delivery", price: 420, art: "burger", ends: now + 0.33 * H, holdHours: 0.5, createdAt: now - 0.17 * H, state: null },
      { id: "d4", name: "Concert ticket, tier 2", shop: "Ticketing", price: 1800, art: "ticket", ends: now + 40 * H, holdHours: 48, createdAt: now - 8 * H, state: null },
      ...skipped.map((x, i) => ({ id: "s" + i, name: x[0], shop: "", price: x[1], art: x[2], holdHours: 48, createdAt: past(i) - 48 * H, ends: past(i), state: "skip", decidedAt: past(i) })),
      ...bought.map((x, i) => ({ id: "b" + i, name: x[0], shop: "", price: x[1], art: x[2], holdHours: 24, createdAt: past(i) - 10 * H, ends: past(i) + 14 * H, state: "buy", decidedAt: past(i) + H })),
    ],
    squad: { id: "goa", name: "Goa, January", goal: 48000, deadline: now + 38 * 24 * H, owner: "priya", members: ["priya", "kabir", "me", "zoya"] },
    members: [
      { uid: "priya", name: "Priya", saved: 11200, avatar: "priya" }, { uid: "kabir", name: "Kabir", saved: 9800, avatar: "kabir" },
      { uid: "me", name: "Aarav", saved: 3100, avatar: "aarav" }, { uid: "zoya", name: "Zoya", saved: 8400, avatar: "zoya" },
    ],
    messages: [{ id: "m1", from: "priya", name: "Priya", text: "bro the beach house needs you. skip one thing this week, no pressure (pressure)", at: now - 2 * H }],
  };
}
function useDemo(setData) {
  const data = useRef(demoData());
  const set = fn => { fn(data.current); setData({ ...data.current, items: [...data.current.items], claims: [...data.current.claims], members: [...data.current.members], messages: [...data.current.messages] }); return Promise.resolve(); };
  const demoOnly = () => Promise.reject(new Error("demo"));
  return {
    mode: "demo", uid: () => "me", reset: () => { data.current = demoData(); setData({ ...data.current }); },
    signOut: () => Promise.resolve(), saveProfile: p => set(x => { x.profile = { ...x.profile, name: p.name, wage: +p.wage }; }),
    addItem: it => set(x => { const now = Date.now(); x.items.unshift({ id: "n" + now, name: it.name, shop: it.shop, url: it.url, price: +it.price, art: it.art, holdHours: it.len, createdAt: now, ends: now + it.len * H, state: null, decidedAt: null }); }),
    decide: (id, state) => set(x => { const i = x.items.find(y => y.id === id); i.state = state; i.decidedAt = state ? Date.now() : null; }),
    removeItem: id => set(x => { x.items = x.items.filter(y => y.id !== id); }),
    claim: (id, cost, name) => data.current.claims.some(c => c.id === id) ? Promise.reject(new Error("already-claimed")) : set(x => x.claims.push({ id, cost, name, at: Date.now() })),
    createSquad: demoOnly, joinSquad: demoOnly, leaveSquad: demoOnly, deleteAccount: demoOnly,
    addToSquad: a => set(x => { x.members.find(m => m.uid === "me").saved += Math.round(a); }),
    sendMessage: text => set(x => x.messages.unshift({ id: "m" + Date.now(), from: "me", name: "Aarav", text, at: Date.now() })),
  };
}

/* ---------------- context ---------------- */
const Ctx = createContext(null);
export function ClutchProvider({ children }) {
  const [mode, setMode] = useState("live");
  const [liveData, setLiveData] = useState(empty());
  const [demoD, setDemoD] = useState(null);
  const live = useLive(setLiveData);
  const demo = useDemo(setDemoD);
  const value = useMemo(() => {
    const store = mode === "demo" ? demo : live;
    const d = mode === "demo" ? (demoD || demoData()) : liveData;
    return { store, d, mode, startDemo: () => { demo.reset(); setMode("demo"); }, exitDemo: () => setMode("live") };
  }, [mode, liveData, demoD]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useClutch = () => useContext(Ctx);
