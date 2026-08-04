/* Óbito — el zombie que vive en tu escritorio */

const TEST_BREAK = false; // forzar modo recreo (solo para probar)

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

const S = 6; // escala del pixel art
const ZW = 20 * S; // ancho del zombie en pantalla
const ZH = 17 * S; // alto del zombie en pantalla
const MARGIN = 70;

let W = 0,
  H = 0,
  GROUND = 0;
function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  GROUND = H - 2;
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", resize);
resize();

const graveX = () => W - 180;
const isDay = () => {
  const h = new Date().getHours();
  return h >= 9 && h < 20;
};

const FRASES = [
  "cerebros...",
  "braaains...",
  "¿viste mi brazo?",
  "¿qué siglo es?",
  "*gruñido*",
  "uf, qué década...",
  "hambre... de abrazos",
  "lindo día para estar muerto",
];

const TEST_SING = false; // forzar que cante seguido (solo para probar)
const TEST_FX = false; // forzar brazo caído + moscas (solo para probar)
const TEST_HEAD = false; // forzar que se le caiga la cabeza (solo para probar)
const TEST_PEEK = false; // forzar que espíe desde el borde (solo para probar)

// canciones reales sobre la muerte (fragmentitos + crédito)
// solo se nombra al artista si hay un chiste de por medio
const CANCIONES = [
  { lines: ["♪ 'cause this is thriller ♪", "♪ thriller night! ♪"] },
  { lines: ["♪ another one bites the dust ♪"] },
  { lines: ["♪ ah ah ah ah, stayin' alive ♪", "(Bee Gees... aspiracional)"] },
  { lines: ["♪ I'm on the hiiighway to hell ♪"] },
  {
    lines: [
      "♪ in your head, in your head ♪",
      "♪ zombie, zombie, zombie-ie-ie ♪",
      "(The Cranberries, mi biografía)",
    ],
  },
  { lines: ["♪ knock, knock, knockin' on heaven's door ♪"] },
  {
    lines: [
      "♪ hubo un tiempo que fue hermoso ♪",
      "♪ y fui libre de verdad ♪",
      "(literalmente MI canción)",
    ],
  },
  { lines: ["♪ ¡matador, matador! ♪", "♪ ¿dónde estás, matador? ♪"] },
  { lines: ["♪ no estaba muerto, no, no ♪", "♪ ¡estaba de parranda! ♪"] },
  { lines: ["♪ don't fear the reaper ♪", "(buen consejo)"] },
  { lines: ["♪ ay de mí, llorona ♪", "♪ llorona de azul celeste ♪"] },
  {
    lines: [
      "♪ recuérdame, hoy me tengo que ir ♪",
      "(la de Coco... lloré, y no tengo lágrimas)",
    ],
  },
  { lines: ["♪ goin' up to the spirit in the sky ♪"] },
  {
    lines: [
      "♪ the show must go on! ♪",
      "♪ inside my heart is breaking ♪",
      "(Queen... sí, otra vez Queen)",
    ],
  },
  { lines: ["♪ live and let diiie! ♪"] },
  { lines: ["♪ Cementerio Club, nena ♪"] },
  { lines: ["♪ who you gonna call? ♪", "(Ghostbusters... ¡a mí no!)"] },
  { lines: ["♪ Baby, join me in deeeath ♪", "(Will you?)"] },
  { lines: ["♪ My loneliness is killing me ♪", "(AND IIIIII)"] },
];

const SIGN_TEXTS = [
  "¡ARRIBA!",
  "¡A ESTIRAR!",
  "¡CAMINÁ UN POCO!",
  "¡TOMÁ AGUA!",
  "¡VOS ESTÁS VIVA!",
  "YOU'RE DOING AMAZING, SWEETIEEE!",
];
const SIGN_HOLD = 4; // seg mostrando cada mensaje
const SIGN_FLIP = 0.5; // seg que tarda en dar vuelta el cartel

// ---- Estado ----
const Z = {
  x: 0,
  dir: -1,
  state: "boot",
  t: 0,
  dur: 1.2,
  anim: 0,
  feetY: 0,
  vy: 0,
  fallY: 0,
  pendingDance: 0,
  pendingSong: false,
  song: null,
  songLine: -1,
  armX: 0,
  headX: 0,
  peekEdge: 0,
  phase: 0,
};

let bubble = null; // { text, t }
let nextBubbleIn = 8;
let notes = []; // { x, y, t, ch }
let dirt = []; // { x, y, vx, vy, t }
let midnightDone = false;

let breakActive = false; // recreo: los primeros 5 min de cada hora
let fliesUntil = 0; // hasta cuando lo siguen las moscas
let stinkUntil = 0; // hasta cuando larga olorcito

let mx = -999,
  my = -999;
let pressed = false,
  dragging = false;
let pressX = 0,
  pressY = 0;
