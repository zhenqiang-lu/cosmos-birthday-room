import * as T from 'three'
import { tune } from './music.js'
import { wood, metal, fabric, quilt, luminous } from './interior.js'
import { oak, walnut, ivory, brass, jade, wine, dark } from './decor.js'
import { fixtures, anchor } from './layout.js'
import { cos, sin } from './geometry.js'

function writingDesk(k) {
  const {
    box,
    oval,
    line,
    section,
    shadow,
    art,
    target,
    turned,
    pole,
    ring,
    books,
    lamp,
    teacup,
    bouquet,
    plant,
  } = k
  const [x, z] = fixtures.desk
  section([x, 0, z], 0, () => {
    shadow(0, 0.002, 0, 5.2, 2.42, 0.85)
    box([0, 0.867, 0], [3.016, 0.108, 1.13], walnut, wood, 0.034)
    box([0, 0.815, 0], [2.97, 0.016, 1.109], brass, metal)
    box([0, 0.924, 0.165], [1.466, 0.008, 0.716], jade, fabric, 0.004)
    for (const d of [-1, 1]) {
      for (const e of [-1, 1]) {
        turned(
          [d * 1.319, 0.002, e * 0.446],
          [
            [0.059, 0],
            [0.067, 0.043],
            [0.046, 0.08],
            [0.053, 0.494],
            [0.096, 0.53],
            [0.096, 0.62],
            [0.082, 0.665],
            [0.096, 0.738],
            [0.096, 0.82],
          ],
          walnut,
        )
        ring(d * 1.319, 0.103, e * 0.446, 0.048, 0.008)
      }
      box([d * 1.07, 0.517, 0], [0.655, 0.597, 0.952], walnut, wood, 0.041)
      for (let j = 0; j < 3; j++) {
        const h = 0.331 + j * 0.184
        box([d * 1.026, h, 0.485], [0.541, 0.167, 0.053], oak, wood, 0.012)
        box([d * 1.026, h, 0.515], [0.461, 0.12, 0.009], walnut, wood)
        for (const side of [-1, 1])
          oval([d * 1.026 + 0.082 * side, h, 0.548], [0.032, 0.032, 0.027], brass, metal)
        line(
          [
            [d * 1.026 - 0.084, h, 0.55],
            [d * 1.026, h - 0.046, 0.562],
            [d * 1.026 + 0.084, h, 0.55],
          ],
          0.009,
          brass,
          metal,
        )
      }
    }
    box([0, 0.75, -0.09], [1.58, 0.134, 0.899], walnut, wood, 0.009)
    box([0, 0.752, 0.371], [0.235, 0.022, 0.043], brass, metal, 0.006)
    books(-1.33, 0.922, -0.322, 10)
    teacup(-0.669, 0.93, 0.215, 0.95)
    lamp(0.613, 0.926, -0.26, 1.09)
    bouquet(1.205, 0.923, -0.187, 0.81)
    // A bound journal, ruled pages, bookmark, gold-nibbed pen and inkwell.
    section([-0.112, 0.932, 0.199], -0.167, () => {
      box([0, 0.016, 0], [0.647, 0.033, 0.417], wine, fabric, 0.011)
      for (const d of [-1, 1]) {
        box([d * 0.157, 0.047, 0], [0.302, 0.043, 0.385], ivory, 0, 0.014, [0, 0, -d * 0.063])
        for (let j = 0; j < 13; j++)
          box([d * 0.157, 0.07, j * 0.024 - 0.146], [0.242, 0.001, 0.0017], '#a6a6b1', 0, 0, [
            0,
            0,
            -d * 0.063,
          ])
      }
      box([0.222, 0.069, 0.185], [0.027, 0.006, 0.156], wine, fabric)
      line(
        [
          [-0.239, 0.086, 0.127],
          [-0.12, 0.081, -0.067],
        ],
        0.011,
        dark,
      )
      line(
        [
          [-0.239, 0.086, 0.127],
          [-0.25, 0.085, 0.145],
        ],
        0.006,
        brass,
        metal,
      )
      target('book', [0, 0.059, 0], [0.648, 0.105, 0.46])
    })
    pole([0.414, 0.981, 0.186], 0.061, 0.075, 0.101, '#1f373e', metal, undefined, 8)
    pole([0.414, 1.053, 0.186], 0.054, 0.051, 0.051, brass, metal)
    for (const h of [1.793, 2.46]) {
      box([0.549, h, -0.514], [1.553, 0.065, 0.499], walnut, wood, 0.017)
      for (const u of [-0.056, 1.16])
        line(
          [
            [u, h - 0.249, -0.734],
            [u, h - 0.058, -0.427],
          ],
          0.014,
          brass,
          metal,
        )
    }
    books(-0.105, 1.826, -0.531, 15)
    plant(0.996, 1.826, -0.542, 0.623)
    books(0.52, 2.493, -0.539, 14, 2)
    turned(
      [0.098, 2.495, -0.536],
      [
        [0.079, 0],
        [0.121, 0.102],
        [0.097, 0.193],
        [0.042, 0.261],
        [0.044, 0.359],
        [0.059, 0.374],
      ],
      jade,
      metal,
    )
    art([-0.943, 2.184, -0.731], 1.107, 1.321, 0)
    // Memos clipped to the wall below the painting.
    for (let j = 0; j < 4; j++) {
      box(
        [-0.655 + 0.214 * j, 1.337 + 0.026 * sin(j), -0.737],
        [0.176, 0.209, 0.009],
        j % 2 ? '#fbc97c' : '#ffc5ab',
        0,
        0,
        [0, 0, 0.128 * cos(j)],
      )
      oval([-0.655 + 0.214 * j, 1.421 + 0.026 * sin(j), -0.724], [0.014, 0.016, 0.012], wine)
    }
  })
  section(anchor('chair'), -0.176, () => {
    shadow(0, 0.006, 0, 1.39, 1.33)
    box([0, 0.493, 0], [0.682, 0.109, 0.646], walnut, wood, 0.036)
    box([0, 0.571, 0], [0.671, 0.122, 0.647], jade, quilt, 0.059)
    for (const x of [-0.284, 0.284])
      for (const z of [-0.267, 0.267]) {
        turned(
          [x, 0, z],
          [
            [0.039, 0],
            [0.032, 0.061],
            [0.043, 0.313],
            [0.048, 0.404],
            [0.058, 0.431],
            [0.058, 0.504],
          ],
          walnut,
        )
        if (z > 0)
          line(
            [
              [x, 0.482, z],
              [x, 0.933, 0.356],
              [x, 1.251, 0.344],
            ],
            0.034,
            walnut,
            wood,
          )
      }
    for (let j = -3; j <= 3; j++)
      line(
        [
          [j * 0.074, 0.574, 0.294],
          [j * 0.061, 0.824, 0.335],
          [j * 0.074, 1.142, 0.378],
        ],
        0.016,
        walnut,
        wood,
      )
    box([0, 1.201, 0.364], [0.728, 0.193, 0.085], walnut, wood, 0.036)
    box([0, 1.207, 0.408], [0.606, 0.108, 0.021], oak, wood, 0.01)
    oval([0, 1.201, 0.428], [0.067, 0.05, 0.013], brass, metal)
  })
  plant(5.89, 0.002, -3, 1.88)
  k.flush()
}

