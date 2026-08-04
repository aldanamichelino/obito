/* Sprites de Óbito — pixel art definido como grillas de caracteres.
   Cada caracter mapea a un color de PAL; '.' es transparente. */

const PAL = {
  '.': null,
  'o': '#141420', // contorno
  'h': '#2e2b40', // pelo
  'g': '#8ed07a', // piel zombie
  'd': '#63a854', // piel sombra
  'w': '#f2f2e6', // blanco de ojo
  's': '#4a5578', // traje
  't': '#39415e', // traje sombra
  'b': '#20202b', // zapatos
  'a': '#a3a8b0', // piedra
  'c': '#787d86', // piedra sombra
  'm': '#7a5a3a', // tierra
  'M': '#5c4128', // tierra sombra
  'q': '#71804a', // piel podrida
  'r': '#e06a8a', // flor rosa
  'y': '#f2c14e'  // flor amarilla
};

// ---- Cabeza (filas 0-7), mirando a la derecha ----
const HEAD = [
  '....oooooo..........',
  '...ohhhhhho.........',
  '..ohgggggggo........',
  '..oggggggqgo........', // manchita podrida en la frente
  '..ogwoggowgo........', // ojitos bizcos
  '..ogqggggggo........', // manchita podrida en el cachete
  '..ogdooooggo........', // boca cosida
  '...oggddggo.........'
];

const HEAD_BLINK = HEAD.slice();
HEAD_BLINK[4] = '..oggoggoggo........'; // ojos cerrados

const HEAD_SHOCK = HEAD.slice();
HEAD_SHOCK[4] = '..owwwoowwwo........'; // ojos enormes
HEAD_SHOCK[6] = '..oggggggggo........';
HEAD_SHOCK[7] = '...ogoooogo.........'; // boca abierta

// ---- Torsos (filas 8-13) ----
// Brazos de zombie estirados hacia adelante, manitos colgando flojas
const TORSO_WALK = [
  '....oooooo..........',
  '...osssssso.........',
  '..oswssssoooooo.....',
  '..osssssstsssso.....',
  '..otssssssooogo.....',
  '...otssto...ogo.....'
];

// Brazos levantados (baile / colgado)
const TORSO_UP = [
  '....oooooo...ooo....',
  '...ossssssoosggo....',
  '..oswsssso.oooo.....',
  '..ossssssso.........',
  '..otsssssto.........',
  '...otssto...........'
];

// Brazos bajos (baile, pose agachada)
const TORSO_DOWN = [
  '....oooooo..........',
  '...osssssso.........',
  '..oswssssso.........',
  '..osssssssoooooo....',
  '..otssssssssggo.....',
  '...otssto.oooo......'
];

// Torso sin el brazo estirado (cuando se le cae)
const TORSO_NOARM = [
  '....oooooo..........',
  '...osssssso.........',
  '..oswssssso.........',
  '..ossssssso.........',
  '..otsssssto.........',
  '...otssto...........'
];

// ---- Piernas (filas 14-16) ----
// La pata delantera es un hueso pelado (con el zapato puesto igual)
const LEGS_STRIDE = [
  '...oso...owo........',
  '..oso.....owo.......',
  '.obbo.....obbo......'
];

const LEGS_TOGETHER = [
  '....oswo............',
  '....oswo............',
  '...obbbbo...........'
];

const LEGS_WIDE = [
  '..oso....owo........',
  '.oso......owo.......',
  'obbo......obbo......'
];

const LEGS_CROUCH = [
  '....oswo............',
  '...osswwo...........',
  '..obbbbbbo..........'
];

const LEGS_KICK1 = [
  '...oso.owo..........',
  '...oso..owo.........',
  '..obbo..obbo........'
];

const LEGS_KICK2 = [
  '...oso.owo..........',
  '..oso..owo..........',
  '..obbo.obbo.........'
];