let lastTap = 0,
  tapTimer = null;
let clickable = false;

function setState(s, dur) {
  Z.state = s;
  Z.t = 0;
  Z.dur = dur || 0;
}

function say(text, secs, ax) {
  bubble = { text, t: secs || 2.6, ax };
}

function walk() {
  setState("walk", 3 + Math.random() * 5);
  const nowMs = performance.now();
  if (Math.random() < 0.1 && stinkUntil < nowMs) {
    stinkUntil = nowMs + (12 + Math.random() * 15) * 1000;
    if (Math.random() < 0.4) {
      say(
        Math.random() < 0.5
          ? "perdón... es el fiambre"
          : "*sniff*... ah, soy yo",
        2.4,
      );
    }
  }
  // el olorcito atrae a las moscas
  const stinky = stinkUntil > nowMs;
  if (Math.random() < (stinky ? 0.5 : 0.15) && fliesUntil < nowMs) {
    fliesUntil = nowMs + (20 + Math.random() * 25) * 1000;
  }
}

function armLoss() {
  Z.armX = Z.x;
  Z.phase = 0;
  setState("armloss", 99);
}

function trip() {
  say(Math.random() < 0.5 ? "¡uy! las rodillas" : "rigor mortis...", 2);
  spawnDirt(6, Z.x);
  setState("pile", 1.4);
}

function checkGrave() {
  setState("checkgrave", 30);
}

function headLoss() {
  Z.phase = 0;
  Z.headX = Math.max(
    MARGIN,
    Math.min(W - MARGIN, Z.x + Z.dir * (70 + Math.random() * 70)),
  );
  setState("headloss", 99);
  say("¡wiii!", 1.2, Z.headX);
}

function peek() {
  Z.phase = 0;
  Z.peekEdge = Z.x < W / 2 ? 0 : 1; // va al borde mas cercano
  setState("peek", 99);
}

function resume() {
  if (breakActive) setState("break", 0);
  else walk();
}

function dance(secs) {
  setState("dance", secs);
  Z.pendingDance = 0;
}

function sing() {
  Z.song = CANCIONES[Math.floor(Math.random() * CANCIONES.length)];
  Z.songLine = -1;
  setState("sing", Z.song.lines.length * 2.8 + 0.4);
}

function moonwalk() {
  setState("moonwalk", 2.5 + Math.random() * 1.5);
  if (Math.random() < 0.4) say("♪ uh!", 1.5);
}

function goGrave() {
  setState("gograve", 30);
  Z.dir = graveX() > Z.x ? 1 : -1;
  if (Math.random() < 0.5) say("cinco minutitos más...", 2.2);
}

function emerge() {
  Z.x = graveX();
  Z.phase = 0;
  makeBolt();
  setState("emerge", 3.4);
}

function startle() {
  if (!"walk idle moonwalk dance gograve sing".includes(Z.state)) return;
  setState("startle", 0.9);
  say("!", 1);
  Z.dir = mx > Z.x ? -1 : 1; // huye del click
}

function decide() {
  if (TEST_FX) return armLoss();
  if (TEST_HEAD) return headLoss();
  if (TEST_PEEK) return peek();
  if (TEST_SING) return sing();
  const r = Math.random();
  const buryW = isDay() ? 0.14 : 0.05;
  if (r < buryW) return goGrave();
  if (r < buryW + 0.12) return setState("idle", 2 + Math.random() * 2.5);
  if (r < buryW + 0.24) return moonwalk();
  if (r < buryW + 0.31) return dance(4.5 + Math.random() * 2.5);
  if (r < buryW + 0.39) return sing();
  if (r < buryW + 0.43) return armLoss();
  if (r < buryW + 0.46) return trip();
  if (r < buryW + 0.5) return headLoss();
  if (r < buryW + 0.54) return checkGrave();
  if (r < buryW + 0.58) return peek();
  if (r < buryW + 0.7) Z.dir *= -1;
  walk();
}

// ---- Dibujo ----
function drawGrid(rows, cx, bottomY, flip) {
  const h = rows.length;
  const w = rows[0].length;
  const x0 = Math.round(cx - (w * S) / 2);
  const y0 = Math.round(bottomY - h * S);
  for (let r = 0; r < h; r++) {
    const row = rows[r];
    for (let c = 0; c < w; c++) {
      const col = PAL[row[c]];
      if (!col) continue;
      const cc = flip ? w - 1 - c : c;
      ctx.fillStyle = col;
      ctx.fillRect(x0 + cc * S, y0 + r * S, S, S);
    }
  }
}

function drawZombieSinking(frac, cx) {
  // frac 0..1 = cuanto cuerpo esta afuera de la tierra
  const sink = Math.round((1 - frac) * ZH);
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - ZW, GROUND - ZH - 10, ZW * 2, ZH + 10);
  ctx.clip();
  drawGrid(FR.idle, cx, GROUND + sink, Z.dir === -1);
  ctx.restore();
}

