// Clutch illustrations, icons, glyphs and logo. Drawn with the design-system palette.
/* ---------------- Illustrations (inline SVG, drawn with the system palette) ---------------- */
const C = { ink: "#000", w: "#fff", lime: "#e4ff97", lilac: "#c4baff", blush: "#ffc9c1", aqua: "#c7f8fb", teal: "#33dfdf", indigo: "#4d49fc", cyan: "#00b6ff", green: "#24cb71", orange: "#ff7237", mustard: "#b98e01", mist: "#e2e2e2" };
const svg = (bg, body, vb = "0 0 200 200") => `<svg class="art" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100%" height="100%" fill="${bg}"/>${body}</svg>`;
const S = `stroke="${C.ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

const ART = {
  earbuds: () => svg(C.aqua, `
    <circle cx="160" cy="40" r="22" fill="${C.teal}"/>
    <rect x="50" y="98" width="100" height="70" rx="34" fill="${C.w}" ${S}/>
    <line x1="56" y1="124" x2="144" y2="124" ${S}/>
    <circle cx="100" cy="146" r="5" fill="${C.green}"/>
    <g transform="rotate(-18 72 70)"><rect x="58" y="38" width="30" height="40" rx="15" fill="${C.w}" ${S}/><rect x="66" y="72" width="12" height="30" rx="6" fill="${C.w}" ${S}/></g>
    <g transform="rotate(18 128 70)"><rect x="112" y="38" width="30" height="40" rx="15" fill="${C.w}" ${S}/><rect x="120" y="72" width="12" height="30" rx="6" fill="${C.w}" ${S}/></g>`),
  jacket: () => svg(C.blush, `
    <circle cx="40" cy="40" r="18" fill="${C.orange}" opacity=".8"/>
    <path d="M70 46 L100 60 L130 46 L162 66 L176 150 L150 156 L146 108 L146 172 L54 172 L54 108 L50 156 L24 150 L38 66 Z" fill="${C.cyan}" ${S}/>
    <path d="M100 60 L100 172" ${S}/>
    <path d="M70 46 L84 92 L100 60 L116 92 L130 46" fill="${C.indigo}" ${S}/>
    <rect x="62" y="118" width="24" height="18" rx="3" fill="none" ${S}/><rect x="114" y="118" width="24" height="18" rx="3" fill="none" ${S}/>
    <circle cx="108" cy="110" r="3" fill="${C.ink}"/><circle cx="108" cy="140" r="3" fill="${C.ink}"/>`),
  burger: () => svg(C.lime, `
    <circle cx="166" cy="36" r="14" fill="${C.green}"/>
    <path d="M40 98 C40 54 160 54 160 98 Z" fill="${C.mustard}" ${S}/>
    <circle cx="80" cy="76" r="3" fill="${C.w}"/><circle cx="102" cy="68" r="3" fill="${C.w}"/><circle cx="124" cy="78" r="3" fill="${C.w}"/>
    <path d="M34 106 Q50 96 66 106 T100 106 T134 106 T166 106" fill="none" stroke="${C.green}" stroke-width="10" stroke-linecap="round"/>
    <rect x="40" y="112" width="120" height="18" rx="9" fill="#7a3b16" ${S}/>
    <path d="M38 132 L162 132 L150 146 L126 136 L100 148 L74 136 L50 146 Z" fill="${C.orange}" ${S}/>
    <path d="M40 150 L160 150 C160 170 40 170 40 150 Z" fill="${C.mustard}" ${S}/>`),
  ticket: () => svg(C.lilac, `
    <g transform="rotate(-12 100 100)">
    <path d="M30 64 H170 V88 A12 12 0 0 0 170 112 V136 H30 V112 A12 12 0 0 0 30 88 Z" fill="${C.w}" ${S}/>
    <line x1="128" y1="70" x2="128" y2="130" stroke="${C.ink}" stroke-width="4" stroke-dasharray="6 6"/>
    <text x="44" y="96" font-family="monospace" font-size="15" font-weight="700" fill="${C.ink}">LIVE</text>
    <text x="44" y="116" font-family="monospace" font-size="11" fill="${C.ink}">TIER 2 · GA</text>
    <circle cx="149" cy="100" r="10" fill="${C.orange}" ${S}/></g>
    <path d="M40 170 l6 -14 l6 14 l-14 -9 h16 z" fill="${C.lime}"/>`),
  sneakers: () => svg(C.mist, `
    <circle cx="44" cy="44" r="16" fill="${C.lime}"/>
    <path d="M30 140 L36 96 Q60 94 74 82 L96 108 Q130 114 166 124 Q178 130 174 146 L30 146 Z" fill="${C.w}" ${S}/>
    <path d="M30 146 H174 V156 H30 Z" fill="${C.indigo}" ${S}/>
    <path d="M58 104 L70 116 M68 98 L80 110 M78 92 L88 104" ${S}/>
    <path d="M110 126 Q130 118 150 130" fill="none" stroke="${C.orange}" stroke-width="8" stroke-linecap="round"/>`),
  phone: () => svg(C.aqua, `
    <rect x="62" y="30" width="76" height="140" rx="16" fill="${C.ink}"/>
    <rect x="68" y="38" width="64" height="124" rx="10" fill="${C.lilac}"/>
    <circle cx="100" cy="88" r="20" fill="${C.orange}"/><rect x="80" y="122" width="40" height="8" rx="4" fill="${C.w}"/>
    <circle cx="160" cy="150" r="14" fill="${C.teal}"/>`),
  vault: () => svg(C.lime, `
    <circle cx="160" cy="44" r="16" fill="${C.green}"/>
    <rect x="36" y="56" width="128" height="112" rx="18" fill="${C.indigo}" ${S}/>
    <circle cx="100" cy="112" r="32" fill="${C.w}" ${S}/>
    <circle cx="100" cy="112" r="8" fill="${C.ink}"/>
    <path d="M100 80 V92 M100 132 V144 M68 112 H80 M120 112 H132" ${S}/>
    <rect x="50" y="168" width="18" height="10" rx="3" fill="${C.ink}"/><rect x="132" y="168" width="18" height="10" rx="3" fill="${C.ink}"/>
    <g><circle cx="44" cy="44" r="16" fill="${C.mustard}" ${S}/><text x="44" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="${C.ink}">₹</text></g>`),
  hourglass: () => svg(C.aqua, `
    <circle cx="40" cy="150" r="20" fill="${C.teal}"/>
    <rect x="54" y="28" width="92" height="14" rx="7" fill="${C.ink}"/><rect x="54" y="158" width="92" height="14" rx="7" fill="${C.ink}"/>
    <path d="M64 42 H136 C136 82 104 92 104 100 C104 108 136 118 136 158 H64 C64 118 96 108 96 100 C96 92 64 82 64 42 Z" fill="${C.w}" ${S}/>
    <path d="M76 58 H124 C120 76 104 84 100 92 C96 84 80 76 76 58 Z" fill="${C.orange}"/>
    <path d="M72 152 C76 132 92 128 100 124 C108 128 124 132 128 152 Z" fill="${C.orange}"/>
    <line x1="100" y1="96" x2="100" y2="124" stroke="${C.orange}" stroke-width="3" stroke-dasharray="3 5"/>`),
  beach: () => svg(C.aqua, `
    <circle cx="152" cy="52" r="24" fill="${C.orange}"/>
    <path d="M0 128 Q50 116 100 128 T200 128 V200 H0 Z" fill="${C.teal}"/>
    <path d="M0 150 Q60 136 120 152 T200 148 V200 H0 Z" fill="${C.lime}"/>
    <path d="M56 150 Q60 110 50 74" fill="none" stroke="#7a3b16" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 74 Q28 64 14 76 M50 74 Q70 58 88 66 M50 74 Q44 52 28 46 M50 74 Q64 48 80 44" fill="none" stroke="${C.green}" stroke-width="7" stroke-linecap="round"/>
    <path d="M118 140 L150 112 L170 140 Z" fill="${C.blush}" ${S}/><line x1="150" y1="112" x2="150" y2="148" ${S}/>`, "0 0 200 200"),
  squadArt: () => svg(C.lilac, `
    <circle cx="100" cy="100" r="60" fill="${C.w}" ${S}/>
    <circle cx="78" cy="88" r="14" fill="${C.blush}" ${S}/><circle cx="122" cy="88" r="14" fill="${C.aqua}" ${S}/><circle cx="100" cy="124" r="14" fill="${C.lime}" ${S}/>
    <path d="M78 102 L100 110 L122 102" fill="none" ${S}/>
    <circle cx="40" cy="40" r="12" fill="${C.orange}"/><circle cx="168" cy="160" r="12" fill="${C.indigo}"/>`),
  gift: () => svg(C.blush, `
    <rect x="44" y="84" width="112" height="84" rx="8" fill="${C.indigo}" ${S}/>
    <rect x="36" y="66" width="128" height="26" rx="6" fill="${C.cyan}" ${S}/>
    <rect x="92" y="66" width="16" height="102" fill="${C.lime}" ${S}/>
    <path d="M100 66 C80 40 58 50 70 66 Z M100 66 C120 40 142 50 130 66 Z" fill="${C.orange}" ${S}/>`),
  tote: () => svg(C.lime, `
    <path d="M74 70 C74 40 126 40 126 70" fill="none" stroke="${C.ink}" stroke-width="6"/>
    <path d="M50 70 H150 L142 170 H58 Z" fill="${C.w}" ${S}/>
    <text x="100" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="${C.indigo}" font-family="sans-serif">clutch</text>`),
  coffee: () => svg(C.aqua, `
    <path d="M56 70 H136 L128 166 H64 Z" fill="${C.w}" ${S}/>
    <rect x="50" y="56" width="92" height="16" rx="6" fill="${C.ink}"/>
    <rect x="62" y="104" width="68" height="28" fill="${C.orange}"/>
    <path d="M90 40 Q84 30 92 22 M108 40 Q102 30 110 22" fill="none" ${S}/>`),
  cashback: () => svg(C.lilac, `
    <circle cx="100" cy="100" r="54" fill="${C.mustard}" ${S}/>
    <circle cx="100" cy="100" r="40" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="4 6"/>
    <text x="100" y="114" text-anchor="middle" font-size="40" font-weight="800" fill="${C.ink}">₹</text>
    <path d="M150 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="${C.w}"/>`),
  face: (bg, hair, skin) => svg(bg, `
    <circle cx="100" cy="112" r="50" fill="${skin}"/>
    <path d="M48 104 C48 50 152 50 152 104 C140 84 110 76 80 80 C66 84 56 92 48 104 Z" fill="${hair}"/>
    <circle cx="82" cy="116" r="5" fill="${C.ink}"/><circle cx="118" cy="116" r="5" fill="${C.ink}"/>
    <path d="M86 138 Q100 148 114 138" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
    <path d="M40 200 C40 168 160 168 160 200 Z" fill="${C.indigo}"/>`)
};
const people = {
  aarav: () => ART.face(C.lilac, "#1b1b1b", "#c98b62"),
  priya: () => ART.face(C.lime, "#3b1d0e", "#d9a07a"),
  kabir: () => ART.face(C.aqua, "#4a2a12", "#b87750"),
  zoya:  () => ART.face(C.blush, "#111", "#e0b08a")
};

