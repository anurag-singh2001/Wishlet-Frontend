// New Year drawing helpers: midnight skyline, clock tower, bridge, crowd and gala clock.
import { n, rng, stars } from "./art.mjs";

export const NY = {
  sky: "#070B22",
  river: "#0A1036",
  footer: "#0B1030",
  gold: "#F2C75C",
  champagne: "#FFE9B8",
  confetti: ["#F2C75C", "#FF5C8A", "#5CC8F2", "#9C7BFF", "#FFE9B8"],
};
const polar = (cx, cy, r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`;
};

/** One row of towers standing on y=base, with lit windows. */
function city({ x0, x1, base, hmin, hmax, wmin, wmax, col, lit, density, seed, gap = 6 }) {
  const r = rng(seed);
  let body = "",
    win = "";
  for (let x = x0; x < x1;) {
    const w = Math.round(wmin + r() * (wmax - wmin)),
      h = Math.round(hmin + r() * r() * (hmax - hmin)),
      top = base - h,
      roof = Math.floor(r() * 5);
    body += `M${x} ${base}V${top}`;
    if (roof === 0) body += `L${x + w / 2} ${n(top - w * 0.45)}L${x + w} ${top}`;
    else if (roof === 1)
      body += `h${n(w * 0.2)}v-12h${n(w * 0.22)}v-12h${n(w * 0.06)}v-26h2.5v26h${n(w * 0.06)}v12h${n(w * 0.2)}v12H${x + w}`;
    else if (roof === 2) body += `L${x + w} ${n(top - w * 0.3)}`;
    else if (roof === 3) body += `Q${x + w / 2} ${n(top - w * 0.55)} ${x + w} ${top}`;
    else body += `H${x + w}`;
    body += `V${base}Z`;
    for (let wy = top + 10; wy < base - 10; wy += 13)
      for (let wx = x + 7; wx < x + w - 8; wx += 11)
        if (r() < density) win += `M${wx} ${wy}h5v7h-5z`;
    x += w + (r() < 0.25 ? gap : -1);
  }
  return `<path d="${body}" fill="${col}"/><path d="${win}" fill="${lit}"/>`;
}

/** Stone clock tower at 11:59, centred on x and standing on y=base. The dial is 150 above it. */
function clockTower(x, base) {
  const y = base - 150;
  let ticks = "";
  for (let i = 0; i < 12; i++)
    ticks += `M${polar(x, y, 30, i * 30)}L${polar(x, y, i % 3 ? 27 : 24, i * 30)}`;
  const slit = (dx, sy, h) => `M${x + dx - 3} ${sy}v-${h}a3 3 0 0 1 6 0v${h}z`;
  return `<defs><radialGradient id="tg"><stop offset="0" stop-color="#FFD98A" stop-opacity=".6"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient><linearGradient id="ts" x1="0" x2="1"><stop offset="0" stop-color="#F3D595"/><stop offset=".55" stop-color="#D2A75B"/><stop offset="1" stop-color="#8F6535"/></linearGradient><linearGradient id="tr" x1="0" x2="1"><stop offset="0" stop-color="#4B62B5"/><stop offset="1" stop-color="#232F70"/></linearGradient></defs>
<circle cx="${x}" cy="${y}" r="190" fill="url(#tg)"/>
<path d="M${x - 38} ${base}V${y + 46}H${x + 38}V${base}Z" fill="url(#ts)"/><path d="M${x - 24} ${base}V${y + 60}M${x} ${base}V${y + 60}M${x + 24} ${base}V${y + 60}" stroke="#8F6535" stroke-opacity=".5" stroke-width="3"/>
<path d="${slit(-12, base - 40, 26)}${slit(12, base - 40, 26)}${slit(-12, base - 4, 20)}${slit(12, base - 4, 20)}" fill="#5B3B1E"/>
<path d="M${x - 50} ${y + 54}V${y + 44}H${x - 45}V${y - 44}H${x + 45}V${y + 44}H${x + 50}V${y + 54}Z" fill="url(#ts)"/><path d="M${x - 52} ${y - 52}H${x + 52}V${y - 42}H${x - 52}Z" fill="#FFE9B8"/><path d="M${x - 50} ${y + 44}H${x + 50}" stroke="#FFE9B8" stroke-width="4"/>
<path d="M${x - 48} ${y - 52}v-20l5-9 5 9v20zM${x + 38} ${y - 52}v-20l5-9 5 9v20z" fill="url(#ts)"/>
<path d="M${x - 34} ${y - 52}L${x - 20} ${y - 84}H${x + 20}L${x + 34} ${y - 52}Z" fill="url(#tr)"/><rect x="${x - 18}" y="${y - 102}" width="36" height="18" fill="url(#ts)"/><path d="M${x - 11} ${y - 84}v-10a4 4 0 0 1 8 0v10zM${x + 3} ${y - 84}v-10a4 4 0 0 1 8 0v10z" fill="#FFF3CF"/>
<path d="M${x - 23} ${y - 102}L${x} ${y - 158}L${x + 23} ${y - 102}Z" fill="url(#tr)"/><path d="M${x} ${y - 156}v-20" stroke="#F2C75C" stroke-width="3"/><circle cx="${x}" cy="${y - 176}" r="4.5" fill="#FFE9B8"/>
<circle cx="${x}" cy="${y}" r="37" fill="#8F6535"/><circle cx="${x}" cy="${y}" r="34" fill="#FFF8E3"/><path d="${ticks}" stroke="#1A2260" stroke-width="2.6"/>
<path d="M${x} ${y}L${polar(x, y, 17, 359.5)}" stroke="#1A2260" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y}L${polar(x, y, 27, 350)}" stroke="#1A2260" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.6" fill="#C2395F"/>`;
}

