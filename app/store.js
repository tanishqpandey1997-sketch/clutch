// Clutch data layer.
// Two stores with the same API: LiveStore (Firebase Auth + Firestore) and DemoStore (sample data in memory).
// Phase 1 is a tracker: amounts are logged, no real money moves.

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail,
  updateProfile, signOut as fbSignOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, doc, getDoc, setDoc, updateDoc, addDoc, deleteDoc,
  collection, query, where, orderBy, limit, onSnapshot, arrayUnion, arrayRemove, increment
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyDYOq3q4v4iZowvaFBPZle3v4FjxiMaNqg",
  authDomain: "clutch-app-261127.firebaseapp.com",
  projectId: "clutch-app-261127",
  storageBucket: "clutch-app-261127.firebasestorage.app",
  messagingSenderId: "639973388460",
  appId: "1:639973388460:web:73284ac446cc97c7e2ef09"
};

const H = 3600e3;
export const empty = () => ({ user: null, profile: null, items: [], claims: [], squad: null, members: [], messages: [], invite: null, ready: false });

const code6 = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[b % 31]).join("");

/* ======================= Live (Firebase) ======================= */
export class LiveStore {
  constructor(onChange) {
    this.mode = "live";
    this.data = empty();
    this.onChange = onChange;
    this.unsubs = [];
    this.squadUnsubs = [];
    this.app = initializeApp(firebaseConfig);
    this.auth = getAuth(this.app);
    this.db = initializeFirestore(this.app, { localCache: persistentLocalCache() });
    onAuthStateChanged(this.auth, u => this._onUser(u));
  }
  emit() { this.onChange(this.data); }

  async _onUser(u) {
    this.unsubs.forEach(f => f()); this.unsubs = [];
    this._dropSquad();
    this.data = empty();
    if (!u) { this.data.ready = true; return this.emit(); }
    this.data.user = { uid: u.uid, email: u.email, name: u.displayName || "" };
    const uref = doc(this.db, "users", u.uid);
    this.unsubs.push(onSnapshot(uref, snap => {
      this.data.profile = snap.exists() ? snap.data() : null;
      this.data.ready = true; this.emit();
    }, e => this._err(e)));
    this.unsubs.push(onSnapshot(query(collection(uref, "items"), orderBy("createdAt", "desc"), limit(300)), qs => {
      this.data.items = qs.docs.map(d => ({ id: d.id, ...d.data() })); this.emit();
    }, e => this._err(e)));
    this.unsubs.push(onSnapshot(collection(uref, "claims"), qs => {
      this.data.claims = qs.docs.map(d => ({ id: d.id, ...d.data() })); this.emit();
    }, e => this._err(e)));
    this.unsubs.push(onSnapshot(query(collection(this.db, "squads"), where("members", "array-contains", u.uid), limit(1)), { includeMetadataChanges: true }, qs => {
      const d = qs.docs[0];
      if (!d) { this._dropSquad(); this.data.squad = null; this.data.members = []; this.data.messages = []; return this.emit(); }
      this.data.squad = { id: d.id, ...d.data() };
      // Only listen to members/chat once the server has the squad, or the rules check fails.
      if (!d.metadata.hasPendingWrites && this.watching !== d.id) this._watchSquad(d.id);
      this.emit();
    }, e => this._err(e)));
  }
  _watchSquad(sid, tries = 0) {
    this._dropSquad();
    this.watching = sid;
    const sref = doc(this.db, "squads", sid);
    const retry = e => {
      this._err(e);
      // A just-created or just-joined squad can take a moment to reach the server; try again a few times.
      if (e.code === "permission-denied" && tries < 5 && this.watching === sid) setTimeout(() => { if (this.watching === sid) this._watchSquad(sid, tries + 1); }, 1200 * (tries + 1));
    };
    this.squadUnsubs.push(onSnapshot(collection(sref, "members"), { includeMetadataChanges: false }, qs => {
      this.data.members = qs.docs.map(d => ({ uid: d.id, ...d.data() })); this.emit();
    }, retry));
    this.squadUnsubs.push(onSnapshot(query(collection(sref, "messages"), orderBy("at", "desc"), limit(20)), qs => {
      this.data.messages = qs.docs.map(d => ({ id: d.id, ...d.data() })); this.emit();
    }, retry));
  }
  _dropSquad() { this.squadUnsubs.forEach(f => f()); this.squadUnsubs = []; this.watching = null; }
  _err(e) { console.warn("[clutch]", e.code || e.message); }
  get uid() { return this.data.user && this.data.user.uid; }
  uref(...p) { return doc(this.db, "users", this.uid, ...p); }