function drawGrave() {
  const gx = graveX();
  drawGrid(STONE, gx, GROUND - 6, false);
  ctx.fillStyle = "#3a3f47";
  ctx.font = "bold " + 3 * S + 'px "Courier New"';
  ctx.textAlign = "center";
  ctx.fillText("RIP", gx, GROUND - 6 - 12 * S + 26);
  drawGrid(MOUND, gx + 4, GROUND, false);
  drawGrid(FLOWERS_L, gx - 12 * S, GROUND, false);
  drawGrid(FLOWERS_R, gx + 12 * S, GROUND, false);
}

function drawZzz(now) {
  const gx = graveX();
  ctx.textAlign = "center";
  for (let i = 0; i < 3; i++) {
    const phase = (now * 0.0006 + i * 0.33) % 1;
    const y = GROUND - 55 - phase * 40;
    ctx.globalAlpha = Math.max(0, 1 - phase) * 0.9;
    ctx.fillStyle = "#dfe6ff";
    ctx.font = "bold " + (11 + i * 3) + 'px "Courier New"';
    ctx.strokeStyle = "#141420";
    ctx.lineWidth = 2.5;
    ctx.strokeText("z", gx + 14 + Math.sin(phase * 6 + i) * 8, y);
    ctx.fillText("z", gx + 14 + Math.sin(phase * 6 + i) * 8, y);
  }
  ctx.globalAlpha = 1;
}

function drawSign(cx, headTopY, t, flip) {
  const hx = cx + (flip ? -2.5 : 2.5) * S; // manos alzadas

  // rotacion de mensajes: sostiene SIGN_HOLD seg y gira sobre el palo
  const cycle = SIGN_HOLD + SIGN_FLIP;
  const tc = t % cycle;
  const p = Math.max(0, (tc - SIGN_HOLD) / SIGN_FLIP); // 0..1 durante la vuelta
  const idx = Math.floor(t / cycle) + (p >= 0.5 ? 1 : 0);
  const text = SIGN_TEXTS[idx % SIGN_TEXTS.length];
  const sx = p > 0 ? Math.max(0.04, Math.abs(Math.cos(Math.PI * p))) : 1;

  ctx.save();
  ctx.translate(hx, headTopY + 4);
  ctx.rotate(Math.sin(t * 5) * 0.09);
  ctx.strokeStyle = "#141420";
  ctx.lineWidth = 2;
  // palo
  ctx.fillStyle = "#5c4128";
  ctx.fillRect(-2, -36, 5, 40);
  ctx.strokeRect(-2, -36, 5, 40);
  // cartel: se angosta hasta desaparecer y vuelve con el mensaje nuevo
  ctx.font = 'bold 15px "Courier New"';
  ctx.textAlign = "center";
  const tw = ctx.measureText(text).width;
  const bw = tw + 18,
    bh = 30;
  ctx.translate(0, -36 - bh / 2);
  ctx.scale(sx, 1);
  ctx.fillStyle = "#f7d354";
  ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.fillStyle = "#141420";
  ctx.fillText(text, 0, 5);
  ctx.restore();
}

function drawBubble() {
  if (!bubble) return;
  ctx.font = '600 13px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  const tw = ctx.measureText(bubble.text).width;
  const bw = tw + 20,
    bh = 26;
  const lift = Z.state === "break" ? 62 : 0;
  const anchor = bubble.ax !== undefined ? bubble.ax : Z.x;
  const anchorY = bubble.ax !== undefined ? GROUND - 9 * S : Z.feetY - ZH;
  let bx = anchor;
  bx = Math.max(bw / 2 + 6, Math.min(W - bw / 2 - 6, bx));
  const by = anchorY - bh - 16 - lift;

  ctx.fillStyle = "#fffef2";
  ctx.strokeStyle = "#141420";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx - bw / 2, by, bw, bh, 7);
  ctx.fill();
  ctx.stroke();
  // colita
  ctx.beginPath();
  ctx.moveTo(anchor - 5, by + bh - 1);
  ctx.lineTo(anchor + 7, by + bh - 1);
  ctx.lineTo(anchor + 1, by + bh + 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fffef2";
  ctx.fillRect(anchor - 4, by + bh - 2, 10, 3);

  ctx.fillStyle = "#1c1c28";
  ctx.fillText(bubble.text, bx, by + 17);
}

function drawStink(now) {
  ctx.fillStyle = "#9fd06e";
  for (let i = 0; i < 3; i++) {
    const phase = (now * 0.0005 + i * 0.37) % 1; // 0..1 subiendo
    const bx = Z.x + (i - 1) * 16;
    const by = Z.feetY - ZH + 6 - phase * 34;
    ctx.globalAlpha = Math.max(0, 0.8 - phase);
    for (let k = 0; k < 4; k++) {
      const wob = (Math.floor(now / 160) + k + i) % 2 ? 3 : -3;
      ctx.fillRect(bx + wob, by - k * 5, 3, 3);
    }
  }
  ctx.globalAlpha = 1;
}