/** Suspension bridge with bulbs along its cables. `span` is the gap between its two pylons. */
function bridge(x0, x1, deck, a, b) {
  const top = deck - 128;
  const cable = (from, to, y0, y1, sag) => {
    let d = `M${from} ${y0}`,
      bulbs = "",
      hang = "";
    const k = Math.round(Math.abs(to - from) / 17);
    for (let i = 0; i <= k; i++) {
      const t = i / k,
        px = from + (to - from) * t,
        py = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
      d += `L${n(px)} ${n(py)}`;
      bulbs += `<circle cx="${n(px)}" cy="${n(py)}" r="2.3"/>`;
      if (i % 2) hang += `M${n(px)} ${n(py)}V${deck}`;
    }
    return { d, bulbs, hang };
  };
  const parts = [
    cable(x0, a, deck - 8, top, 26),
    cable(a, b, top, top, 104),
    cable(b, x1, top, deck - 8, 26),
  ];
  const join = (k) => parts.map((p) => p[k]).join("");
  const pylon = (x) =>
    `<path d="M${x - 13} ${deck + 46}L${x - 9} ${top - 8}H${x - 3}V${deck + 46}ZM${x + 13} ${deck + 46}L${x + 9} ${top - 8}H${x + 3}V${deck + 46}Z" fill="#3D4A9A"/><path d="M${x - 10} ${top - 8}h20v7h-20zM${x - 9} ${top + 38}h18v5h-18z" fill="#5C6BC4"/><circle cx="${x}" cy="${top - 14}" r="4" fill="#FF5C8A"/>`;
  let lamps = "";
  for (let x = x0 + 12; x < x1; x += 28) lamps += `<circle cx="${x}" cy="${deck + 5}" r="1.8"/>`;
  return `<path d="${join("hang")}" stroke="#6473C9" stroke-opacity=".55" stroke-width="1.2"/><path d="${join("d")}" fill="none" stroke="#7D8BDB" stroke-width="2.4"/>${pylon(a)}${pylon(b)}<path d="M${x0} ${deck}H${x1}V${deck + 10}H${x0}Z" fill="#2B3785"/><g fill="#FFE9B8">${join("bulbs")}${lamps}</g>`;
}

/**
 * Broken reflections of the lights on the river. Uses fill-opacity: plain opacity gives every
 * piece its own layer, which made the edge-rendered story card take 20s.
 */
function ripples(y0, y1, count, seed, tower) {
  const r = rng(seed);
  let o = "";
  const cols = ["#F2C75C", "#F2C75C", "#FFE9B8", "#6E7FE0", "#FF5C8A", "#5CC8F2"];
  for (let i = 0; i < count; i++) {
    const near = i % 4 === 0,
      y = y0 + 6 + r() * r() * (y1 - y0),
      x = near ? tower - 60 + r() * 120 : r() * 1440,
      w = 10 + r() * 38;
    o += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="2.4" rx="1.2" fill="${near ? "#FFD98A" : cols[Math.floor(r() * 6)]}" fill-opacity="${n(0.2 + r() * 0.5)}"/>`;
  }
  return o;
}

