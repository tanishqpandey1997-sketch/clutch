// Clutch app: screens, events and derived numbers. Data comes from store.js (Firebase or demo).
import { C, ART, people, I, G, LOGO } from "./art.js";
import { LiveStore, DemoStore } from "./store.js";

/* ---------------- helpers ---------------- */
const H = 3600e3, D = 24 * H;
const $ = id => document.getElementById(id);
const inr = n => "₹" + Math.round(n || 0).toLocaleString("en-IN");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const monthKey = t => { const d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1); };
const weekKey = t => { const d = new Date(t); const j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + "w" + Math.ceil(((d - j) / D + j.getDay() + 1) / 7); };
const future = p => p * Math.pow(1.11, 5);
const left = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / H), m = Math.floor(ms % H / 60e3); return ms === 0 ? "Time's up" : h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : h >= 1 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`; };
const monthEnd = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime(); };
const countdown = () => { let d = Math.max(0, monthEnd() - Date.now()) / 1000; const dd = Math.floor(d / 86400); d %= 86400; const p = n => String(Math.floor(n)).padStart(2, "0"); return `${dd}d ${p(d / 3600)}:${p(d % 3600 / 60)}:${p(d % 60)}`; };
const avatarFor = (uid, given) => given || ["priya", "kabir", "aarav", "zoya"][[...String(uid)].reduce((a, c) => a + c.charCodeAt(0), 0) % 4];
const CATS = [["tech", "Tech", "earbuds"], ["fashion", "Fashion", "jacket"], ["shoes", "Shoes", "sneakers"], ["food", "Food", "burger"], ["events", "Events", "ticket"], ["phone", "Phones", "phone"], ["coffee", "Café", "coffee"], ["other", "Other", "gift"]];
const DROPS = [
  { id: "cashback", name: "₹150 cashback", cost: 300, art: "cashback", tag: "lilac", note: "Partner offer" },
  { id: "tote", name: "Clutch tote bag", cost: 600, art: "tote", tag: "lime", note: "Limited run" },
  { id: "coldbrew", name: "Free cold brew", cost: 180, art: "coffee", tag: "aqua", note: "Partner café" },
  { id: "mystery", name: "Mystery box", cost: 900, art: "gift", tag: "blush", note: "Ends Sunday" }
];
const BONUS = 100;
const SEEN = "clutch.seenIntro";
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const EXTRA_I = {
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4.2-6.5 8-6.5s7 2.1 8 6.5"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1c4.2-3.9 6.6-9.6 6.6-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.1 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.8 28.3c-.4-1.3-.7-2.8-.7-4.3s.3-3 .7-4.3V14H4.5C3 17 2.2 20.4 2.2 24s.8 7 2.3 10l7.3-5.7z"/><path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 6.9 4.5 14l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>'
};

/* ---------------- state ---------------- */
const s = { screen: "splash", onb: 0, filter: "waiting", detail: null, sheet: null, authMode: "in", authErr: "", busy: false, splashDone: false,
  draft: { url: "", name: "", price: "", art: "earbuds", cat: "tech", len: 48 }, setup: null };
let d = { ready: false, items: [], claims: [], members: [], messages: [] };
let live = null, store = null, bonusChecked = false;

function stats() {
  const mk = monthKey(Date.now());
  const decided = d.items.filter(i => i.state && i.decidedAt && monthKey(i.decidedAt) === mk);
  const held = decided.filter(i => i.state === "skip").length, impulse = decided.length - held;
  const fresh = decided.length === 0;
  const score = fresh ? 100 : Math.round(100 * held / decided.length);
  const skips = d.items.filter(i => i.state === "skip");
  const stash = skips.reduce((t, i) => t + i.price, 0);
  const coins = skips.reduce((t, i) => t + Math.floor(i.price / 20), 0) - d.claims.reduce((t, c) => t + (c.cost || 0), 0);
  const me = d.members.find(m => m.uid === (store && store.uid));
  return { held, impulse, fresh, score, ok: score >= 75, stash, coins, open: d.items.filter(i => !i.state), mySaved: me ? me.saved || 0 : 0 };
}
function needed(st) { let h = st.held, n = 0; const t = st.held + st.impulse; while (100 * h / (t + n) < 75) { h++; n++; } return n; }
const scoreAfter = (st, skip) => Math.round(100 * (st.held + (skip ? 1 : 0)) / (st.held + st.impulse + 1));

/* ---------------- routing ---------------- */
function signedInHome() {
  if (!d.user) return ls.get(SEEN) ? "auth" : "onb";
  if (!d.profile) return "setup";
  return "home";
}
const APP = ["home", "hold", "detail", "add", "squad", "rewards"];
function route() {
  if (s.screen === "splash") { if (s.splashDone && d.ready) s.screen = signedInHome(); return; }
  if (store.mode === "demo") return;
  if (!d.user && (APP.includes(s.screen) || s.screen === "setup")) s.screen = "auth";
  if (d.user && !d.profile && s.screen !== "setup" && s.screen !== "onb") s.screen = "setup";
  if (d.user && d.profile && (s.screen === "auth" || s.screen === "setup")) s.screen = "home";
}

/* ---------------- screens ---------------- */
function splash() {
  return `<button class="splash" data-act="splash" aria-label="Clutch. Tap to start">
    <span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>
    <svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="${C.ink}"/>
      <path class="arc" d="M22.6 10.4A8.2 8.2 0 1 0 22.6 21.6" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>
      <circle class="coin" cx="17.4" cy="16" r="3.8" fill="${C.lime}"/></svg>
    <span class="word">clutch<b>.</b></span>
    <span class="tag">Hold it <i>/</i> skip it <i>/</i> stack it</span>
    <span class="load"><i></i></span></button>`;
}

const ONB = [
  { art: "hourglass", t: "Hold it before you cop it", p: "Drop any product link into Clutch. A timer starts and you see what it really costs in hours of grind. No cap." },
  { art: "vault", t: "Skip it. Stash it. Take the W.", p: "Every buy you skip counts toward your Stash and stacks coins. Lowkey a cheat code." },
  { art: "beach", t: "Stay above 75 or it's an L", p: "Dip under 75 and your rewards freeze. The squad is counting on you for the trip, fr." }
];
function onb() {
  const o = ONB[s.onb], last = s.onb === ONB.length - 1;
  return `<div class="onb">
    <div class="top">${LOGO}<button class="btn small" data-act="onb-skip">Skip</button></div>
    <div class="art-wrap"><div class="frame">${ART[o.art]()}</div></div>
    <div class="copy">
      <div class="dots">${ONB.map((_, i) => `<i class="${i === s.onb ? "on" : ""}"></i>`).join("")}</div>
      <h1 class="h1">${o.t}</h1><p>${o.p}</p>
      <button class="btn primary block" data-act="${last ? "onb-skip" : "onb-next"}">${last ? "Let's gooo" : "Next"}</button>
    </div></div>`;
}

function auth() {
  const up = s.authMode === "up";
  return `<div class="top">${LOGO}</div>
  <div class="pad">
    <div><h1 class="h1">${up ? "Make your account" : "Welcome back"}</h1><p class="muted" style="margin:8px 0 0">${up ? "Takes 20 seconds. Your holds and score sync across devices." : "Sign in to pick up where you left off."}</p></div>
    <button class="btn block gbtn" data-act="google" ${s.busy ? "disabled" : ""}><span class="gicon">${EXTRA_I.google}</span>Continue with Google</button>
    <div class="or"><span>or use email</span></div>
    <form id="f-auth" class="stack" novalidate>
      ${up ? `<label class="lbl" for="a-name">Your name</label><input class="input" id="a-name" autocomplete="given-name" maxlength="40" placeholder="What should we call you?">` : ""}
      <label class="lbl" for="a-email">Email</label><input class="input" id="a-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com">
      <label class="lbl" for="a-pass">Password</label><input class="input" id="a-pass" type="password" autocomplete="${up ? "new-password" : "current-password"}" placeholder="${up ? "At least 6 characters" : "Your password"}">
      ${s.authErr ? `<div class="err" role="alert">${esc(s.authErr)}</div>` : ""}
      <button class="btn primary block" type="submit" ${s.busy ? "disabled" : ""}>${s.busy ? "One sec…" : up ? "Create account" : "Sign in"}</button>
    </form>
    <div class="row-between">
      <button class="link" data-act="auth-toggle">${up ? "Have an account? Sign in" : "New here? Create an account"}</button>
      ${up ? "" : `<button class="link" data-act="reset">Forgot password</button>`}
    </div>
    <div class="panel demo-cta">
      <div class="thumb">${ART.vault()}</div>
      <div><div style="font-weight:520">Just looking?</div><div class="muted" style="font-size:13px">Try Clutch with sample data. Nothing is saved.</div></div>
      <button class="btn small" data-act="demo">Try demo</button>
    </div>
  </div>`;
}

function setup() {
  const st = s.setup || (s.setup = { name: (d.user && d.user.name) || "", wage: 100 });
  return `<div class="top">${LOGO}</div>
  <div class="pad">
    <div><div class="mono muted">Quick setup</div><h1 class="h1">Let's set you up</h1></div>
    <form id="f-setup" class="stack">
      <label class="lbl" for="s-name">Your name</label>
      <input class="input" id="s-name" maxlength="40" required value="${esc(st.name)}" placeholder="What should we call you?">
      <label class="lbl" for="s-wage">What do you earn per hour?</label>
      <div class="field"><span class="muted">₹</span><input id="s-wage" type="number" inputmode="numeric" min="0" max="100000" value="${esc(st.wage)}"><span class="muted" style="padding-right:12px">/hr</span></div>
      <div class="chips">${[50, 100, 200, 500].map(w => `<button type="button" data-wage="${w}">₹${w}/hr</button>`).join("")}</div>
      <p class="muted" style="margin:0;font-size:13px">We use this to show every price in hours of grind. Pocket money counts. Only you can see it.</p>
      <button class="btn primary block" type="submit">Start clutching</button>
    </form>
  </div>`;
}

function topbar() {
  const st = stats(), soon = st.open.filter(i => i.ends - Date.now() < 6 * H).length;
  const me = avatarFor(store.uid, store.mode === "demo" ? "aarav" : null);
  return `<div class="top">${LOGO}<div style="display:flex;gap:8px;align-items:center">
    ${store.mode === "demo" ? `<span class="pill lime">DEMO</span>` : ""}
    <button class="iconbtn" aria-label="Alerts" data-toast="${soon ? `${soon} ${soon === 1 ? "hold ends" : "holds end"} in the next 6 hours. Stay strong.` : "No holds ending soon. You're good."}">${I.bell}</button>
    <button class="avatar" data-act="profile" aria-label="Your profile">${people[me]()}</button></div></div>`;
}

function home() {
  const st = stats(), n = needed(st);
  const recent = [
    ...d.items.filter(i => i.state).map(i => ({ at: i.decidedAt, t: i.state === "skip" ? `Skipped ${i.name}` : `Copped ${i.name} early`, s: i.state === "skip" ? "W, counted in your Stash" : "Clutch Score down, oof", amt: (i.state === "skip" ? "+" : "") + inr(i.price), c: i.state === "skip" ? C.lime : C.blush, up: i.state !== "skip" })),
    ...d.claims.map(c => ({ at: c.at, t: c.cost < 0 ? c.name : `Copped ${c.name}`, s: c.cost < 0 ? "Bonus coins" : "Reward claimed", amt: (c.cost < 0 ? "+" : "−") + Math.abs(c.cost) + " coins", c: C.lilac, up: c.cost > 0 }))
  ].sort((a, b) => b.at - a.at).slice(0, 4);
  return topbar() + `
  <div class="pad">
    <div><div class="mono muted">${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}</div><div class="h2">Wassup ${esc(d.profile.name)}</div><div class="muted" style="font-size:14px">${st.fresh ? "Clean slate this month. Make it count." : st.ok ? "You're in your saving era." : "Time to lock in, bestie."}</div></div>
    <div class="score ${st.ok ? "ok" : "low"}">
      <div class="row"><div><div class="mono">Clutch Score<button class="info" aria-label="How the Clutch Score works" data-toast="${st.fresh ? "Your score is the share of buys you skip this month. Decide on your first hold to start it." : `Your score is the share of buys you skipped this month. ${st.held} skipped out of ${st.held + st.impulse} = ${st.score}.`}">?</button></div><div class="big num">${st.score}<small>/100</small></div></div>
      <span class="pill" style="background:var(--color-paper-white)">${st.fresh ? "CLEAN SLATE" : st.ok ? `${G.spark} W ERA` : `${G.snow} FROZEN`}</span></div>
      <div class="meter"><i style="width:${st.score}%"></i><b></b></div>
      <p>${st.fresh ? "Every buy you skip keeps you up here. Tap + to hold your first one." : st.ok ? "Above 75, you ate. Drops and your month-end bonus are unlocked." : `Under 75, bestie. Skip ${n} more ${n === 1 ? "buy" : "buys"} to unfreeze your rewards.`}</p>
    </div>
    <div class="card boost">
      <div class="thumb">${ART.vault()}</div>
      <div><div class="mono muted">Month-end bonus · +${BONUS} coins</div>
      <div class="timer num" id="timer">${countdown()}</div>
      <div style="font-size:13px" class="muted">${st.ok ? "Finish the month above 75 to bag it. Don't fumble it." : "Under 75 when this hits zero and the bonus is gone. Don't fumble the bag."}</div></div>
    </div>
    <div class="stats">
      <div class="panel stat"><div class="v num">${inr(st.stash)}</div><div class="k">Stacked in your Stash</div></div>
      <div class="panel stat"><div class="v num">${st.coins}</div><div class="k">Clutch coins</div></div>
    </div>
    <div class="sechead"><div class="h2" style="font-size:18px">Make the call</div><button data-go="hold">See all</button></div>
    <div class="rail">${st.open.slice().sort((a, b) => a.ends - b.ends).map(i => `
      <button class="mini" data-detail="${esc(i.id)}"><div class="img">${ART[i.art] ? ART[i.art]() : ART.gift()}</div><div class="n">${esc(i.name)}</div><div class="p num">${inr(i.price)} · ${left(i.ends - Date.now())}</div></button>`).join("") || `<div class="panel" style="width:100%;margin:0 20px"><div class="muted" style="font-size:14px">Nothing on hold. Tap + before your next cop.</div></div>`}
    </div>
    <div class="h2" style="font-size:18px">The receipts</div>
    <div>${recent.map(a => `<div class="act"><div class="dot" style="background:${a.c}">${a.up ? G.up : G.down}</div><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="s">${a.s}</div></div><div class="num" style="font-size:14px">${a.amt}</div></div>`).join("") || `<div class="muted" style="font-size:14px">Your skips and cops will show up here.</div>`}</div>
  </div>`;
}

function hold() {
  const st = stats();
  const list = d.items.filter(i => s.filter === "waiting" ? !i.state : !!i.state);
  return `<div class="top"><div class="title">On hold</div><span class="pill lime">${st.open.length} waiting</span></div>
  <div class="pad">
    <div class="filters" role="group" aria-label="Filter"><button data-filter="waiting" aria-pressed="${s.filter === "waiting"}">Waiting</button><button data-filter="decided" aria-pressed="${s.filter === "decided"}">Decided</button></div>
    ${list.map(i => {
      const over = !i.state && i.ends <= Date.now();
      return `<button class="card item ${i.state ? "done" : ""}" data-detail="${esc(i.id)}">
        <div class="thumb">${(ART[i.art] || ART.gift)()}</div>
        <div style="min-width:0">
          <div class="n">${esc(i.name)}</div><div class="muted" style="font-size:13px">${esc(i.shop) || "&nbsp;"}</div>
          <div class="line"><span class="num" style="font-weight:520">${inr(i.price)}</span>
          ${i.state ? `<span class="pill ${i.state === "skip" ? "lime" : "blush"}">${i.state === "skip" ? `${G.check} W` : "COPPED"}</span>` : `<span class="pill ${over ? "blush" : "aqua"} num">${over ? "Make the call" : left(i.ends - Date.now())}</span>`}</div>
        </div></button>`;
    }).join("") || `<div class="panel" style="text-align:center"><div class="muted">${s.filter === "waiting" ? "Nothing waiting. Main character move: tap + before you cop." : "Your Ws and Ls will show up here."}</div></div>`}
  </div>`;
}

function detail() {
  const i = d.items.find(x => x.id === s.detail);
  if (!i) { s.screen = "hold"; return hold(); }
  const st = stats(), wage = d.profile.wage || 100;
  const total = (i.holdHours || 48) * H, frac = i.state ? 1 : Math.min(1, Math.max(0, 1 - (i.ends - Date.now()) / total));
  const R = 38, L = 2 * Math.PI * R, over = !i.state && i.ends <= Date.now();
  return `<div class="hero">${(ART[i.art] || ART.gift)()}<button class="iconbtn back" data-back aria-label="Back">${I.back}</button></div>
  <div class="pad">
    <div style="display:flex;gap:16px;align-items:center;justify-content:space-between">
      <div style="min-width:0"><div class="mono muted">${esc(i.shop) || "On hold"}</div><div class="h2">${esc(i.name)}</div><div class="num" style="font-size:22px;font-weight:520;margin-top:4px">${inr(i.price)}</div>
      ${i.url ? `<a class="link" href="${esc(/^https?:\/\//i.test(i.url) ? i.url : "https://" + i.url)}" target="_blank" rel="noopener noreferrer">Open product link</a>` : ""}</div>
      <svg class="ring" viewBox="0 0 88 88" aria-label="Hold progress"><circle cx="44" cy="44" r="${R}" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="44" cy="44" r="${R}" fill="none" stroke="var(--color-electric-indigo)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - frac)}" transform="rotate(-90 44 44)"/><text x="44" y="49" text-anchor="middle" font-size="12" font-family="var(--font-figmamono)" fill="var(--fg)">${i.state ? "done" : over ? "time's up" : left(i.ends - Date.now())}</text></svg>
    </div>
    <div class="facts">
      <div class="panel"><div class="v num">${wage ? Math.max(1, Math.ceil(i.price / wage)) + " hrs" : "—"}</div><div class="k">of grinding at ₹${wage}/hr</div></div>
      <div class="panel"><div class="v num">${inr(future(i.price))}</div><div class="k">in 5 years. Future you says thx</div></div>
    </div>
    ${i.state ? `<div class="panel" style="text-align:center">${i.state === "skip" ? "You skipped it. Absolute W." : "You copped this one early. It happens."}</div>
      <button class="link" style="align-self:center" data-remove="${esc(i.id)}">Delete from history</button>` : `
    <div class="panel" style="background:var(--color-aqua-mist);color:var(--ink)">
      <div class="mono">If you skip it (W)</div>
      <div style="margin-top:6px">${inr(i.price)} counts toward your Stash, you get <b style="font-weight:520">+${Math.floor(i.price / 20)} coins</b>, and your score goes to <b style="font-weight:520">${scoreAfter(st, true)}</b>.</div>
    </div>
    <div class="actions"><button class="btn" data-buy="${esc(i.id)}">Cop anyway</button><button class="btn primary" data-skip="${esc(i.id)}">Skip &amp; stash</button></div>
    <p class="muted" style="margin:0;font-size:12px;text-align:center">Skipping logs the amount in Clutch. Move the cash to your savings account or UPI wallet yourself.</p>`}
  </div>`;
}

function add() {
  const x = s.draft, wage = d.profile.wage || 100, price = +x.price || 0;
  return `<div class="top"><div class="title">Hold up</div></div>
  <div class="pad">
    <p style="margin:0" class="muted">Before you cop, put it on hold. Paste the link if you have it.</p>
    <form id="f-add" class="stack" novalidate>
      <label class="lbl" for="x-url">Product link (optional)</label>
      <div class="field"><span class="muted" style="display:grid">${I.link}</span><input id="x-url" type="text" inputmode="url" autocomplete="off" autocapitalize="off" placeholder="Paste any link, like shop.com/item" value="${esc(x.url)}"></div>
      <label class="lbl" for="x-name">What is it?</label>
      <input class="input" id="x-name" maxlength="80" placeholder="e.g. Retro running sneakers" value="${esc(x.name)}">
      <label class="lbl" for="x-price">Price</label>
      <div class="field"><span class="muted">₹</span><input id="x-price" type="number" inputmode="numeric" min="1" max="10000000" placeholder="2499" value="${esc(x.price)}"></div>
      <div class="lbl">Category</div>
      <div class="cats">${CATS.map(([k, l, a]) => `<button type="button" class="cat" data-cat="${k}" aria-pressed="${x.cat === k}"><span class="thumb">${ART[a]()}</span>${l}</button>`).join("")}</div>
      <div class="lbl">How long can you hold out?</div>
      <div class="filters" role="group" aria-label="Hold length">${[24, 48, 72].map(h => `<button type="button" data-len="${h}" aria-pressed="${x.len === h}">${h}h</button>`).join("")}</div>
      <div class="facts" id="x-facts">${factsHtml(price, wage)}</div>
      <button class="btn primary block" type="submit">Hold it for ${x.len}h</button>
    </form>
  </div>`;
}
const factsHtml = (price, wage) => price > 0
  ? `<div class="panel"><div class="v num">${wage ? Math.max(1, Math.ceil(price / wage)) + " hrs" : "—"}</div><div class="k">of grind</div></div><div class="panel"><div class="v num">${inr(future(price))}</div><div class="k">in 5 years</div></div>`
  : `<div class="panel" style="grid-column:1/-1"><div class="muted" style="font-size:14px">Add a price to see what it really costs you.</div></div>`;

function squad() {
  if (!d.squad) return noSquad();
  const st = stats(), sq = d.squad, goal = sq.goal || 1, n = Math.max(1, d.members.length);
  const share = goal / n, total = d.members.reduce((t, m) => t + (m.saved || 0), 0), pct = Math.min(100, Math.round(100 * total / goal));
  const days = sq.deadline ? Math.max(0, Math.ceil((sq.deadline - Date.now()) / D)) : null;
  const free = Math.max(0, st.stash - st.mySaved);
  const myInvite = (d.members.find(m => m.invite) || {}).invite || d.invite;
  const members = d.members.slice().sort((a, b) => (b.saved || 0) - (a.saved || 0));
  return `<div class="top"><div class="title">Squad</div>${store.mode === "demo" ? `<span class="pill lime">DEMO</span>` : ""}</div>
  <div class="pad">
    <div class="banner">${ART.beach()}
      <div class="over"><div style="min-width:0"><div class="mono">${esc(sq.name)}</div><div class="h2 num">${inr(total)}</div></div><span class="pill lime">${days === null ? "NO DEADLINE" : days + " DAYS LEFT"}</span></div>
    </div>
    <div><div class="meter" style="background:var(--line);margin:4px 0 8px"><i style="width:${pct}%;background:var(--color-electric-indigo)"></i></div>
    <div class="muted" style="font-size:13px">${pct}% of ${inr(goal)}. That's ${inr(share)} each for ${n} ${n === 1 ? "person" : "people"}. No one gets left behind.</div></div>
    <div class="card" style="padding:4px 16px">${members.map(m => {
      const on = (m.saved || 0) >= share * .7, w = Math.min(100, 100 * (m.saved || 0) / share), me = m.uid === store.uid;
      return `<div class="member"><div class="avatar">${people[avatarFor(m.uid, m.avatar)]()}</div>
        <div style="min-width:0"><div style="font-size:14px;font-weight:450">${esc(m.name)}${me ? " (you)" : ""}</div><div class="bar"><i style="width:${w}%;background:${on ? "var(--good)" : "var(--warn)"}"></i></div></div>
        <div style="text-align:right"><div class="num" style="font-size:14px">${inr(m.saved)}</div><div style="font-size:11px;color:var(--${on ? "good" : "warn"})">${on ? "Locked in" : "Slacking"}</div></div></div>`;
    }).join("")}</div>
    <form id="f-contrib" class="card stack" style="gap:10px">
      <div style="font-weight:520">Add to the goal</div>
      <div class="muted" style="font-size:13px">You have ${inr(free)} in your Stash that isn't in a goal yet.</div>
      <div class="field"><span class="muted">₹</span><input id="c-amt" type="number" inputmode="numeric" min="1" placeholder="${Math.min(free, 500) || 500}" aria-label="Amount to add"><button class="btn primary small" type="submit">Add</button></div>
    </form>
    <div class="card stack" style="gap:10px">
      <div style="font-weight:520">Squad chat</div>
      ${d.messages.slice(0, 5).map(m => `<div style="display:grid;grid-template-columns:32px minmax(0,1fr);gap:10px;align-items:start"><div class="avatar" style="width:32px;height:32px">${people[avatarFor(m.from, (d.members.find(x => x.uid === m.from) || {}).avatar)]()}</div><div style="min-width:0"><div class="muted" style="font-size:12px">${esc(m.name)} · ${ago(m.at)}</div><div style="font-size:14px;overflow-wrap:anywhere">${esc(m.text)}</div></div></div>`).join("") || `<div class="muted" style="font-size:13px">No messages yet. Hype the squad up.</div>`}
      <div class="chips">${["Lock in fr", "Goa won't fund itself", "W, keep going"].map(t => `<button type="button" data-say="${esc(t)}">${t}</button>`).join("")}</div>
      <form id="f-msg" class="field"><input id="m-text" maxlength="200" placeholder="Send a nudge" aria-label="Message"><button class="btn primary small" type="submit">Send</button></form>
    </div>
    ${myInvite ? `<div class="panel" style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div><div class="mono muted">Invite code</div><div class="num" style="font-size:22px;font-weight:520;letter-spacing:2px">${esc(myInvite)}</div></div><button class="btn small" data-copy="${esc(myInvite)}">${EXTRA_I.copy.replace("<svg", '<svg class="g"')} Copy</button></div>` : ""}
    ${store.mode === "live" ? `<button class="link" style="align-self:center;color:var(--warn)" data-act="leave">Leave squad</button>` : ""}
  </div>`;
}
const ago = t => { const m = Math.round((Date.now() - t) / 60e3); return m < 1 ? "now" : m < 60 ? m + "m ago" : m < 1440 ? Math.round(m / 60) + "h ago" : Math.round(m / 1440) + "d ago"; };

function noSquad() {
  const dl = new Date(Date.now() + 60 * D).toISOString().slice(0, 10);
  return `<div class="top"><div class="title">Squad</div></div>
  <div class="pad">
    <div class="banner">${ART.squadArt()}</div>
    <div><h1 class="h1" style="font-size:26px">Save for something with your people</h1><p class="muted" style="margin:6px 0 0">A trip, a concert, a gift. Everyone sees who's locked in and who's slacking.</p></div>
    <form id="f-squad" class="card stack">
      <div style="font-weight:520">Start a squad</div>
      <label class="lbl" for="q-name">Goal name</label><input class="input" id="q-name" maxlength="40" placeholder="Goa, January">
      <label class="lbl" for="q-goal">Total goal</label><div class="field"><span class="muted">₹</span><input id="q-goal" type="number" inputmode="numeric" min="100" placeholder="48000"></div>
      <label class="lbl" for="q-date">Deadline</label><input class="input" id="q-date" type="date" value="${dl}">
      <button class="btn primary block" type="submit" ${s.busy ? "disabled" : ""}>Create squad</button>
    </form>
    <form id="f-join" class="card stack">
      <div style="font-weight:520">Got an invite code?</div>
      <div class="field"><input id="j-code" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="ABC123" aria-label="Invite code" style="letter-spacing:2px;text-transform:uppercase"><button class="btn primary small" type="submit" ${s.busy ? "disabled" : ""}>Join</button></div>
    </form>
  </div>`;
}

function rewards() {
  const st = stats(), wk = weekKey(Date.now());
  return `<div class="top"><div class="title">Rewards</div><span class="pill lilac num">${st.coins} coins</span></div>
  <div class="pad">
    <div class="score ${st.ok ? "ok" : "low"}" style="display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:12px;align-items:center">
      <div><div class="mono">${st.ok ? `${G.spark} Drops are live` : `${G.snow} Drops frozen`}</div>
      <div class="h2" style="margin-top:4px">${st.ok ? "Treat yourself, you earned it" : `Score ${st.score}. Need 75.`}</div>
      <p style="margin-top:6px">${st.ok ? "You're above 75, so this week's drops are open. Go off." : `Skip ${needed(st)} more ${needed(st) === 1 ? "buy" : "buys"} to unlock this week's drops. Don't miss out.`}</p></div>
      <div style="width:92px;height:92px;border-radius:16px;overflow:hidden">${ART.gift()}</div>
    </div>
    <div class="sechead"><div class="h2" style="font-size:18px">This week's drops</div><span class="mono muted">Resets Monday</span></div>
    <div class="drops">${DROPS.map(r => {
      const got = d.claims.some(c => c.id === `${r.id}-${wk}`), can = st.ok && st.coins >= r.cost && !got;
      return `<div class="drop"><div class="img">${ART[r.art]()}<span class="pill ${r.tag}" style="background:var(--color-paper-white)">${r.note}</span></div>
        <div class="body"><div class="n">${r.name}</div><div class="c num">${r.cost} coins</div>
        <button class="btn small ${can ? "primary" : ""}" data-redeem="${r.id}" ${can ? "" : "disabled"}>${got ? `${G.check} Copped` : !st.ok ? "Frozen" : st.coins < r.cost ? "Not yet" : "Cop it"}</button></div></div>`;
    }).join("")}</div>
    <div class="panel" style="font-size:14px"><b style="font-weight:520">How coins work.</b> <span class="muted">Every ₹20 you skip earns 1 coin. Coins never expire, no cap. Drops only open while your Clutch Score is 75 or more. Rewards are previews in this version.</span></div>
  </div>`;
}

function buySheet() {
  const i = d.items.find(x => x.id === s.sheet.id); if (!i) return "";
  const st = stats(), after = scoreAfter(st, false), drop = st.ok && after < 75;
  return `<div class="scrim" data-close><div class="sheet" role="dialog" aria-label="Confirm purchase">
    <div class="grab"></div>
    <div style="display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px;align-items:center"><div class="thumb">${(ART[i.art] || ART.gift)()}</div><div><div style="font-weight:520">Cop the ${esc(i.name.toLowerCase())} rn?</div><div class="muted num" style="font-size:14px">${left(i.ends - Date.now())} left on your hold</div></div></div>
    <div class="panel" style="background:var(--color-blush);color:var(--ink)">Your Clutch Score goes from <b style="font-weight:520">${st.score}</b> to <b style="font-weight:520">${after}</b>.${drop ? " That's under 75, so your rewards freeze. Big L." : " Is it really worth it tho?"}</div>
    <div class="actions"><button class="btn" data-confirm-buy="${esc(i.id)}">Cop anyway</button><button class="btn primary" data-skip="${esc(i.id)}">Nah, skip it</button></div>
  </div></div>`;
}
function profileSheet() {
  const demo = store.mode === "demo";
  return `<div class="scrim" data-close><div class="sheet" role="dialog" aria-label="Your profile">
    <div class="grab"></div>
    <div style="display:flex;gap:12px;align-items:center"><div class="avatar" style="width:52px;height:52px">${people[avatarFor(store.uid, demo ? "aarav" : null)]()}</div>
      <div style="min-width:0"><div style="font-weight:520">${esc(d.profile.name)}</div><div class="muted" style="font-size:13px;overflow-wrap:anywhere">${demo ? "Demo mode. Nothing is saved." : esc(d.user.email || "Signed in with Google")}</div></div></div>
    <form id="f-profile" class="stack">
      <label class="lbl" for="p-name">Name</label><input class="input" id="p-name" maxlength="40" value="${esc(d.profile.name)}">
      <label class="lbl" for="p-wage">Earnings per hour</label>
      <div class="field"><span class="muted">₹</span><input id="p-wage" type="number" inputmode="numeric" min="0" value="${esc(d.profile.wage)}"><span class="muted" style="padding-right:12px">/hr</span></div>
      <button class="btn primary block" type="submit">Save</button>
    </form>
    <button class="btn block" data-act="${demo ? "exit-demo" : "signout"}">${demo ? "Exit demo" : "Sign out"}</button>
  </div></div>`;
}

/* ---------------- render ---------------- */
const TABS = [["home", "Home", I.home], ["hold", "On hold", I.hold], ["add", "", I.plus], ["squad", "Squad", I.squad], ["rewards", "Rewards", I.gift]];
const view = $("view"), tabbar = $("tabbar");
const SCREENS = { splash, onb, auth, setup, home, hold, detail, add, squad, rewards };
function render(keepScroll) {
  route();
  const y = view.scrollTop;
  const focus = document.activeElement && document.activeElement.id;
  view.innerHTML = SCREENS[s.screen]() + (s.sheet ? (s.sheet.kind === "buy" ? buySheet() : profileSheet()) : "");
  view.scrollTop = keepScroll ? y : 0;
  if (focus && keepScroll) { const el = $(focus); if (el) el.focus(); }
  const inApp = APP.includes(s.screen);
  tabbar.hidden = !inApp;
  if (inApp) {
    const cur = s.screen === "detail" ? "hold" : s.screen, open = stats().open.length;
    tabbar.innerHTML = TABS.map(([k, l, ic]) => k === "add"
      ? `<button class="add" data-go="add" aria-label="Put a buy on hold">${ic}</button>`
      : `<button data-go="${k}" ${cur === k ? 'aria-current="page"' : ""}>${ic}<span>${l}</span>${k === "hold" && open ? `<span class="badge num">${open}</span>` : ""}</button>`).join("");
  }
}
function toast(msg, win, undo) {
  const t = $("toast");
  t.innerHTML = `${win ? G.spark : ""}<span></span>${undo ? '<button type="button">Undo</button>' : ""}`;
  t.querySelector("span").textContent = msg;
  t.classList.toggle("win", !!win); t.classList.add("show");
  if (undo) t.querySelector("button").onclick = () => { undo(); t.classList.remove("show"); };
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("show"), undo || win ? 4000 : 2600);
}
const fail = e => { console.warn(e); toast(e && e.code === "permission-denied" ? "That didn't save. Check your connection and try again." : "Something went wrong. Try again."); };

/* ---------------- actions ---------------- */
async function decide(id, how) {
  const i = d.items.find(x => x.id === id); if (!i || i.state) return;
  const before = stats();
  s.sheet = null;
  try { await store.decide(id, how); } catch (e) { return fail(e); }
  const after = stats(), undo = () => store.decide(id, null).then(() => toast("Undone. Back on hold.")).catch(fail);
  render(true);
  if (how === "skip") toast(!before.ok && after.ok ? `Score ${after.score}. Rewards unfrozen, you ate.` : `${inr(i.price)} stashed. +${Math.floor(i.price / 20)} coins. W.`, true, undo);
  else toast(before.ok && !after.ok ? `Score ${after.score}. Rewards frozen. That's an L.` : `Copped. Clutch Score now ${after.score}.`, false, undo);
}
function useDemo() {
  store = new DemoStore(data => { d = data; render(true); });
  d = store.data; s.screen = "home"; s.sheet = null; render();
}
function useLive() {
  if (!live) live = new LiveStore(data => { d = data; maybeBonus(); render(true); });
  store = live; d = live.data; s.sheet = null; s.screen = signedInHome(); render();
}
async function maybeBonus() {
  if (bonusChecked || !d.user || !d.profile || store !== live) return;
  bonusChecked = true;
  const n = new Date(), last = new Date(n.getFullYear(), n.getMonth() - 1, 15).getTime(), mk = monthKey(last);
  const dec = d.items.filter(i => i.state && i.decidedAt && monthKey(i.decidedAt) === mk);
  if (!dec.length || 100 * dec.filter(i => i.state === "skip").length / dec.length < 75) return;
  if (d.claims.some(c => c.id === "bonus-" + mk)) return;
  try { await store.claim("bonus-" + mk, -BONUS, "Month-end bonus"); toast(`Last month you finished above 75. +${BONUS} coins.`, true); } catch {}
}
const authMsg = e => ({
  "auth/invalid-email": "That email doesn't look right.",
  "auth/missing-password": "Add a password.",
  "auth/weak-password": "Use at least 6 characters for your password.",
  "auth/email-already-in-use": "There's already an account with that email. Sign in instead.",
  "auth/invalid-credential": "Email or password is wrong. Try again or reset your password.",
  "auth/user-not-found": "No account with that email. Create one instead.",
  "auth/wrong-password": "Email or password is wrong.",
  "auth/too-many-requests": "Too many tries. Wait a minute and try again.",
  "auth/popup-closed-by-user": "",
  "auth/cancelled-popup-request": "",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/operation-not-allowed": "This sign-in method isn't switched on yet.",
  "auth/configuration-not-found": "Sign-in isn't set up for Clutch yet. Try again in a bit.",
  "auth/internal-error": "Sign-in isn't set up for Clutch yet. Try again in a bit.",
  "auth/unauthorized-domain": "Sign-in isn't allowed on this website address yet."
}[e.code] ?? "Couldn't sign you in. Try again.");