function drawFlies(now) {
  const headY = Z.feetY - ZH + 20;
  for (let i = 0; i < 3; i++) {
    const a = now * 0.004 * (i % 2 ? 1 : -1) + i * 2.1;
    const fx = Z.x + Math.cos(a) * (26 + i * 7) + Math.sin(now * 0.01 + i) * 3;
    const fy = headY + Math.sin(a * 1.3) * 14;
    ctx.fillStyle = "#141420";
    ctx.fillRect(fx, fy, 3, 3);
    ctx.fillStyle = "#c9ced8"; // alita, para que se vea sobre fondos oscuros
    ctx.fillRect(fx + (Math.floor(now / 90) % 2 ? 2 : -1), fy - 2, 2, 2);
  }
  if (!bubble && Math.random() < 0.0008) say("¡fuera, moscas!", 1.8);
}

function spawnNote() {
  notes.push({
    x: Z.x + (Math.random() * 60 - 30),
    y: Z.feetY - ZH - 6,
    t: 0,
    ch: Math.random() < 0.5 ? "♪" : "♫",
  });
}

// ---- Rayo de pelicula de terror (cuando sale de la tumba) ----
let bolt = null;

function makeBolt() {
  const endX = graveX() + 4; // cae justo donde asoma la mano
  const endY = GROUND - 70;
  const startX = endX + (Math.random() * 160 - 80);
  const steps = 8;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const jag = i === 0 || i === steps ? 0 : Math.random() * 46 - 23;
    pts.push([startX + (endX - startX) * p + jag, endY * p]);
  }
  // ramita que se desvia a mitad de camino
  const [bx, by] = pts[3];
  const bdir = Math.random() < 0.5 ? -1 : 1;
  const branch = [
    [bx, by],
    [bx + bdir * (20 + Math.random() * 20), by + 30],
    [bx + bdir * (30 + Math.random() * 30), by + 65],
  ];
  bolt = { pts, branch };
}

function drawBolt(t) {
  if (!bolt) return;
  // parpadeo: destello, apagon, destello largo, se apaga
  const a =
    t < 0.08 ? 1 : t < 0.16 ? 0.15 : t < 0.3 ? 1 : Math.max(0, 1 - (t - 0.3) / 0.25);
  if (a <= 0) return;
  // resplandor en el cielo
  ctx.fillStyle = "rgba(225,235,255," + (0.13 * a).toFixed(3) + ")";
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const pts of [bolt.pts, bolt.branch]) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.strokeStyle = "#8fa7ff"; // halo azulado
    ctx.lineWidth = pts === bolt.pts ? 7 : 4;
    ctx.stroke();
    ctx.strokeStyle = "#f5f8ff"; // nucleo blanco
    ctx.lineWidth = pts === bolt.pts ? 3 : 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function spawnDirt(n, cx) {
  for (let i = 0; i < n; i++) {
    dirt.push({
      x: cx + (Math.random() * 40 - 20),
      y: GROUND - 4,
      vx: Math.random() * 120 - 60,
      vy: -(80 + Math.random() * 160),
      t: 0,
    });
  }
}