const TOWER_X = 850;
/** 1440x900 landscape. Everything that matters sits in the lowest 480 units. */
export function skyline({ sky = true } = {}) {
  const w = 672;
  return `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070B22"/><stop offset=".42" stop-color="#101A52"/><stop offset=".76" stop-color="#3A3A8C"/></linearGradient><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232C74"/><stop offset=".6" stop-color="#0A1036"/></linearGradient></defs>
${sky ? `<rect y="-900" width="1440" height="901" fill="#070B22"/><rect width="1440" height="900" fill="url(#sk)"/>${stars(1440, 460, 90, 12)}` : ""}
${city({ x0: -10, x1: 1450, base: w, hmin: 90, hmax: 300, wmin: 34, wmax: 70, col: "#27327F", lit: "#6E7FE0", density: 0.22, seed: 41 })}
${city({ x0: -20, x1: 780, base: w, hmin: 60, hmax: 210, wmin: 40, wmax: 78, col: "#182063", lit: "#F2C75C", density: 0.34, seed: 8 })}
${city({ x0: 920, x1: 1460, base: w, hmin: 70, hmax: 230, wmin: 40, wmax: 78, col: "#182063", lit: "#F2C75C", density: 0.34, seed: 27 })}
${clockTower(TOWER_X, w)}
${city({ x0: 760, x1: 960, base: w, hmin: 22, hmax: 48, wmin: 30, wmax: 50, col: "#10174B", lit: "#FFE9B8", density: 0.5, seed: 3 })}
<rect y="${w}" width="1440" height="230" fill="url(#rv)"/>${ripples(w, 860, 150, 6, TOWER_X)}
<path d="M744 668H976L990 712H730Z" fill="#0D1340"/><path d="M730 712H990" stroke="#3D4A9A" stroke-width="3"/>${bridge(-30, 752, 690, 130, 540)}`;
}

/** Four-point sparkle path. */
const spark = (x, y, r) =>
  `M${n(x)} ${n(y - r)}Q${n(x + r * 0.12)} ${n(y - r * 0.12)} ${n(x + r)} ${n(y)}Q${n(x + r * 0.12)} ${n(y + r * 0.12)} ${n(x)} ${n(y + r)}Q${n(x - r * 0.12)} ${n(y + r * 0.12)} ${n(x - r)} ${n(y)}Q${n(x - r * 0.12)} ${n(y - r * 0.12)} ${n(x)} ${n(y - r)}Z`;

function sparkler(x, y, seed) {
  const r = rng(seed);
  let rays = "",
    dots = "";
  for (let i = 0; i < 18; i++) {
    const deg = i * 20 + r() * 12,
      len = 10 + r() * 14;
    rays += `M${polar(x, y, 4, deg)}L${polar(x, y, len, deg)}`;
    const [dx, dy] = polar(x, y, len + 5, deg + 6).split(" ");
    if (i % 2) dots += `<circle cx="${dx}" cy="${dy}" r="1.4"/>`;
  }
  return `<circle cx="${x}" cy="${y}" r="36" fill="url(#sp)"/><path d="${rays}" stroke="#FFD467" stroke-width="1.7" stroke-linecap="round"/><g fill="#FFE9B8">${dots}</g><path d="${spark(x, y, 9)}" fill="#fff"/>`;
}

/** Someone seen from behind watching the sky, feet at (x, y), 100 units tall before `s`. */
function person({ x, y, s = 1, skin, hair, coat, legs, hat, scarf, dress, bun, arm = 1, both }, i) {
  const limb = (dir) => {
    const hx = dir * 25,
      hy = -96;
    return `<path d="M${dir * 9} -64Q${dir * 22} -68 ${hx} ${hy + 6}" stroke="${coat}" stroke-width="8.5" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="4.4" fill="${skin}"/><path d="M${hx} ${hy}L${hx + dir * 5} ${hy - 24}" stroke="#AEB6DA" stroke-width="1.8"/>${sparkler(hx + dir * 5, hy - 26, 50 + i * 7 + dir)}`;
  };
  const rest = `<path d="M${-arm * 10} -64Q${-arm * 19} -50 ${-arm * 14} -36" stroke="${coat}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="1" rx="19" ry="3.4" fill="#0B1030" opacity=".22"/><path d="M-6 -34V-3M6 -34V-3" stroke="${legs}" stroke-width="8"/><path d="M-11 0h9v-5h-7zM11 0H2v-5h7z" fill="#0B1030"/>${both ? limb(-1) : rest}${limb(arm)}
<path d="M-12 -68Q0 -74 12 -68L${dress ? "19 -22H-19" : "14 -30H-14"}Z" fill="${coat}"/><path d="M0 -70V-30" stroke="#000" stroke-opacity=".14" stroke-width="1.6"/><rect x="-3.5" y="-76" width="7" height="8" fill="${skin}"/><circle cx="0" cy="-84" r="10.5" fill="${hair}"/>${bun ? `<circle cx="0" cy="-97" r="5.4" fill="${hair}"/>` : dress ? `<path d="M-10.5 -84V-68Q0 -63 10.5 -68V-84Z" fill="${hair}"/>` : ""}
${hat === "party" ? `<path d="M-7 -92L1 -114L8 -92Z" fill="#FF5C8A"/><path d="M-4.4 -99L5.4 -99M-2 -105.500L3.300 -105.500" stroke="#FFE9B8" stroke-width="2"/><circle cx="1" cy="-115" r="3.2" fill="#F2C75C"/>` : hat ? `<path d="M-11 -85Q-11 -97 0 -97T11 -85Z" fill="${hat}"/><rect x="-12" y="-88" width="24" height="5.500" rx="2.500" fill="#FFE9B8"/><circle cx="0" cy="-98" r="3.4" fill="#FFE9B8"/>` : ""}${scarf ? `<path d="M-9 -72Q0 -67 9 -72V-66Q0 -61 -9 -66ZM3 -66L8 -48L2 -47L-1 -65Z" fill="${scarf}"/>` : ""}</g>`;
}

