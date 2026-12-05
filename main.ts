// THE SUNDAY GLOBE — a one-page newspaper summing up Sunday 6 December 2026.
// Renders a 1024x1024 PNG with a hand-built 5x7 bitmap font, stdlib only, no network.
// Every story below was verified against real reporting published on 6 December 2026:
//   Lead: CNN / The Times — Reko Diq mine attack toll rises to eight, rescue ends.
//   1: AP — judge pauses the Fort Hood firing-squad execution.
//   2: AP / Reuters — Los Angeles braces for a life-threatening winter storm.
//   3: Reuters / AP — The Gambia awaits results after Barrow's third-term vote.
//   4: South China Morning Post — truck fire in a Fujian tunnel kills more than 20.
//   5: The Daily Jagran — KL Rahul named India's ODI vice-captain.
//   6: The Daily Jagran — Gukesh draws Game 8 of the World Chess Championship.
import * as fs from "node:fs";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- palette ---
const INK = [24, 24, 22]; // near-black warm ink
const PAPER = [250, 246, 238]; // newsprint cream
const RED = [150, 30, 24]; // masthead accent
const BLUE = [28, 58, 96]; // lead kicker / rules
const GREY = [96, 92, 84]; // captions and sources
const SKY = [176, 208, 226];
const SUN = [232, 178, 64];
const MOUNTAIN = [74, 84, 96];
const MOUNTAIN2 = [110, 116, 122];
const GROUND = [122, 96, 66];

// ------------------------------------------------------------- 5x7 font ---
// Each glyph is 7 rows of 5 bits, stored as numbers (bit 4 = leftmost pixel).
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  "-": [0, 0, 0, 0x0e, 0, 0, 0],
  ":": [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  ";": [0, 0x0c, 0x0c, 0, 0x0c, 0x04, 0x08],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0, 0x04],
  "%": [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "/": [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  '"': [0x0a, 0x0a, 0x0a, 0, 0, 0, 0],
  "+": [0, 0x04, 0x04, 0x0e, 0x04, 0x04, 0],
  "=": [0, 0, 0x1f, 0, 0x1f, 0, 0],
};

// ------------------------------------------------------------ pixel buffer ---
const buf = Buffer.alloc(W * H * 3);
function fillRect(x: number, y: number, w: number, h: number, c: number[]): void {
  for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) {
    for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) {
      const i = (yy * W + xx) * 3;
      buf[i] = c[0];
      buf[i + 1] = c[1];
      buf[i + 2] = c[2];
    }
  }
}
function setPx(x: number, y: number, c: number[]): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}
function drawGlyph(ch: string, x: number, y: number, s: number, c: number[]): void {
  const g = FONT[ch] ?? FONT["?"];
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if ((g[r] >> (4 - col)) & 1) fillRect(x + col * s, y + r * s, s, s, c);
    }
  }
}
const CHAR_W = (s: number) => 6 * s;
function textWidth(t: string, s: number): number {
  return t.length * CHAR_W(s) - s; // no trailing advance
}
function drawText(t: string, x: number, y: number, s: number, c: number[]): void {
  const up = t.toUpperCase();
  for (let i = 0; i < up.length; i++) drawGlyph(up[i], x + i * CHAR_W(s), y, s, c);
}
function drawTextCentered(t: string, cx: number, y: number, s: number, c: number[]): void {
  drawText(t, cx - Math.floor(textWidth(t, s) / 2), y, s, c);
}
// Word-wrap to a max pixel width; returns lines of at most maxChars chars.
function wrap(text: string, maxChars: number): string[] {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? cur + " " + w : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawWrapped(text: string, x: number, y: number, s: number, c: number[], maxChars: number, maxLines: number, lineH: number): number {
  const lines = wrap(text, maxChars).slice(0, maxLines);
  lines.forEach((ln, i) => drawText(ln, x, y + i * lineH, s, c));
  return y + lines.length * lineH;
}
function hRule(x: number, y: number, w: number, th: number, c: number[]): void {
  fillRect(x, y, w, th, c);
}

// ------------------------------------------------------------------ scene ---
// Simple flat illustration for the lead story: Balochistan hills at dawn.
function drawScene(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SKY);
  // sun
  const cx = x + Math.floor(w * 0.78);
  const cy = y + Math.floor(h * 0.26);
  const r = Math.floor(h * 0.2);
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, SUN);
    }
  }
  // far hills
  for (let px = 0; px < w; px++) {
    const peak = y + Math.floor(h * 0.72) - Math.floor(Math.abs(px - w * 0.3) * 0.12);
    for (let py = peak; py < y + h; py++) setPx(x + px, py, MOUNTAIN2);
  }
  // near hills
  for (let px = 0; px < w; px++) {
    const peak = y + Math.floor(h * 0.86) - Math.floor(Math.abs(px - w * 0.72) * 0.16);
    for (let py = peak; py < y + h; py++) setPx(x + px, py, MOUNTAIN);
  }
  // ground strip
  fillRect(x, y + h - Math.floor(h * 0.12), w, Math.floor(h * 0.12), GROUND);
}

