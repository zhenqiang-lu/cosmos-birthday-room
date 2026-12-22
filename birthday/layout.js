// Coordinates are in metres. The origin is the centre of the birthday table.
export const walls = { left: -6.4, right: 6.4, back: -5, front: 6.6, height: 4.45 }
export const start = { yaw: 0, pitch: -0.096, zoom: 1, x: 0, z: 3.12 }
export const portrait = './birthday/portrait.jpg'
// Centre and footprint of each solid piece, including the projecting trims.
export const fixtures = {
  leftCurtain: [-2.25, -4.675, 0.54, 0.644],
  rightCurtain: [2.25, -4.675, 0.54, 0.644],
  pottedPlant: [-2.65, -3.13, 0.48, 0.48],
  bed: [-4.27, -3.08, 2.57, 3.46],
  leftStand: [-5.88, -4.41, 0.7, 0.77],
  rightStand: [-2.67, -4.41, 0.7, 0.77],
  bench: [0, -4.42, 3.92, 1.04],
  desk: [4.17, -4.21, 3.03, 1.2],
  chair: [4, -3.07, 0.77, 0.85],
  ficus: [5.89, -3, 0.6, 0.68],
  library: [6.04, -0.92, 0.72, 3.05],
  piano: [5.84, 2.15, 1.02, 2.3],
  stool: [4.75, 2.15, 0.61, 1.05],
  wardrobe: [-5.91, 3.63, 0.96, 4.25],
  doorway: [-3.66, 6.42, 1.58, 0.38],
  fern: [-2.4, 5.94, 0.82, 0.88],
  fireplace: [1.05, 6.05, 3.22, 1.12],
  sofa: [4.7, 5.44, 1.47, 2.1],
  lamp: [5.75, 5.92, 0.59, 0.6],
  tea: [2.89, 4.62, 1.04, 1.04],
  ottoman: [-4.26, -0.79, 1.91, 0.7],
}
export function anchor(name) {
  const [x, z] = fixtures[name]
  return [x, 0, z]
}
export const furniture = Object.values(fixtures).map(([x, z, w, d]) => [x, z, w / 2, d / 2])

// All destinations are standing positions; walking resumes from the chosen view.
export const stops = [
  { name: '房间全景', icon: 'view', x: -2.45, z: 4.78, yaw: -0.429, pitch: -0.047 },
  {
    name: '生日相框',
    icon: 'photo',
    x: -0.537,
    z: 1.33,
    yaw: 0.16,
    pitch: -0.247,
    hint: '点照片放大，翻面读生日寄语',
  },
  {
    name: '床边',
    icon: 'bed',
    x: -3.2,
    z: 1.18,
    yaw: 0.25,
    pitch: -0.102,
    hint: '摸摸小熊，或点床头灯切换灯光',
  },
  {
    name: '窗边',
    icon: 'window',
    x: 0.22,
    z: -3.25,
    yaw: -0.196,
    pitch: -0.082,
    hint: '点窗外的夜空，切换雪景',
  },
  {
    name: '书桌',
    icon: 'book',
    x: 3.24,
    z: -1.743,
    yaw: -0.349,
    pitch: -0.238,
    hint: '点开笔记本，写下生日愿望',
  },
  {
    name: '钢琴',
    icon: 'piano',
    x: 4.094,
    z: 2.15,
    yaw: -Math.PI / 2,
    pitch: -0.353,
    hint: '点琴键弹奏，点乐谱播放生日歌',
  },
  {
    name: '壁炉',
    icon: 'fire',
    x: 0.012,
    z: 2.302,
    yaw: Math.PI + 0.363,
    pitch: -0.071,
    hint: '点壁炉可以熄灭或点燃炉火',
  },
]