function library(k) {
  const { box, oval, section, books, plant, turned, shadow, art } = k
  section(anchor('library'), -Math.PI / 2, () => {
    shadow(0, 0.004, 0, 4.677, 1.703)
    box([0, 1.587, -0.218], [3.05, 3.17, 0.118], dark, wood)
    for (const y of [0.114, 0.771, 3.083, 3.181]) box([0, y, 0], [3.075, 0.086, 0.687], walnut, wood, 0.019)
    for (const x of [-1.461, -0.496, 0.496, 1.461]) {
      box([x, 1.635, 0.018], [0.089, 2.94, 0.609], walnut, wood)
      box([x, 1.635, 0.33], [0.051, 2.94, 0.031], oak, wood)
    }
    for (let j = 0; j < 3; j++) {
      const x = j * 0.976 - 0.976
      box([x, 0.45, 0.011], [0.906, 0.588, 0.55], oak, wood)
      box([x, 0.452, 0.298], [0.81, 0.472, 0.025], walnut, wood)
      oval([x, 0.516, 0.354], [0.045, 0.036, 0.042], brass, metal)
      for (let i = 0; i < 5; i++) {
        const y = 0.798 + i * 0.452
        box([x, y, 0.035], [0.913, 0.043, 0.557], oak, wood)
        box([x, y - 0.028, 0.287], [0.843, 0.009, 0.026], '#ffd587', luminous)
        if ((i + j) % 4 === 2) {
          for (let n = 0; n < 3; n++)
            box(
              [x - 0.178, y + 0.052 + n * 0.061, 0.114],
              [0.355, 0.057, 0.228],
              n === 1 ? jade : wine,
              fabric,
              0.005,
            )
          plant(x + 0.214, y + 0.023, 0.097, 0.436)
        } else if ((i + 2 * j) % 5 === 3) {
          art([x - 0.117, y + 0.225, -0.023], 0.42, 0.374, (j + 2) % 4)
          turned(
            [x + 0.266, y + 0.023, 0.131],
            [
              [0.079, 0],
              [0.121, 0.084],
              [0.082, 0.151],
              [0.046, 0.203],
              [0.048, 0.298],
            ],
            ivory,
            metal,
          )
        } else {
          books(x - 0.401, y + 0.023, 0.128, 12 + ((i + j) % 3), i + j * 2)
        }
      }
    }
  })
  k.flush()
}