/* ---------------- Icons ---------------- */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>',
  hold: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  squad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M15.5 14.6c2.8-.4 5.2 1.2 6 4.4"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8C10 4 6 4 7.5 8M12 8c2-4 6-4 4.5 0"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>'
};
/* Glyphs: small line icons in the system's ink style, used instead of emoji */
const g = d => `<svg class="g" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const G = {
  spark: g('<path d="M8 1.5v4M8 10.5v4M1.5 8h4M10.5 8h4M3.5 3.5l2 2M10.5 10.5l2 2M12.5 3.5l-2 2M5.5 10.5l-2 2"/>'),
  snow: g('<path d="M8 1.5v13M2.4 4.75l11.2 6.5M2.4 11.25l11.2-6.5M6 2.8 8 4.5l2-1.7M6 13.2l2-1.7 2 1.7"/>'),
  check: g('<path d="M3 8.5 6.5 12 13 4.5"/>'),
  down: g('<path d="M8 2.5v11M3.5 9 8 13.5 12.5 9"/>'),
  up: g('<path d="M8 13.5v-11M3.5 7 8 2.5 12.5 7"/>')
};
/* Logo: a bold "C" gripping a lime coin. The mark is the verb. */
const LOGO = `<span class="logo" aria-label="Clutch"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="${C.indigo}"/><path d="M22.6 10.4A8.2 8.2 0 1 0 22.6 21.6" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/><circle cx="17.4" cy="16" r="3.8" fill="${C.lime}"/><circle cx="17.4" cy="16" r="3.8" fill="none" stroke="${C.ink}" stroke-width="1"/></svg><span>clutch<b>.</b></span></span>`;


export { C, svg, ART, people, I, G, LOGO };