// ------------------------------------------------------------------ layout ---
fillRect(0, 0, W, H, PAPER);
const MX = 28; // side margin
const CW = W - 2 * MX; // content width = 968

// Masthead
drawTextCentered("THE SUNDAY GLOBE", W / 2, 30, 8, INK);
hRule(MX, 96, CW, 4, INK);
hRule(MX, 104, CW, 1, INK);
drawTextCentered("SUNDAY, 6 DECEMBER 2026  -  WORLD NEWS IN ONE PAGE  -  PRICE: ONE READ", W / 2, 116, 2, RED);
hRule(MX, 140, CW, 1, INK);

// ---- Lead story -----------------------------------------------------------
let y = 156;
drawText("LEAD STORY  -  PAKISTAN", MX, y, 2, BLUE);
drawText("6 DECEMBER 2026", W - MX - textWidth("6 DECEMBER 2026", 2), y, 2, GREY);
y += 26;
const leadHead = ["EIGHT KILLED AS MILITANTS", "STORM PAKISTAN MINE"];
leadHead.forEach((ln) => {
  drawText(ln, MX, y, 4, INK);
  y += 34;
});
y += 6;
// Lead body (left) + scene (right)
const leadTextW = 600;
const sceneX = MX + leadTextW + 16;
const sceneW = W - MX - sceneX;
const sceneH = 168;
drawScene(sceneX, y, sceneW, sceneH);
fillRect(sceneX, y, sceneW, 2, INK);
fillRect(sceneX, y + sceneH - 2, sceneW, 2, INK);
drawText("REKO DIQ, BALOCHISTAN - DAWN OVER THE HILLS", sceneX, y + sceneH + 8, 1, GREY);
const leadBody =
  "Gunmen stormed the Reko Diq copper and gold mine in Balochistan on Saturday, killing eight people - one Australian, two South Africans and five Pakistanis - and seizing about 30 workers as hostages. Security forces freed more than 950 staff, killed all seven attackers and ended the rescue operation. The Balochistan Liberation Front claimed the attack.";
drawWrapped(leadBody, MX, y, 2, INK, Math.floor(leadTextW / CHAR_W(2)), 9, 17);
y += sceneH + 30;
drawText("SOURCE: CNN, 6 DECEMBER 2026  -  ALSO REPORTED BY THE TIMES", MX, y, 2, GREY);
y += 24;
hRule(MX, y, CW, 2, INK);
y += 14;