document.getElementById("device").addEventListener("click", async e => {
  const t = e.target.closest("button, [data-close]"); if (!t) return;
  const a = t.dataset;
  if (a.close !== undefined) { if (e.target === t) { s.sheet = null; render(true); } return; }
  if (a.act === "splash") { s.splashDone = true; return render(); }
  if (a.act === "onb-next") { s.onb++; return render(); }
  if (a.act === "onb-skip") { ls.set(SEEN, "1"); s.screen = "auth"; return render(); }
  if (a.act === "auth-toggle") { s.authMode = s.authMode === "up" ? "in" : "up"; s.authErr = ""; return render(); }
  if (a.act === "google") { s.busy = true; s.authErr = ""; render(true); try { await live.google(); } catch (err) { s.authErr = authMsg(err); } s.busy = false; return render(true); }
  if (a.act === "reset") { const em = ($("a-email") || {}).value; if (!em) { s.authErr = "Type your email above, then tap Forgot password."; return render(true); } try { await live.resetPassword(em.trim()); toast("Check your inbox for a reset link."); } catch (err) { s.authErr = authMsg(err); render(true); } return; }
  if (a.act === "demo") return useDemo();
  if (a.act === "exit-demo") return useLive();
  if (a.act === "profile") { s.sheet = { kind: "profile" }; return render(true); }
  if (a.act === "signout") { s.sheet = null; await live.signOut(); s.screen = "auth"; bonusChecked = false; return render(); }
  if (a.act === "leave") { if (t.dataset.sure) { try { await store.leaveSquad(); toast("You left the squad."); } catch (err) { fail(err); } return; } t.dataset.sure = "1"; t.textContent = "Tap again to leave"; return; }
  if (a.wage) { $("s-wage").value = a.wage; return; }
  if (a.go) { s.screen = a.go; s.detail = null; s.sheet = null; return render(); }
  if (a.detail) { s.screen = "detail"; s.detail = a.detail; return render(); }
  if (a.back !== undefined) { s.screen = "hold"; return render(); }
  if (a.filter) { s.filter = a.filter; return render(true); }
  if (a.skip) return decide(a.skip, "skip");
  if (a.buy) { s.sheet = { kind: "buy", id: a.buy }; return render(true); }
  if (a.confirmBuy) return decide(a.confirmBuy, "buy");
  if (a.remove) { try { await store.removeItem(a.remove); s.screen = "hold"; render(); toast("Deleted from your history."); } catch (err) { fail(err); } return; }
  if (a.cat) { const c = CATS.find(x => x[0] === a.cat); s.draft.cat = c[0]; s.draft.art = c[2]; return render(true); }
  if (a.len) { s.draft.len = +a.len; return render(true); }
  if (a.redeem) {
    const r = DROPS.find(x => x.id === a.redeem);
    try { await store.claim(`${r.id}-${weekKey(Date.now())}`, r.cost, r.name); toast(`${r.name} copped. Enjoy, you earned it.`, true); } catch (err) { err.message === "already-claimed" ? toast("You already copped this one this week.") : fail(err); }
    return;
  }
  if (a.say) { try { await store.sendMessage(a.say); toast("Nudge sent."); } catch (err) { fail(err); } return; }
  if (a.copy) {
    try { await navigator.clipboard.writeText(a.copy); toast("Invite code copied. Send it to the besties."); }
    catch { toast(`Your invite code is ${a.copy}`); }
    return;
  }
  if (a.toast) return toast(a.toast);
});

