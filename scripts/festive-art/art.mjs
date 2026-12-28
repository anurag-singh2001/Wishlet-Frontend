// Hand-tuned drawing helpers for the festive art. Pure string builders, seeded so output is stable.
const C = {
  night: "#0B2420",
  pine: "#12382F",
  pine2: "#1D5243",
  ground: "#FBF7F0",
  berry: "#B3122E",
  berryD: "#850C21",
  gold: "#F2C14E",
  ink: "#1B2A26",
  muted: "#4C5C57",
  line: "#E6DFD2",
  ice: "#D3E2E4",
};
const rng = (s) => () =>
  ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) | 0) >>> 0) / 4294967296;
const n = (x) => +x.toFixed(1);
let uid = 0;
function pine(x, y, h, col, snow) {
  // base-centre x,y
  const w = h * 0.52,
    t = 5;
  let o = "";
  o += `<rect x="${n(x - h * 0.025)}" y="${n(y - h * 0.08)}" width="${n(h * 0.05)}" height="${n(h * 0.1)}" fill="#3A2A20"/>`;
  for (let i = t - 1; i >= 0; i--) {
    const top = y - h + h * 0.155 * i,
      bw = ((w * (0.3 + 0.175 * i)) / 2) * 1.0,
      bh = h * (0.26 + 0.015 * i),
      b = top + bh;
    o += `<path d="M${n(x)} ${n(top)}Q${n(x + bw * 0.35)} ${n(top + bh * 0.65)} ${n(x + bw)} ${n(b)}Q${n(x + bw * 0.6)} ${n(b + h * 0.012)} ${n(x + bw * 0.45)} ${n(b - h * 0.018)}Q${n(x + bw * 0.2)} ${n(b + h * 0.03)} ${n(x)} ${n(b)}Q${n(x - bw * 0.25)} ${n(b + h * 0.03)} ${n(x - bw * 0.45)} ${n(b - h * 0.018)}Q${n(x - bw * 0.65)} ${n(b + h * 0.014)} ${n(x - bw)} ${n(b)}Q${n(x - bw * 0.35)} ${n(top + bh * 0.65)} ${n(x)} ${n(top)}Z" fill="${col}"/>`;
    if (snow)
      o += `<path d="M${n(x)} ${n(top)}Q${n(x - bw * 0.35)} ${n(top + bh * 0.65)} ${n(x - bw)} ${n(b)}Q${n(x - bw * 0.55)} ${n(b - h * 0.02)} ${n(x - bw * 0.38)} ${n(b - h * 0.06)}Q${n(x - bw * 0.2)} ${n(b - h * 0.03)} ${n(x - bw * 0.08)} ${n(b - h * 0.1)}Q${n(x + bw * 0.12)} ${n(b - h * 0.09)} ${n(x + bw * 0.16)} ${n(top + bh * 0.4)}Z" fill="${snow}"/>`;
  }
  return o;
}
function house(x, y, s, body, roof, lit = "#FFD57A") {
  // left-base
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="64" y="-84" width="13" height="34" fill="#4A2C24"/><path d="M61 -84q9 -8 19 0v5h-19z" fill="#F4F8F7"/><rect x="6" y="-46" width="88" height="46" fill="${body}"/><path d="M-4 -42L50 -86L104 -42Z" fill="${roof}"/><path d="M-8 -40L50 -90L108 -40Q100 -34 92 -40Q84 -46 76 -42Q68 -52 60 -56Q50 -70 40 -58Q34 -50 26 -46Q18 -36 10 -42Q0 -34 -8 -40Z" fill="#F4F8F7"/><rect x="18" y="-34" width="18" height="18" fill="${lit}"/><rect x="64" y="-34" width="18" height="18" fill="${lit}"/><path d="M27 -34v18M18 -25h18M73 -34v18M64 -25h18" stroke="${body}" stroke-width="2.4"/><path d="M42 0v-24a8 8 0 0 1 16 0V0z" fill="#5E1A20"/><circle cx="50" cy="-20" r="4.5" fill="none" stroke="#3F8A62" stroke-width="2.6"/></g>`;
}
function moon(x, y, r) {
  const i = "m" + uid++;
  return `<defs><radialGradient id="${i}"><stop offset="0" stop-color="#FFF3CF" stop-opacity=".5"/><stop offset="1" stop-color="#FFF3CF" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r * 4}" fill="url(#${i})"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FBF0D2"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.17}" fill="#EBDDB6"/><circle cx="${x + r * 0.28}" cy="${y + r * 0.32}" r="${r * 0.24}" fill="#EBDDB6"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.42}" r="${r * 0.1}" fill="#EBDDB6"/>`;
}
function stars(w, h, k, seed) {
  const r = rng(seed);
  let o = "";
  for (let i = 0; i < k; i++)
    o += `<circle cx="${n(r() * w)}" cy="${n(r() * h)}" r="${n(0.7 + r() * 1.3)}" opacity="${n(0.35 + r() * 0.65)}"/>`;
  return `<g fill="#fff">${o}</g>`;
}
function forest(x0, x1, yf, hmin, hmax, step, col, snow, seed) {
  const r = rng(seed);
  let o = "";
  for (let x = x0; x < x1; x += step * (0.6 + r() * 0.8))
    o += pine(x, yf(x) + 6, hmin + r() * (hmax - hmin), col, snow);
  return o;
}
function scene() {
  const g = "g" + uid++,
    h = "h" + uid++;
  const y1 = (x) => 600 + 34 * Math.sin(x / 210 + 1),
    y2 = (x) => 690 + 38 * Math.sin(x / 260 + 3.6);
  const hill = (f, c) => {
    let d = "M0 900L0 " + n(f(0));
    for (let x = 40; x <= 1440; x += 40) d += "L" + x + " " + n(f(x));
    return `<path d="${d}L1440 900Z" fill="${c}"/>`;
  };
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071A1C"/><stop offset=".45" stop-color="#103A3A"/><stop offset=".75" stop-color="#2E6A66"/></linearGradient><radialGradient id="${h}"><stop offset="0" stop-color="#FFC766" stop-opacity=".75"/><stop offset="1" stop-color="#FFC766" stop-opacity="0"/></radialGradient></defs><rect y="-900" width="1440" height="901" fill="#071A1C"/><rect width="1440" height="900" fill="url(#${g})"/>${stars(1440, 480, 110, 7)}
 <path d="M0 600L120 500L210 555L340 440L470 560L600 480L700 550L830 430L960 545L1090 460L1220 550L1340 470L1440 540V900H0Z" fill="#24595A"/><path d="M340 440L300 476L330 470L345 488L362 472L388 485ZM830 430L790 465L822 460L838 480L856 462L884 482ZM1090 460L1054 488L1086 484L1100 500L1130 494ZM120 500L92 524L118 520L134 532L152 520Z" fill="#A9CACB"/>
 ${forest(-10, 1450, y1, 60, 110, 34, "#174640", null, 11)}${hill(y1, "#8DB4B5")}
 ${forest(20, 520, (x) => y1(x) + 44, 90, 150, 58, "#113A33", "#CFE1E1", 5)}${forest(860, 1440, (x) => y1(x) + 44, 90, 160, 60, "#113A33", "#CFE1E1", 9)}
 ${hill(y2, "#CADDDD")}
 <ellipse cx="668" cy="700" rx="190" ry="90" fill="url(#${h})"/>${house(600, 716, 1.35, "#7A3E2B", "#5A2A1E")}
 <path d="M662 716Q640 770 700 800T660 900H760Q800 830 740 790T680 716Z" fill="#B4CDCE"/>
 ${pine(566, 722, 120, "#0E3029", "#F1F7F6")}${pine(772, 716, 150, "#0E3029", "#F1F7F6")}${pine(810, 732, 98, "#113A33", "#F1F7F6")}
 ${pine(40, 800, 250, "#0A2822", "#E4EFEE")}${pine(150, 815, 180, "#0C2D26", "#E4EFEE")}${pine(1390, 800, 270, "#0A2822", "#E4EFEE")}${pine(1290, 815, 170, "#0C2D26", "#E4EFEE")}`;
}
function globe({ photo = false, base = true } = {}) {
  const a = "a" + uid++,
    b = "b" + uid++,
    c = "c" + uid++,
    w = "w" + uid++;
  const r = rng(21);
  let fl = "";
  for (let i = 0; i < 46; i++) {
    const q = r() * 6.28,
      p = Math.sqrt(r()) * 138;
    fl += `<circle cx="${n(180 + Math.cos(q) * p)}" cy="${n(165 + Math.sin(q) * p)}" r="${n(1 + r() * 2.2)}" opacity="${n(0.5 + r() * 0.5)}"/>`;
  }
  const inside = photo
    ? ""
    : `${stars(360, 180, 40, 4)}${moon(236, 82, 17)}<path d="M20 230L80 160L120 200L170 140L230 205L280 165L340 230V320H20Z" fill="#2E6A66"/>${pine(180, 262, 176, "#1C5B45", "#EAF3F1")}<path d="M180 78l4.6 9.6 10.5 1.4-7.7 7.3 1.9 10.4-9.3-5.1-9.3 5.1 1.9-10.4-7.7-7.3 10.5-1.4z" fill="#F2C14E"/><circle cx="168" cy="160" r="5" fill="#E5394F"/><circle cx="194" cy="184" r="5" fill="#F2C14E"/><circle cx="166" cy="214" r="5.5" fill="#7CC0E8"/><circle cx="204" cy="228" r="5.5" fill="#E5394F"/>`;
  return `<defs><radialGradient id="${a}" cx=".5" cy=".3"><stop offset="0" stop-color="#2F7274"/><stop offset="1" stop-color="#0C3033"/></radialGradient><radialGradient id="${b}"><stop offset=".78" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#D9F1F2" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></radialGradient><clipPath id="${c}"><circle cx="180" cy="165" r="150"/></clipPath><linearGradient id="${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A5232"/><stop offset="1" stop-color="#54291A"/></linearGradient></defs>
 ${base ? `<ellipse cx="180" cy="424" rx="150" ry="12" fill="#04100E" opacity=".45"/>` : ""}
 ${photo ? "" : `<circle cx="180" cy="165" r="150" fill="url(#${a})"/>`}<g clip-path="url(#${c})">${inside}
 <path d="M20 256Q100 226 180 246T340 244V330H20Z" fill="#DCE9E9"/>${house(62, 272, 0.62, "#8E3B32", "#5A2A1E")}${house(230, 270, 0.66, "#A8693B", "#5A2A1E")}${photo ? "" : house(118, 284, 0.5, "#3F6F75", "#29474B")}${pine(136, 278, photo ? 52 : 44, "#174C3B", "#fff")}${pine(222, 280, 46, "#174C3B", "#fff")}${pine(302, 274, 60, "#174C3B", "#fff")}
 <path d="M20 276Q110 256 190 274T340 268V330H20Z" fill="#fff"/><g fill="#fff">${fl}</g></g>
 <circle cx="180" cy="165" r="150" fill="url(#${b})"/><path d="M66 108Q88 54 140 36" stroke="#fff" stroke-opacity=".8" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M56 142Q57 134 60 126" stroke="#fff" stroke-opacity=".8" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M300 214Q286 250 254 274" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>
 ${base ? `<path d="M84 292H276Q284 292 285 302L288 322H72L75 302Q76 292 84 292Z" fill="#D9A441"/><path d="M84 292H276Q282 292 284 299H76Q78 292 84 292Z" fill="#F6D88A"/><path d="M66 322H294L312 412Q313 424 300 424H60Q47 424 48 412Z" fill="url(#${w})"/><path d="M64 336Q180 344 296 336M58 368Q100 362 120 372M242 374Q270 366 304 372M54 398Q180 408 308 398" stroke="#3F1D12" stroke-opacity=".45" stroke-width="2" fill="none"/><rect x="104" y="345" width="152" height="48" rx="8" fill="#F0CC78"/><rect x="108" y="349" width="144" height="40" rx="5" fill="none" stroke="#9A6A1E" stroke-width="1.5"/>` : ""}`;
}
export { C, forest, globe, n, pine, rng, scene, stars };