// ---- Loop principal ----
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  Z.t += dt;

  ctx.clearRect(0, 0, W, H);
  drawGrave();

  const d = new Date();

  // medianoche: la hora de los muertos
  if (d.getHours() === 0 && d.getMinutes() === 0) {
    if (!midnightDone) {
      midnightDone = true;
      say("¡LA HORA DE LOS MUERTOS!", 4);
      if (Z.state === "sleep") {
        Z.pendingDance = 25;
        emerge();
      } else if (Z.state !== "drag" && Z.state !== "fall") dance(25);
    }
  } else {
    midnightDone = false;
  }

  // recreo: primeros 5 min de cada hora, a levantarse
  const inBreakWindow =
    TEST_BREAK ||
    (d.getMinutes() < 5 && !(d.getHours() === 0 && d.getMinutes() === 0));
  if (inBreakWindow && !breakActive) {
    breakActive = true;
    if (Z.state === "sleep") emerge();
    else if ("walk idle moonwalk dance gograve startle".includes(Z.state))
      setState("break", 0);
  }
  if (!inBreakWindow && breakActive) {
    breakActive = false;
    if (Z.state === "break") {
      say("uf, cumplí... me vuelvo a lo mío", 2.5);
      walk();
    }
  }

  const flip = Z.dir === -1;
  Z.feetY = GROUND;
  let visible = true;

  switch (Z.state) {
    case "boot":
      visible = false;
      if (Z.t > Z.dur) emerge();
      break;

    case "sleep":
      visible = false;
      drawZzz(now);
      if (breakActive) {
        emerge();
        break;
      }
      if (Z.t > Z.dur) emerge();
      break;

    case "emerge": {
      visible = false;
      const HAND_T = 0.45; // el rayo cae y la mano revienta la tierra
      if (Z.t < 0.6) drawBolt(Z.t);
      if (Z.t >= HAND_T && Z.phase === 0) {
        Z.phase = 1;
        spawnDirt(14, graveX() + 4); // ¡explosion de tierra!
      }
      if (Z.t >= HAND_T && Z.t < 1.65) {
        const hf = Math.floor((Z.t - HAND_T) / 0.25) % 2 ? HAND1 : HAND2;
        drawGrid(hf, graveX() + 4, GROUND, false);
        if (Math.random() < 0.12) spawnDirt(1, graveX() + 4);
      } else if (Z.t >= 1.65) {
        const frac = Math.min(1, (Z.t - 1.65) / 1.6);
        drawZombieSinking(frac, Z.x);
        if (Math.random() < 0.25) spawnDirt(1, Z.x);
      }
      if (Z.t > Z.dur) {
        spawnDirt(8, Z.x);
        if (Z.pendingDance) dance(Z.pendingDance);
        else if (Z.pendingSong) {
          Z.pendingSong = false;
          sing();
        } else {
          Z.dir = -1;
          resume();
        }
      }
      break;
    }

    case "bury": {
      visible = false;
      const frac = 1 - Math.min(1, Z.t / 1.5);
      drawZombieSinking(frac, Z.x);
      if (Math.random() < 0.25) spawnDirt(1, Z.x);
      if (Z.t > 1.5) {
        const dur = isDay() ? 40 + Math.random() * 70 : 18 + Math.random() * 30;
        setState("sleep", dur);
      }
      break;
    }

    case "walk": {
      Z.x += Z.dir * 28 * dt;
      if (Z.x < MARGIN) Z.dir = 1;
      if (Z.x > W - MARGIN) Z.dir = -1;
      const f = Math.floor(Z.t / 0.3) % 2 ? FR.walk2 : FR.walk1;
      drawGrid(f, Z.x, GROUND, flip);
      if (Z.t > Z.dur) decide();
      break;
    }

    case "idle": {
      const blink = Z.t % 2.4 > 2.15;
      drawGrid(blink ? FR.blink : FR.idle, Z.x, GROUND, flip);
      if (Z.t > Z.dur) resume();
      break;
    }

    case "moonwalk": {
      Z.x -= Z.dir * 46 * dt; // camina para atras sin darse vuelta
      if (Z.x < MARGIN || Z.x > W - MARGIN) {
        resume();
        break;
      }
      const f = Math.floor(Z.t / 0.22) % 2 ? FR.walk2 : FR.walk1;
      drawGrid(f, Z.x, GROUND, flip);
      if (Math.random() < 0.03) spawnNote();
      if (Z.t > Z.dur) resume();
      break;
    }

    case "dance": {
      const beat = Math.floor(Z.t / 0.25) % 2;
      const face = Math.floor(Z.t / 1.1) % 2 === 0;
      drawGrid(
        beat ? FR.danceB : FR.danceA,
        Z.x,
        GROUND + (beat ? 2 : 0),
        face,
      );
      if (Math.random() < 0.05) spawnNote();
      if (Z.t > Z.dur) resume();
      break;
    }

    case "break": {
      // marcha del recreo: cruza la pantalla con su cartel, saltando
      Z.x += Z.dir * 75 * dt;
      if (Z.x < MARGIN) Z.dir = 1;
      if (Z.x > W - MARGIN) Z.dir = -1;
      const hp = Z.t % 3.2;
      const jump = hp < 0.5 ? 26 * Math.sin((Math.PI * hp) / 0.5) : 0;
      Z.feetY = GROUND - jump;
      const f = Math.floor(Z.t / 0.16) % 2 ? FR.march2 : FR.march1;
      drawGrid(f, Z.x, Z.feetY, flip);
      drawSign(Z.x, Z.feetY - ZH, Z.t, flip);
      if (Math.random() < 0.02) spawnNote();
      break;
    }

    case "sing": {
      const sway = Math.sin(Z.t * 2.6) * 3;
      const blink = Z.t % 2.4 > 2.2;
      drawGrid(blink ? FR.blink : FR.idle, Z.x + sway, GROUND, flip);
      const li = Math.min(Z.song.lines.length - 1, Math.floor(Z.t / 2.8));
      if (li !== Z.songLine) {
        Z.songLine = li;
        say(Z.song.lines[li], 2.6);
      }
      if (Math.random() < 0.06) spawnNote();
      if (Z.t > Z.dur) resume();
      break;
    }

    case "gograve": {
      const gx = graveX();
      Z.dir = gx > Z.x ? 1 : -1;
      Z.x += Z.dir * 40 * dt;
      const f = Math.floor(Z.t / 0.25) % 2 ? FR.walk2 : FR.walk1;
      drawGrid(f, Z.x, GROUND, Z.dir === -1);
      if (Math.abs(Z.x - gx) < 8) {
        Z.x = gx;
        setState("bury", 1.6);
      }
      break;
    }

    case "armloss": {
      // el brazo quedo tirado en Z.armX; saga en fases
      if (Z.phase < 4) drawGrid(ARM_FLOOR, Z.armX, GROUND, false);
      if (Z.phase === 0) {
        // sigue caminando como si nada
        Z.x += Z.dir * 28 * dt;
        const f = Math.floor(Z.t / 0.3) % 2 ? FR.noarm2 : FR.noarm1;
        drawGrid(f, Z.x, GROUND, flip);
        if (Z.t > 2.4) {
          Z.phase = 1;
          Z.t = 0;
          Z.dir *= -1;
          say("...¿y mi brazo?", 2.2);
        }
      } else if (Z.phase === 1) {
        // se dio cuenta, mira para atras
        drawGrid(FR.noarm2, Z.x, GROUND, Z.dir === -1);
        if (Z.t > 1.2) {
          Z.phase = 2;
          Z.t = 0;
        }
      } else if (Z.phase === 2) {
        // vuelve a buscarlo
        Z.dir = Z.armX > Z.x ? 1 : -1;
        Z.x += Z.dir * 34 * dt;
        const f = Math.floor(Z.t / 0.28) % 2 ? FR.noarm2 : FR.noarm1;
        drawGrid(f, Z.x, GROUND, Z.dir === -1);
        if (Math.abs(Z.x - Z.armX) < 14) {
          Z.phase = 3;
          Z.t = 0;
        }
      } else if (Z.phase === 3) {
        // lo levanta
        drawGrid(FR.danceB, Z.x, GROUND + 2, Z.dir === -1);
        if (Z.t > 0.8) {
          Z.phase = 4;
          Z.t = 0;
          say("¡acá estabas!", 2);
          spawnDirt(4, Z.x);
        }
      } else {
        // se lo encaja de nuevo
        drawGrid(FR.idle, Z.x, GROUND, Z.dir === -1);
        if (Z.t > 1.0) resume();
      }
      break;
    }

    case "headloss": {
      // la cabeza se le cae, rueda, y el cuerpo la busca a tientas
      const bodyF = Math.floor(Z.t / 0.35) % 2 ? FR.nohead2 : FR.nohead1;
      const headBlink = Z.t % 2.2 > 1.9;
      const headF = headBlink ? HEAD_BALL_BLINK : HEAD_BALL;
      if (Z.phase === 0) {
        // la cabeza vuela y rueda hasta headX
        const p = Math.min(1, Z.t / 1.1);
        const hx = Z.x + (Z.headX - Z.x) * p;
        const arc = p < 0.35 ? Math.sin((p / 0.35) * Math.PI) * 34 : 0;
        const bounce = p >= 0.35 ? Math.abs(Math.sin(p * 14)) * 9 * (1 - p) : 0;
        drawGrid(FR.nohead2, Z.x, GROUND, flip);
        drawGrid(
          headF,
          hx,
          GROUND - arc - bounce,
          Math.floor(now / 90) % 2 === 0,
        );
        if (p >= 1) {
          Z.phase = 1;
          Z.t = 0;
          say("...acá abajo", 2.2, Z.headX);
        }
      } else if (Z.phase === 1) {
        // el cuerpo busca a tientas... para el lado equivocado
        const wrong = Z.headX > Z.x ? -1 : 1;
        Z.x = Math.max(
          MARGIN / 2,
          Math.min(W - MARGIN / 2, Z.x + wrong * 16 * dt),
        );
        drawGrid(
          Math.floor(Z.t / 0.35) % 2 ? FR.nohead2 : FR.nohead1,
          Z.x,
          GROUND,
          wrong === -1,
        );
        drawGrid(headF, Z.headX, GROUND, false);
        if (Z.t > 1.6) {
          Z.phase = 2;
          Z.t = 0;
          say("¡frío!... ¡más frío!... ¡helado! ¡acá!", 2.8, Z.headX);
        }
      } else if (Z.phase === 2) {
        // ahora si, va hacia la cabeza
        const dir = Z.headX > Z.x ? 1 : -1;
        Z.x += dir * 30 * dt;
        drawGrid(bodyF, Z.x, GROUND, dir === -1);
        drawGrid(headF, Z.headX, GROUND, false);
        if (Math.abs(Z.x - Z.headX) < 12) {
          Z.phase = 3;
          Z.t = 0;
        }
      } else if (Z.phase === 3) {
        // se agacha y la levanta
        drawGrid(FR.nohead2, Z.x, GROUND + 4, flip);
        drawGrid(headF, Z.headX, GROUND, false);
        if (Z.t > 0.8) {
          Z.phase = 4;
          Z.t = 0;
          spawnDirt(4, Z.x);
          say("¡Casi pierdo la cabeza!", 2);
        }
      } else {
        // cabeza puesta de nuevo
        drawGrid(FR.idle, Z.x, GROUND, flip);
        if (Z.t > 1.0) resume();
      }
      break;
    }

    case "peek": {
      // desaparece por un borde y espia
      const hidden = Z.peekEdge ? W + ZW : -ZW;
      const shown = Z.peekEdge ? W + 18 : -18; // asomado: se ve una franjita
      if (Z.phase === 0) {
        // camina hasta desaparecer
        Z.dir = Z.peekEdge ? 1 : -1;
        Z.x += Z.dir * 55 * dt;
        const f = Math.floor(Z.t / 0.22) % 2 ? FR.walk2 : FR.walk1;
        drawGrid(f, Z.x, GROUND, flip);
        if (Z.peekEdge ? Z.x >= hidden : Z.x <= hidden) {
          Z.phase = 1;
          Z.t = 0;
        }
      } else if (Z.phase === 1) {
        // escondido, silencio dramatico
        if (Z.t > 1.6) {
          Z.phase = 2;
          Z.t = 0;
          say("...", 1.6, Z.peekEdge ? W - 40 : 40);
        }
      } else if (Z.phase === 2) {
        // se asoma despacito mirando hacia adentro
        const p = Math.min(1, Z.t / 0.9);
        Z.x = hidden + (shown - hidden) * p;
        Z.dir = Z.peekEdge ? -1 : 1;
        const blink = Z.t % 1.8 > 1.55;
        drawGrid(blink ? FR.blink : FR.idle, Z.x, GROUND, Z.dir === -1);
        if (Z.t > 3.2) {
          Z.phase = 3;
          Z.t = 0;
        }
      } else if (Z.phase === 3) {
        // se esconde rapidito
        const p = Math.min(1, Z.t / 0.35);
        Z.x = shown + (hidden - shown) * p;
        drawGrid(FR.idle, Z.x, GROUND, Z.peekEdge === 1);
        if (Z.t > 1.3) {
          Z.phase = 4;
          Z.t = 0;
        }
      } else {
        // vuelve caminando como si nada
        Z.dir = Z.peekEdge ? -1 : 1;
        resume();
      }
      break;
    }

    case "checkgrave": {
      // va a visitar su propia tumba
      const cx = graveX() - 46;
      Z.dir = cx > Z.x ? 1 : -1;
      Z.x += Z.dir * 34 * dt;
      const f = Math.floor(Z.t / 0.28) % 2 ? FR.walk2 : FR.walk1;
      drawGrid(f, Z.x, GROUND, Z.dir === -1);
      if (Math.abs(Z.x - cx) < 8) {
        Z.dir = 1; // mira la lapida
        setState("reading", 3.4);
        const c = [
          "sigo muerto... todo en orden",
          "qué linda letra",
          "le vendría bien un riego",
        ];
        say(c[Math.floor(Math.random() * c.length)], 2.8);
      }
      break;
    }

    case "reading": {
      const blink = Z.t % 2.4 > 2.15;
      drawGrid(blink ? FR.blink : FR.idle, Z.x, GROUND, false);
      if (Z.t > Z.dur) {
        Z.dir = -1;
        resume();
      }
      break;
    }

    case "startle": {
      const jump = 42 * Math.sin(Math.PI * Math.min(1, Z.t / 0.9));
      Z.feetY = GROUND - jump;
      drawGrid(FR.shock, Z.x, Z.feetY, flip);
      if (Z.t > 0.9) resume();
      break;
    }

    case "drag": {
      Z.x = Math.max(MARGIN / 2, Math.min(W - MARGIN / 2, mx));
      Z.feetY = Math.min(GROUND, my + Math.round(ZH * 0.65));
      const f = Math.floor(now / 120) % 2 ? FR.drag2 : FR.drag1;
      drawGrid(f, Z.x, Z.feetY, flip);
      break;
    }

    case "fall": {
      Z.vy += 3000 * dt;
      Z.fallY += Z.vy * dt;
      if (Z.fallY >= GROUND) {
        spawnDirt(12, Z.x);
        if (Math.random() < 0.4) say("auch...", 1.6);
        setState("pile", 1.7);
      } else {
        Z.feetY = Z.fallY;
        drawGrid(FR.drag1, Z.x, Z.feetY, flip);
      }
      break;
    }

    case "pile":
      drawGrid(PILE, Z.x, GROUND, flip);
      if (Z.t > Z.dur) setState("rise", 0.6);
      break;

    case "rise": {
      const frac = Math.min(1, Z.t / 0.6);
      drawZombieSinking(frac, Z.x);
      visible = false;
      if (Z.t >= 0.6) resume();
      break;
    }
  }

  // olorcito de muerto
  if ((TEST_FX || stinkUntil > now) && (visible || Z.state === "pile")) {
    drawStink(now);
  }

  // moscas de compañia
  if (
    (TEST_FX || fliesUntil > now) &&
    visible &&
    "walk idle moonwalk sing checkgrave reading armloss".includes(Z.state)
  ) {
    drawFlies(now);
  }

  // frases al azar mientras deambula
  if ("walk idle moonwalk".includes(Z.state)) {
    nextBubbleIn -= dt;
    if (nextBubbleIn <= 0) {
      say(FRASES[Math.floor(Math.random() * FRASES.length)], 2.8);
      nextBubbleIn = 18 + Math.random() * 30;
    }
  }

  // particulas
  dirt = dirt.filter((p) => (p.t += dt) < 0.8);
  for (const p of dirt) {
    p.vy += 900 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    ctx.fillStyle = p.t % 0.2 < 0.1 ? PAL.m : PAL.M;
    ctx.fillRect(p.x, Math.min(p.y, GROUND), 4, 4);
  }

  notes = notes.filter((n) => (n.t += dt) < 1.4);
  ctx.textAlign = "center";
  for (const n of notes) {
    ctx.globalAlpha = Math.max(0, 1 - n.t / 1.4);
    ctx.font = 'bold 16px "Segoe UI Symbol", sans-serif';
    ctx.fillStyle = "#141420";
    ctx.fillText(n.ch, n.x + 1, n.y - n.t * 34 + 1);
    ctx.fillStyle = "#b9e48f";
    ctx.fillText(n.ch, n.x, n.y - n.t * 34);
  }
  ctx.globalAlpha = 1;

  if (bubble) {
    bubble.t -= dt;
    if (bubble.t <= 0) bubble = null;
    else if (visible || Z.state === "pile") drawBubble();
  }

  updateClickable(visible);
  requestAnimationFrame(loop);
}