// ---- Smaller stories: 3 columns x 2 rows ----------------------------------
interface Card {
  kicker: string;
  head: string;
  body: string;
  source: string;
}
const cards: Card[] = [
  {
    kicker: "UNITED STATES",
    head: "JUDGE HALTS FIRING-SQUAD EXECUTION",
    body: "A judge paused the firing-squad execution of Fort Hood gunman Nidal Hasan.",
    source: "AP - 6 DEC 2026",
  },
  {
    kicker: "WEATHER - CALIFORNIA",
    head: "LOS ANGELES BRACES FOR WINTER STORM",
    body: "Southern California braced for a life-threatening winter storm and flash floods.",
    source: "AP - 6 DEC 2026",
  },
  {
    kicker: "THE GAMBIA",
    head: "GAMBIANS AWAIT VOTE RESULTS",
    body: "Results were due Sunday after Gambians voted, with Barrow seeking a third term.",
    source: "REUTERS - 6 DEC 2026",
  },
  {
    kicker: "CHINA",
    head: "TUNNEL TRUCK FIRE KILLS MORE THAN 20",
    body: "A truck fire in a Fujian tunnel killed more than 20 people trapped inside.",
    source: "SCMP - 6 DEC 2026",
  },
  {
    kicker: "CRICKET - INDIA",
    head: "RAHUL NAMED ODI VICE-CAPTAIN",
    body: "KL Rahul was named India's one-day vice-captain for the Sri Lanka series.",
    source: "DAILY JAGRAN - 6 DEC 2026",
  },
  {
    kicker: "CHESS",
    head: "GUKESH DRAWS GAME EIGHT",
    body: "World champion D Gukesh drew Game 8 against Uzbekistan's Javokhir Sindarov.",
    source: "DAILY JAGRAN - 6 DEC 2026",
  },
];
const gap = 14;
const cardW = Math.floor((CW - 2 * gap) / 3);
const cardH = 196;
for (let row = 0; row < 2; row++) {
  for (let col = 0; col < 3; col++) {
    const c = cards[row * 3 + col];
    const cx = MX + col * (cardW + gap);
    const cy = y + row * (cardH + gap);
    fillRect(cx, cy, cardW, 2, RED);
    let ty = cy + 12;
    drawText(c.kicker, cx, ty, 2, RED);
    ty += 24;
    const headLines = wrap(c.head, Math.floor(cardW / CHAR_W(2))).slice(0, 3);
    headLines.forEach((ln) => {
      drawText(ln, cx, ty, 2, INK);
      ty += 17;
    });
    ty += 4;
    drawWrapped(c.body, cx, ty, 2, INK, Math.floor(cardW / CHAR_W(2)), 4, 16);
    drawText(c.source, cx, cy + cardH - 20, 2, BLUE);
  }
}
y += 2 * cardH + gap + 12;
hRule(MX, y, CW, 2, INK);
y += 12;
drawTextCentered("ALL STORIES REPORTED ON SUNDAY 6 DECEMBER 2026 - SOURCES NAMED ON EVERY CARD", W / 2, y, 2, GREY);
y += 22;
drawTextCentered("THE SUNDAY GLOBE - ONE PAGE, ONE DAY, THE WHOLE WORLD", W / 2, y, 2, INK);

// ------------------------------------------------------------- PNG encode ---
function crc32(buf: Buffer): number {
  let table = (crc32 as unknown as { t?: Int32Array }).t;
  if (!table) {
    table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
    (crc32 as unknown as { t?: Int32Array }).t = table;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  const crcBuf = Buffer.concat([Buffer.from(type, "ascii"), data]);
  out.writeUInt32BE(crc32(crcBuf), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  // raw scanlines: filter byte 0 + RGB rows
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let row = 0; row < H; row++) {
    raw[row * (1 + W * 3)] = 0;
    buf.copy(raw, row * (1 + W * 3) + 1, row * W * 3, (row + 1) * W * 3);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

fs.mkdirSync("/output", { recursive: true });
const png = encodePNG();
fs.writeFileSync("/output/entry.png", png);
console.log(`wrote /output/entry.png ${png.length} bytes ${W}x${H}`);