  // ---- auth ----
  async google() {
    const p = new GoogleAuthProvider();
    try { await signInWithPopup(this.auth, p); }
    catch (e) {
      if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") return signInWithRedirect(this.auth, p);
      throw e;
    }
  }
  async emailSignUp(name, email, pass) {
    const c = await createUserWithEmailAndPassword(this.auth, email, pass);
    if (name) await updateProfile(c.user, { displayName: name });
  }
  emailSignIn(email, pass) { return signInWithEmailAndPassword(this.auth, email, pass); }
  resetPassword(email) { return sendPasswordResetEmail(this.auth, email); }
  signOut() { return fbSignOut(this.auth); }

  // ---- profile ----
  saveProfile(p) {
    return setDoc(this.uref(), { name: p.name.trim().slice(0, 40), wage: Math.max(0, Math.round(+p.wage || 0)), ...(this.data.profile ? {} : { createdAt: Date.now() }) }, { merge: true });
  }

  // ---- holds ----
  addItem(it) {
    const now = Date.now();
    return addDoc(collection(this.uref(), "items"), {
      name: it.name.trim().slice(0, 80), shop: (it.shop || "").slice(0, 60), url: (it.url || "").slice(0, 500),
      price: Math.round(+it.price), art: it.art, holdHours: it.len, createdAt: now, ends: now + it.len * H,
      state: null, decidedAt: null
    });
  }
  decide(id, state) { return updateDoc(this.uref("items", id), { state, decidedAt: state ? Date.now() : null }); }
  removeItem(id) { return deleteDoc(this.uref("items", id)); }

  // ---- rewards (claim ids are unique per drop per week, so each can only be claimed once) ----
  async claim(id, cost, name) {
    const ref = this.uref("claims", id);
    if ((await getDoc(ref)).exists()) throw new Error("already-claimed");
    return setDoc(ref, { cost, name, at: Date.now() });
  }

  // ---- squads ----
  async createSquad({ name, goal, deadline }) {
    const sref = doc(collection(this.db, "squads"));
    await setDoc(sref, { name: name.trim().slice(0, 40), goal: Math.round(+goal), deadline, owner: this.uid, members: [this.uid], createdAt: Date.now() });
    await setDoc(doc(sref, "members", this.uid), { name: this.data.profile.name, saved: 0, joinedAt: Date.now() });
    let code;
    for (let i = 0; i < 5; i++) {
      code = code6();
      const iref = doc(this.db, "invites", code);
      try { if (!(await getDoc(iref)).exists()) { await setDoc(iref, { squadId: sref.id, owner: this.uid }); break; } } catch (e) { this._err(e); }
    }
    await setDoc(doc(sref, "members", this.uid), { invite: code }, { merge: true });
    return code;
  }
  async joinSquad(raw) {
    const code = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const inv = await getDoc(doc(this.db, "invites", code));
    if (!inv.exists()) throw new Error("bad-code");
    const sid = inv.data().squadId, sref = doc(this.db, "squads", sid);
    await updateDoc(sref, { members: arrayUnion(this.uid) });
    await setDoc(doc(sref, "members", this.uid), { name: this.data.profile.name, saved: 0, joinedAt: Date.now(), invite: code });
    await addDoc(collection(sref, "messages"), { from: this.uid, name: this.data.profile.name, text: "just joined the squad. Let's get it.", at: Date.now() });
  }
  addToSquad(amount) {
    return updateDoc(doc(this.db, "squads", this.data.squad.id, "members", this.uid), { saved: increment(Math.round(amount)), name: this.data.profile.name });
  }
  sendMessage(text) {
    return addDoc(collection(this.db, "squads", this.data.squad.id, "messages"), { from: this.uid, name: this.data.profile.name, text: text.slice(0, 200), at: Date.now() });
  }
  async leaveSquad() {
    const sid = this.data.squad.id;
    await deleteDoc(doc(this.db, "squads", sid, "members", this.uid)).catch(() => {});
    await updateDoc(doc(this.db, "squads", sid), { members: arrayRemove(this.uid) });
  }
}