// ---- Mouse / interaccion ----
function overZombie(visible) {
  if (!visible && Z.state !== "pile") return false;
  return (
    Math.abs(mx - Z.x) < ZW / 2 + 8 && my > Z.feetY - ZH - 12 && my < GROUND + 4
  );
}

function overGrave() {
  const gx = graveX();
  return Math.abs(mx - gx) < 45 && my > GROUND - 12 * S - 20 && my < GROUND + 4;
}

function updateClickable(visible) {
  const over = dragging || overZombie(visible) || overGrave();
  if (over !== clickable) {
    clickable = over;
    window.obito.setClickable(over);
  }
  canvas.style.cursor = dragging
    ? "grabbing"
    : overZombie(visible)
      ? "grab"
      : "default";
}

window.addEventListener("mousemove", (e) => {
  mx = e.clientX;
  my = e.clientY;
  if (pressed && !dragging && Math.hypot(mx - pressX, my - pressY) > 8) {
    if (
      "walk idle moonwalk dance gograve startle break sing".includes(Z.state)
    ) {
      dragging = true;
      clearTimeout(tapTimer);
      lastTap = 0;
      bubble = null;
      setState("drag", 0);
    }
  }
});

window.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  if (Z.state === "sleep" && overGrave()) {
    say("¿quién osa…?", 2.2);
    emerge();
    return;
  }
  if (overZombie(true)) {
    pressed = true;
    pressX = e.clientX;
    pressY = e.clientY;
  }
});

