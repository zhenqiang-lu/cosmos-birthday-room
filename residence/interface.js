import { width, depth, height, rooms, furniture, glazing, walls } from './plan.js'

const paths = {
  logo: 'M2 20V7l9-4 11 5v12H2Zm9-17v17M2 12l9-4 11 5m-6-2v9m3-3h3',
  cube: 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10',
  sphere: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM6 12a6 6 0 0 1 6-6m-5 9h.01',
  map: 'M3 3h18v18H3ZM3 12h4m4 0h2V3m0 9h8m-5 4v5',
  camera:
    'M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1Zm13.5 6.5a4.5 4.5 0 1 0-9 0 4.5 4.5 0 1 0 9 0Z',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  up: 'm7 15 5-5 5 5',
  open: 'M5 19 19 5M6 5h13v13',
  close: 'M5 5l14 14M5 19 19 5',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink: 'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
  stick: 'm9 5 3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
}
export function icon(name) {
  return `<svg class="i-${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="${paths[name]}"/></svg>`
}

function floorPlan(mini = false) {
  const rects = furniture
    .map(([x, z, w, d]) => `<rect x="${x - w / 2}" y="${z - d / 2}" width="${w}" height="${d}" rx=".05"/>`)
    .join('')
  function runs(segments) {
    return segments
      .map(({ axis, from, to, offset }) =>
        axis === 'x' ? `M${from} ${offset}H${to}` : `M${offset} ${from}V${to}`,
      )
      .join(' ')
  }
  return `<svg class="drawing" aria-hidden="true" viewBox="0 0 ${width} ${depth}">
    <g class="blocks">${rects}</g>
    <path fill="none" stroke="currentColor" stroke-width=".058" d="${runs(glazing)}"/>
    <path fill="none" stroke="currentColor" stroke-width=".145" stroke-linecap="square" d="${runs(walls)}"/>
    <g class="bearing">
      <path fill="currentColor" opacity=".45" d="M0 0 -1.25 -1.58Q0 -2.38 1.25 -1.58Z"/>
      <circle fill="currentColor" stroke="white" stroke-width=".09" r="${mini ? 0.43 : 0.19}"/>
    </g>
  </svg>`
}

function labels() {
  return rooms
    .map(
      ({ name, bounds: [x1, z1, x2, z2] }, i) =>
        `<button data-room="${i}" style="left:${(50 * (x1 + x2)) / width}%;top:${(50 * (z1 + z2)) / depth}%">${name}</button>`,
    )
    .join('')
}

export function controls() {
  const group = document.createElement('div')
  group.className = 'controls'
  group.innerHTML = `
    <header>
      <div class="identity">${icon('logo')}<div><strong>湖畔平层</strong><small>${width * depth} ㎡<i></i>层高 ${height} m</small></div></div>
      <div class="tools">
        <div class="modes glass" role="group" aria-label="显示模式">
          <button aria-pressed="true" data-mode="color">${icon('sphere')}材质</button>
          <button aria-pressed="false" data-mode="white">${icon('cube')}白模</button>
        </div>
        <button class="glass capture" aria-label="导出 8K 图片" title="导出 8K 图片">${icon('camera')}8K</button>
        <button class="glass screen" title="全屏" aria-label="全屏" hidden>${icon('expand')}</button>
      </div>
    </header>
    <div class="stick glass" aria-hidden="true">${icon('stick')}<span></span></div>
    <div class="tour">
      <nav class="glass" aria-label="切换空间">
        <button data-step="-1" title="上一个空间" aria-label="上一个空间">${icon('left')}</button>
        <button class="place" aria-haspopup="dialog" title="选择空间"><span>客厅</span>${icon('up')}</button>
        <button data-step="1" title="下一个空间" aria-label="下一个空间">${icon('right')}</button>
      </nav>
      <div class="guide">拖动环顾<i></i><span class="keys">WASD 移动<i></i>滚轮缩放</span><span class="touch">摇杆移动<i></i>双指缩放</span></div>
    </div>
    <button class="mini glass" aria-haspopup="dialog" aria-label="打开户型图">${floorPlan(true)}${icon('map')}<span>户型图${icon('open')}</span></button>
    <dialog aria-labelledby="floor-title">
      <div class="plan-head">
        <div><h2 id="floor-title">户型图</h2><p>选择空间即可前往</p></div>
        <button class="close" aria-label="关闭户型图" autofocus>${icon('close')}</button>
      </div>
      <div class="plan">${floorPlan()}<div class="labels">${labels()}</div></div>
      <div class="scale"><span>${width} × ${depth} m</span><span>层高 ${height} m</span><span>↑ N</span></div>
    </dialog>
    <div class="veil" role="status">${icon('logo')}<span>正在载入住宅</span><progress max="1"></progress></div>
    <div class="notice glass" role="status" hidden></div>
  `
  return group
}
