// Clutch rules: score, coins, timers, drops. Same rules as the web app.
export const H = 3600e3, D = 24 * H;
export const BONUS = 100;

export const inr = n => "₹" + Math.round(n || 0).toLocaleString("en-IN");
export const monthKey = t => { const d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1); };
export const weekKey = t => { const d = new Date(t); const j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + "w" + Math.ceil(((d - j) / D + j.getDay() + 1) / 7); };
export const future = p => p * Math.pow(1.11, 5);
export const left = ms => {
  ms = Math.max(0, ms); const h = Math.floor(ms / H), m = Math.floor(ms % H / 60e3);
  return ms === 0 ? "Time's up" : h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : h >= 1 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
};
export const monthEnd = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime(); };
export const countdown = () => {
  let s = Math.max(0, monthEnd() - Date.now()) / 1000; const dd = Math.floor(s / 86400); s %= 86400;
  const p = n => String(Math.floor(n)).padStart(2, "0");
  return `${dd}d ${p(s / 3600)}:${p(s % 3600 / 60)}:${p(s % 60)}`;
};
export const ago = t => { const m = Math.round((Date.now() - t) / 60e3); return m < 1 ? "now" : m < 60 ? m + "m ago" : m < 1440 ? Math.round(m / 60) + "h ago" : Math.round(m / 1440) + "d ago"; };
export const avatarFor = (uid, given) => given || ["priya", "kabir", "aarav", "zoya"][[...String(uid)].reduce((a, c) => a + c.charCodeAt(0), 0) % 4];
export const hours = (price, wage) => (wage ? Math.max(1, Math.ceil(price / wage)) : null);

export const CATS = [["tech", "Tech", "earbuds"], ["fashion", "Fashion", "jacket"], ["shoes", "Shoes", "sneakers"], ["food", "Food", "burger"], ["events", "Events", "ticket"], ["phone", "Phones", "phone"], ["coffee", "Café", "coffee"], ["other", "Other", "gift"]];
export const DROPS = [
  { id: "cashback", name: "₹150 cashback", cost: 300, art: "cashback", note: "Partner offer" },
  { id: "tote", name: "Clutch tote bag", cost: 600, art: "tote", note: "Limited run" },
  { id: "coldbrew", name: "Free cold brew", cost: 180, art: "coffee", note: "Partner café" },
  { id: "mystery", name: "Mystery box", cost: 900, art: "gift", note: "Ends Sunday" },
];

export function stats(d, uid) {
  const mk = monthKey(Date.now());
  const decided = d.items.filter(i => i.state && i.decidedAt && monthKey(i.decidedAt) === mk);
  const held = decided.filter(i => i.state === "skip").length, impulse = decided.length - held;
  const fresh = decided.length === 0;
  const score = fresh ? 100 : Math.round(100 * held / decided.length);
  const skips = d.items.filter(i => i.state === "skip");
  const stash = skips.reduce((t, i) => t + i.price, 0);
  const coins = skips.reduce((t, i) => t + Math.floor(i.price / 20), 0) - d.claims.reduce((t, c) => t + (c.cost || 0), 0);
  const me = d.members.find(m => m.uid === uid);
  return { held, impulse, fresh, score, ok: score >= 75, stash, coins, open: d.items.filter(i => !i.state), mySaved: me ? me.saved || 0 : 0 };
}
export function needed(st) { let h = st.held, n = 0; const t = st.held + st.impulse; while (100 * h / (t + n) < 75) { h++; n++; } return n; }
export const scoreAfter = (st, skip) => Math.round(100 * (st.held + (skip ? 1 : 0)) / (st.held + st.impulse + 1));

export const PRIVACY_URL = "https://clutch-app-nine-pink.vercel.app/privacy.html";
export const SUPPORT_URL = "https://clutch-app-nine-pink.vercel.app/support.html";