window.addEventListener("mouseup", () => {
  if (dragging) {
    dragging = false;
    pressed = false;
    Z.vy = 0;
    Z.fallY = Z.feetY;
    setState("fall", 0);
    return;
  }
  if (!pressed) return;
  pressed = false;
  const nowT = performance.now();
  if (nowT - lastTap < 350) {
    clearTimeout(tapTimer);
    lastTap = 0;
    if ("walk idle moonwalk gograve startle dance sing".includes(Z.state))
      dance(6);
  } else {
    lastTap = nowT;
    tapTimer = setTimeout(startle, 360);
  }
});

window.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  window.obito.menu();
});

window.obito.onAction((a) => {
  if (a === "dance") {
    if (Z.state === "sleep") {
      Z.pendingDance = 8;
      emerge();
    } else if (
      "walk idle moonwalk gograve startle break sing".includes(Z.state)
    )
      dance(8);
  } else if (a === "sing") {
    if (Z.state === "sleep") {
      Z.pendingSong = true;
      emerge();
    } else if (
      "walk idle moonwalk gograve startle dance break".includes(Z.state)
    )
      sing();
  } else if (a === "sleep") {
    if ("walk idle moonwalk dance startle break sing".includes(Z.state))
      goGrave();
  }
});

// ---- Arranque: Óbito duerme un toque y sale de la tumba ----
Z.x = graveX();
requestAnimationFrame((t) => {
  last = t;
  loop(t);
});