export function confettiBits(x0, x1, y0, y1, count, seed) {
  const r = rng(seed);
  let o = "";
  for (let i = 0; i < count; i++) {
    const x = n(x0 + r() * (x1 - x0)),
      y = n(y0 + r() * (y1 - y0)),
      c = NY.confetti[Math.floor(r() * 4)];
    o +=
      i % 3 === 0
        ? `<circle cx="${x}" cy="${y}" r="${n(2 + r() * 1.4)}" fill="${c}"/>`
        : `<rect x="${x}" y="${y}" width="8" height="4" rx="1" fill="${c}" transform="rotate(${Math.round(r() * 180)} ${x} ${y})"/>`;
  }
  return o;
}

/** 1440x210 riverside railing with friends holding sparklers; bottom 30 units are the ground. */
export function crowd() {
  const people = [
    {
      x: 92,
      s: 1,
      arm: -1,
      skin: "#C98B62",
      hair: "#2A1A16",
      coat: "#C2395F",
      legs: "#1D2145",
      scarf: "#FFE9B8",
      dress: true,
    },
    {
      x: 152,
      s: 1.1,
      skin: "#8A5638",
      hair: "#17131F",
      coat: "#E8B84A",
      legs: "#1D2145",
      hat: "#26307F",
    },
    {
      x: 330,
      s: 0.76,
      skin: "#E8B48C",
      hair: "#6A3B22",
      coat: "#3F8FBF",
      legs: "#2B2F55",
      hat: "party",
      both: true,
    },
    {
      x: 392,
      s: 1.06,
      skin: "#E8B48C",
      hair: "#4A2A1C",
      coat: "#6A4FC0",
      legs: "#1D2145",
      bun: true,
      dress: true,
    },
    {
      x: 566,
      s: 1.1,
      skin: "#8A5638",
      hair: "#17131F",
      coat: "#2F7E8C",
      legs: "#1D2145",
      scarf: "#F2C75C",
      arm: -1,
    },
    {
      x: 626,
      s: 1,
      skin: "#C98B62",
      hair: "#2A1A16",
      coat: "#D9466F",
      legs: "#2B2F55",
      dress: true,
      hat: "party",
    },
    {
      x: 802,
      s: 0.74,
      skin: "#C98B62",
      hair: "#2A1A16",
      coat: "#F2C75C",
      legs: "#26307F",
      hat: "#C2395F",
      both: true,
    },
    {
      x: 858,
      s: 1.08,
      skin: "#C98B62",
      hair: "#231714",
      coat: "#4456B8",
      legs: "#151A3D",
      scarf: "#FF5C8A",
    },
    {
      x: 1096,
      s: 1.04,
      skin: "#E8B48C",
      hair: "#B9793A",
      coat: "#2F7E8C",
      legs: "#1D2145",
      dress: true,
      arm: -1,
    },
    {
      x: 1156,
      s: 1.12,
      skin: "#E8B48C",
      hair: "#3A2418",
      coat: "#8C2F50",
      legs: "#1D2145",
      hat: "#E8B84A",
    },
    {
      x: 1306,
      s: 1,
      skin: "#8A5638",
      hair: "#17131F",
      coat: "#E8B84A",
      legs: "#1D2145",
      bun: true,
      dress: true,
      scarf: "#26307F",
    },
    {
      x: 1388,
      s: 0.78,
      skin: "#8A5638",
      hair: "#17131F",
      coat: "#FF5C8A",
      legs: "#26307F",
      hat: "party",
      both: true,
    },
  ];
  let posts = "";
  for (let x = 12; x < 1440; x += 24) posts += `M${x} 134V184`;
  return `<defs><radialGradient id="sp"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs><path d="${posts}" stroke="#4654AE" stroke-width="2.4"/><path d="M0 133H1440M0 176H1440" stroke="#5F6FCC" stroke-width="5"/>${people.map((p, i) => person({ y: 196 + (i % 2) * 5, ...p }, i)).join("")}${confettiBits(0, 1440, 193, 208, 60, 77)}`;
}