// ---- Frames completos del zombie (20 de ancho, 17 filas) ----
const FR = {
  walk1: HEAD.concat(TORSO_WALK, LEGS_STRIDE),
  walk2: HEAD.concat(TORSO_WALK, LEGS_TOGETHER),
  idle: HEAD.concat(TORSO_WALK, LEGS_TOGETHER),
  blink: HEAD_BLINK.concat(TORSO_WALK, LEGS_TOGETHER),
  danceA: HEAD.concat(TORSO_UP, LEGS_WIDE),
  danceB: HEAD.concat(TORSO_DOWN, LEGS_CROUCH),
  march1: HEAD.concat(TORSO_UP, LEGS_STRIDE),
  march2: HEAD.concat(TORSO_UP, LEGS_TOGETHER),
  noarm1: HEAD.concat(TORSO_NOARM, LEGS_STRIDE),
  noarm2: HEAD.concat(TORSO_NOARM, LEGS_TOGETHER),
  shock: HEAD_SHOCK.concat(TORSO_UP, LEGS_STRIDE),
  drag1: HEAD_SHOCK.concat(TORSO_UP, LEGS_KICK1),
  drag2: HEAD_SHOCK.concat(TORSO_UP, LEGS_KICK2),
  nohead1: TORSO_WALK.concat(LEGS_STRIDE),
  nohead2: TORSO_WALK.concat(LEGS_TOGETHER)
};

// ---- Cabeza suelta (cuando se le cae y rueda) ----
const HEAD_BALL = HEAD.map(r => r.slice(1, 13)).concat(['...oooooo...']);
const HEAD_BALL_BLINK = HEAD_BLINK.map(r => r.slice(1, 13)).concat(['...oooooo...']);

// ---- Pila de zombie desparramado (despues de caer) ----
const PILE = [
  '.....ooooooo........',
  '..ooosssssssoo......',
  '.ogggossssssssobbo..',
  '.ogwgossssssttobbo..',
  '.ogggosssssssso.o...',
  '..ooo..oooooooo.....'
];

// ---- Lapida ----
const STONE = [
  '...oooooo...',
  '..oaaaaaao..',
  '.oaaaaaaaao.',
  '.oaaaaaaaao.',
  '.oaaaaaaaao.',
  '.oaaaaaaaao.',
  '.oaaaaaaaao.',
  '.oaacaaaaao.',
  '.oaaacaaaao.',
  '.oaaaaaaaao.',
  'oaaaaaaaaaao',
  'oooooooooooo'
];

// ---- Florcitas de la tumba (tres a la izquierda, dos a la derecha) ----
const FLOWERS_L = [
  '.r..........',
  'rwr....y....',
  '.r....ywy...',
  '.d.....y....',
  '.d..r..d....',
  '.d..d..d....'
];

const FLOWERS_R = [
  '..y.....',
  '.ywy....',
  '..y..r..',
  '..d.rwr.',
  '..d..r..',
  '..d..d..'
];

// ---- Montecito de tierra ----
const MOUND = [
  '....oooooo....',
  '..oommmmmmoo..',
  '.ommmMmmMmmmo.',
  '.oooooooooooo.'
];

// ---- Brazo tirado en el piso ----
const ARM_FLOOR = [
  '.oooooo.',
  'osssstgo',
  '.oooooo.'
];

// ---- Manito saliendo de la tumba ----
const HAND1 = [
  '.ogog.',
  '.oggo.',
  '.oggo.',
  '.oggo.',
  '..oo..'
];

const HAND2 = [
  '..ogo.',
  '.oggo.',
  '.oggo.',
  '.oggo.',
  '..oo..'
];

// ---- Validacion: filas parejas y caracteres conocidos ----
(function validate() {
  const all = Object.assign(
    { PILE, STONE, MOUND, HAND1, HAND2, ARM_FLOOR, HEAD_BALL, HEAD_BALL_BLINK, FLOWERS_L, FLOWERS_R }, FR);
  let ok = true;
  for (const [name, rows] of Object.entries(all)) {
    const w = rows[0].length;
    rows.forEach((row, i) => {
      if (row.length !== w) {
        console.error('sprite ' + name + ' fila ' + i + ': largo ' + row.length + ' != ' + w);
        ok = false;
      }
      for (const ch of row) {
        if (!(ch in PAL)) {
          console.error('sprite ' + name + ' fila ' + i + ': caracter desconocido "' + ch + '"');
          ok = false;
        }
      }
    });
  }
  if (ok) console.log('sprites ok');
})();