// Draw both pages from the same note sequence the music box plays.
function score(side) {
  const page = document.createElement('canvas')
  page.width = 600
  page.height = 840
  const c = page.getContext('2d')
  const paper = c.createLinearGradient(0, 0, 600, 0)
  paper.addColorStop(0, side < 0 ? '#ffe7c3' : '#c5a988')
  paper.addColorStop(0.5, '#fff1d9')
  paper.addColorStop(1, side < 0 ? '#c5a988' : '#ffe7c3')
  c.fillStyle = paper
  c.fillRect(0, 0, 600, 840)
  c.fillStyle = c.strokeStyle = '#392220'
  c.textAlign = 'center'
  c.font = 'italic bold 52px Georgia,serif'
  c.fillText('Happy Birthday', 300, 109)
  c.font = 'italic 25px Georgia,serif'
  c.fillText(side < 0 ? 'Dolce' : 'Cantabile', 300, 158)
  const rows = side < 0 ? [tune.slice(0, 6), tune.slice(6, 12)] : [tune.slice(12, 19), tune.slice(19)]
  for (const [i, notes] of rows.entries()) {
    const y = 296 + i * 289
    c.lineWidth = 2
    for (let j = 0; j < 5; j++) c.fillRect(54, y + j * 19, 492, 2)
    c.fillRect(54, y, 2, 78)
    c.fillRect(545, y, 4, 78)
    c.font = 'bold 34px Georgia,serif'
    c.fillText('3', 115, y + 32)
    c.fillText('4', 115, y + 68)
    c.font = '72px serif'
    c.fillText('𝄞', 81, y + 66)
    for (const [j, [pitch, duration]] of notes.entries()) {
      const x = 166 + (j * 358) / (notes.length - 1)
      const step = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 6, 6, 7][pitch - 60]
      const h = y + 95 - step * 9.5
      if (step === 0) c.fillRect(x - 19, h, 38, 2)
      if (pitch === 70) {
        c.font = '36px serif'
        c.fillText('♭', x - 23, h + 5)
      }
      c.beginPath()
      c.ellipse(x, h, 13, 8, -0.35, 0, Math.PI * 2)
      if (duration >= 2) c.stroke()
      else c.fill()
      c.fillRect(x + 11, h - 66, 2.6, 65)
      if (j === 0) {
        c.fillRect(x + 11, h - 66, 358 / (notes.length - 1), 6)
        c.fillRect(x + 18, h - 2, 5, 5)
      }
      if (j === 1) c.fillRect(x - 7, h - 55, 19, 5)
    }
  }
  return new T.CanvasTexture(page)
}