/** Footer strip ending in the footer colour. */
export function footerCity() {
  return `${city({ x0: -10, x1: 1450, base: 170, hmin: 40, hmax: 150, wmin: 30, wmax: 64, col: "#4150AC", lit: "#8E9BEA", density: 0.2, seed: 19 })}${city({ x0: -14, x1: 1450, base: 170, hmin: 24, hmax: 92, wmin: 36, wmax: 72, col: NY.footer, lit: "#F2C75C", density: 0.36, seed: 52, gap: -1 })}`;
}

/** 360x440 gold gala clock at 11:59 for the occasion card. */
export function galaClock() {
  const x = 180,
    y = 236;
  let ticks = "",
    beads = "",
    rays = "";
  const numerals = ["XII", "III", "VI", "IX"];
  for (let i = 0; i < 60; i++)
    if (i % 15) ticks += `M${polar(x, y, 112, i * 6)}L${polar(x, y, i % 5 ? 107 : 98, i * 6)}`;
  for (let i = 0; i < 24; i++) {
    const [bx, by] = polar(x, y, 133, i * 15).split(" ");
    beads += `<circle cx="${bx}" cy="${by}" r="3.6"/>`;
  }
  for (let i = 2; i < 31; i++)
    rays += `M${polar(x, y, 154, i * 11.25)}L${polar(x, y, i % 2 ? 166 : 176, i * 11.25)}`;
  const text = numerals
    .map((t, i) => {
      const [tx, ty] = polar(x, y, 90, i * 90).split(" ");
      return `<text x="${tx}" y="${+ty + 9}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#FFE9B8">${t}</text>`;
    })
    .join("");
  const hand = (deg, len, w) =>
    `<g transform="rotate(${deg} ${x} ${y})"><path d="M${x} ${y + 16}L${x - w} ${y - len * 0.55}L${x} ${y - len}L${x + w} ${y - len * 0.55}Z" fill="#F2C75C"/><path d="M${x} ${y + 16}L${x} ${y - len}L${x + w} ${y - len * 0.55}Z" fill="#B98324"/></g>`;
  return `<defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0C4"/><stop offset=".45" stop-color="#EDBB4B"/><stop offset="1" stop-color="#A9701B"/></linearGradient><radialGradient id="cf" cx=".5" cy=".35"><stop offset="0" stop-color="#2C3A95"/><stop offset="1" stop-color="#0B1138"/></radialGradient></defs>
<g transform="translate(0 14)"><path d="${rays}" stroke="#F2C75C" stroke-width="4" stroke-linecap="round"/>
<circle cx="${x}" cy="46" r="24" fill="none" stroke="url(#cg)" stroke-width="10"/><path d="M160 66h40l8 30h-56z" fill="url(#cg)"/><path d="M156 82h48" stroke="#A9701B" stroke-width="3"/>
<circle cx="${x}" cy="${y}" r="146" fill="url(#cg)"/><circle cx="${x}" cy="${y}" r="122" fill="#8F5C14"/><g fill="#FFF6DC">${beads}</g><circle cx="${x}" cy="${y}" r="118" fill="url(#cf)"/>
<path d="${spark(140, 196, 7)}${spark(226, 206, 5)}${spark(134, 276, 5)}${spark(222, 280, 7)}" fill="#8E9BEA"/><path d="${ticks}" stroke="#F2C75C" stroke-width="2.4"/>${text}
${hand(359.5, 58, 8)}${hand(354, 94, 5.5)}<circle cx="${x}" cy="${y}" r="9" fill="url(#cg)"/><circle cx="${x}" cy="${y}" r="3.5" fill="#FF5C8A"/>
<path d="M78 190Q92 140 136 122" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
}