/* ======================= Demo (sample data, nothing saved) ======================= */
export class DemoStore {
  constructor(onChange) {
    this.mode = "demo";
    this.onChange = onChange;
    const now = Date.now(), mStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    const past = (i) => mStart + (i + 1) * 3 * H;
    const skipped = [["Phone case", 699, "phone"], ["Bubble tea", 260, "coffee"], ["Graphic tee", 899, "jacket"], ["Gaming skin", 450, "gift"], ["Late-night pizza", 540, "burger"], ["Sneaker restock", 1999, "sneakers"], ["Mini speaker", 649, "earbuds"], ["Movie combo", 380, "ticket"], ["Cold brew pack", 324, "coffee"]];
    const bought = [["Gym shorts", 899, "jacket"], ["Burger combo", 380, "burger"], ["Keychain", 199, "gift"], ["Cab upgrade", 240, "ticket"]];
    const items = [
      { id: "d1", name: "Wireless earbuds", shop: "Flash sale", price: 2499, art: "earbuds", ends: now + 31 * H, holdHours: 48, createdAt: now - 17 * H, state: null },
      { id: "d2", name: "Oversized denim jacket", shop: "Fashion app", price: 3990, art: "jacket", ends: now + 12 * H, holdHours: 48, createdAt: now - 36 * H, state: null },
      { id: "d3", name: "Midnight burger combo", shop: "Food delivery", price: 420, art: "burger", ends: now + 0.33 * H, holdHours: 0.5, createdAt: now - 0.17 * H, state: null },
      { id: "d4", name: "Concert ticket, tier 2", shop: "Ticketing", price: 1800, art: "ticket", ends: now + 40 * H, holdHours: 48, createdAt: now - 8 * H, state: null },
      ...skipped.map((x, i) => ({ id: "s" + i, name: x[0], shop: "", price: x[1], art: x[2], holdHours: 48, createdAt: past(i) - 48 * H, ends: past(i), state: "skip", decidedAt: past(i) })),
      ...bought.map((x, i) => ({ id: "b" + i, name: x[0], shop: "", price: x[1], art: x[2], holdHours: 24, createdAt: past(i) - 10 * H, ends: past(i) + 14 * H, state: "buy", decidedAt: past(i) + H }))
    ];
    this.data = {
      ready: true, user: { uid: "me", name: "Aarav" }, profile: { name: "Aarav", wage: 100 },
      items, claims: [],
      squad: { id: "goa", name: "Goa, January", goal: 48000, deadline: now + 38 * 24 * H, owner: "priya", members: ["priya", "kabir", "me", "zoya"] },
      members: [
        { uid: "priya", name: "Priya", saved: 11200, avatar: "priya" }, { uid: "kabir", name: "Kabir", saved: 9800, avatar: "kabir" },
        { uid: "me", name: "Aarav", saved: 3100, avatar: "aarav" }, { uid: "zoya", name: "Zoya", saved: 8400, avatar: "zoya" }
      ],
      messages: [{ id: "m1", from: "priya", name: "Priya", text: "bro the beach house needs you. skip one thing this week, no pressure (pressure)", at: now - 2 * H }],
      invite: "GOA26X"
    };
    setTimeout(() => this.emit(), 0);
  }
  emit() { this.onChange(this.data); }
  get uid() { return "me"; }
  _set(fn) { fn(this.data); this.emit(); return Promise.resolve(); }
  signOut() { return Promise.resolve(); }
  saveProfile(p) { return this._set(d => { d.profile = { ...d.profile, name: p.name, wage: +p.wage }; }); }
  addItem(it) {
    const now = Date.now();
    return this._set(d => d.items.unshift({ id: "n" + now, name: it.name, shop: it.shop, url: it.url, price: +it.price, art: it.art, holdHours: it.len, createdAt: now, ends: now + it.len * H, state: null, decidedAt: null }));
  }
  decide(id, state) { return this._set(d => { const i = d.items.find(x => x.id === id); i.state = state; i.decidedAt = state ? Date.now() : null; }); }
  removeItem(id) { return this._set(d => { d.items = d.items.filter(x => x.id !== id); }); }
  claim(id, cost, name) {
    if (this.data.claims.some(c => c.id === id)) return Promise.reject(new Error("already-claimed"));
    return this._set(d => d.claims.push({ id, cost, name, at: Date.now() }));
  }
  createSquad() { return Promise.reject(new Error("demo")); }
  joinSquad() { return Promise.reject(new Error("demo")); }
  addToSquad(a) { return this._set(d => { d.members.find(m => m.uid === "me").saved += Math.round(a); }); }
  sendMessage(text) { return this._set(d => d.messages.unshift({ id: "m" + Date.now(), from: "me", name: "Aarav", text, at: Date.now() })); }
  leaveSquad() { return Promise.reject(new Error("demo")); }
}