function piano(k) {
  const { box, section, line, art, turned, ring, shadow, target, teacup } = k
  const [x, z] = fixtures.piano
  const ebony = '#221a26'
  section([x, 0, z], -Math.PI / 2, () => {
    shadow(0, 0.008, 0, 3.51, 2.37, 0.8)
    box([0, 0.798, -0.165], [2.222, 1.503, 0.595], ebony, wood, 0.041)
    for (const y of [0.107, 1.543]) box([0, y, -0.155], [2.294, 0.087, 0.677], ebony, wood, 0.016)
    box([0, 1.488, -0.155], [2.29, 0.012, 0.666], brass, metal)
    box([0, 0.799, 0.164], [2.211, 0.118, 0.656], ebony, wood, 0.018)
    box([0, 0.827, 0.492], [2.182, 0.013, 0.013], brass, metal)
    for (const d of [-1, 1]) {
      box([d * 1.037, 0.922, 0.271], [0.126, 0.171, 0.443], ebony, wood, 0.034)
      turned(
        [d * 1.005, 0, 0.346],
        [
          [0.067, 0],
          [0.053, 0.08],
          [0.048, 0.437],
          [0.066, 0.563],
          [0.048, 0.632],
          [0.091, 0.718],
          [0.094, 0.76],
        ],
        ebony,
      )
      ring(d * 1.005, 0.096, 0.346, 0.056, 0.011)
      box([d * 0.671, 1.21, 0.141], [0.607, 0.399, 0.036], walnut, wood, 0.016)
      box([d * 0.671, 1.21, 0.163], [0.551, 0.352, 0.025], ebony, wood)
    }
    for (let i = -1; i <= 1; i++) box([i * 0.084, 0.136, 0.268], [0.048, 0.036, 0.323], brass, metal, 0.013)
    // An 88-key keyboard. Black keys sit above the white key hit volumes.
    let white = 0
    for (let pitch = 21; pitch <= 108; pitch++) {
      const black = [1, 3, 6, 8, 10].includes(pitch % 12)
      const p = [(white + (black ? 0 : 0.5) - 26) * 0.037, black ? 0.926 : 0.881, black ? 0.252 : 0.322]
      const size = black ? [0.021, 0.052, 0.176] : [0.035, 0.045, 0.316]
      box(p, size, black ? ebony : ivory, 0, 0.003)
      target('key-' + pitch, [p[0], p[1] + 0.001, p[2] + 0.001], size)
      if (!black) white++
    }
    box([0, 1.033, 0.212], [0.702, 0.034, 0.119], ebony, wood, 0.009)
    for (const d of [-1, 1]) {
      box([d * 0.142, 1.246, 0.199], [0.277, 0.386, 0.015], ivory, 0, 0, [-0.188, 0, 0])
      const sheet = k.picture(score(d), [d * 0.142, 1.248, 0.209], 0.276, 0.384)
      sheet.rotateX(-0.188)
      for (const side of [-1, 1]) {
        box([d * 0.671 + side * 0.243, 1.21, 0.182], [0.005, 0.307, 0.004], brass, metal)
        box([d * 0.671, 1.21 + side * 0.154, 0.182], [0.49, 0.005, 0.004], brass, metal)
      }
    }
    target('music', [0, 1.247, 0.214], [0.594, 0.417, 0.081])
    art([0, 2.41, -0.51], 1.66, 1.221, 3)
    teacup(0.77, 1.577, -0.095)
    k.bouquet(-0.811, 1.588, -0.137, 0.831)
  })
  section(anchor('stool'), -Math.PI / 2, () => {
    shadow(0, 0.004, 0, 1.85, 0.93)
    box([0, 0.48, 0], [1.045, 0.126, 0.56], ebony, wood, 0.028)
    box([0, 0.581, 0], [1.039, 0.157, 0.562], wine, quilt, 0.065)
    for (const d of [-1, 1])
      for (const e of [-1, 1])
        line(
          [
            [d * 0.411, 0.42, e * 0.212],
            [d * 0.452, 0, e * 0.244],
          ],
          0.033,
          ebony,
          wood,
        )
  })
  k.flush()
}

export function study(k) {
  writingDesk(k)
  library(k)
  piano(k)
}