view.addEventListener("input", e => {
  const id = e.target.id, v = e.target.value;
  if (id === "x-url") { s.draft.url = v; }
  if (id === "x-name") s.draft.name = v;
  if (id === "x-price") { s.draft.price = v; const f = $("x-facts"); if (f) f.innerHTML = factsHtml(+v || 0, d.profile.wage || 100); }
  if (id === "s-name" && s.setup) s.setup.name = v;
  if (id === "s-wage" && s.setup) s.setup.wage = v;
});

view.addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target.id, val = id => ($(id) ? $(id).value.trim() : "");
  if (f === "f-auth") {
    const em = val("a-email"), pw = $("a-pass").value;
    if (!em || !pw) { s.authErr = "Add your email and password."; return render(true); }
    s.busy = true; s.authErr = ""; render(true);
    try { s.authMode === "up" ? await live.emailSignUp(val("a-name"), em, pw) : await live.emailSignIn(em, pw); }
    catch (err) { s.authErr = authMsg(err); }
    s.busy = false; return render(true);
  }
  if (f === "f-setup") {
    const name = val("s-name"), wage = +val("s-wage");
    if (!name) return toast("Add your name first.");
    try { await store.saveProfile({ name, wage: wage >= 0 ? wage : 100 }); ls.set(SEEN, "1"); s.screen = "home"; render(); toast(`Welcome to Clutch, ${name}.`, true); } catch (err) { fail(err); }
    return;
  }
  if (f === "f-profile") {
    const name = val("p-name"), wage = +val("p-wage");
    if (!name) return toast("Name can't be empty.");
    try { await store.saveProfile({ name, wage }); s.sheet = null; render(true); toast("Saved."); } catch (err) { fail(err); }
    return;
  }
  if (f === "f-add") {
    const x = s.draft, price = Math.round(+x.price);
    if (!x.name.trim()) return toast("Add what you're about to buy.");
    if (!(price > 0)) return toast("Add a price above ₹0.");
    const host = x.url.trim().replace(/^[a-z]+:\/\//i, "").replace(/^www\./i, "").split(/[\/?#\s]/)[0];
    try {
      await store.addItem({ ...x, price, shop: host });
      s.draft = { url: "", name: "", price: "", art: x.art, cat: x.cat, len: x.len };
      s.screen = "hold"; s.filter = "waiting"; render();
      toast(`${x.len}h hold started. Future you says thanks.`);
    } catch (err) { fail(err); }
    return;
  }
  if (f === "f-squad") {
    const name = val("q-name"), goal = +val("q-goal"), date = val("q-date");
    if (!name) return toast("Name your goal, like Goa, January.");
    if (!(goal >= 100)) return toast("Set a goal of at least ₹100.");
    s.busy = true; render(true);
    try { const code = await store.createSquad({ name, goal, deadline: date ? new Date(date + "T23:59:00").getTime() : null }); toast(`Squad created. Invite code ${code}.`, true); }
    catch (err) { err.message === "demo" ? toast("Squads need an account. Exit the demo to make one.") : fail(err); }
    s.busy = false; return render(true);
  }
  if (f === "f-join") {
    const code = val("j-code");
    if (code.length < 4) return toast("Type the invite code your friend sent.");
    s.busy = true; render(true);
    try { await store.joinSquad(code); toast("You're in. Let's get it.", true); }
    catch (err) { toast(err.message === "bad-code" ? "That code doesn't match any squad. Check it and try again." : err.message === "demo" ? "Squads need an account. Exit the demo to join one." : "Couldn't join. The squad may be full (8 max)."); }
    s.busy = false; return render(true);
  }
  if (f === "f-contrib") {
    const amt = Math.round(+val("c-amt")), st = stats(), free = Math.max(0, st.stash - st.mySaved);
    if (!(amt > 0)) return toast("Type an amount to add.");
    if (amt > free) return toast(`You only have ${inr(free)} in your Stash that isn't in a goal yet. Skip more buys to add more.`);
    try { await store.addToSquad(amt); toast(`${inr(amt)} added to ${d.squad.name}.`, true); } catch (err) { fail(err); }
    return;
  }
  if (f === "f-msg") {
    const text = val("m-text"); if (!text) return;
    try { await store.sendMessage(text); $("m-text").value = ""; } catch (err) { fail(err); }
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && s.sheet) { s.sheet = null; render(true); } });

/* ---------------- boot ---------------- */
setInterval(() => { const t = $("timer"); if (t) t.textContent = countdown(); }, 1000);
setTimeout(() => { s.splashDone = true; if (s.screen === "splash") render(); }, 2600);
try { useLive(); } catch (e) { console.warn(e); store = new DemoStore(x => { d = x; render(true); }); }
s.screen = "splash";
render();
