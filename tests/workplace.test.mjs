import test from 'node:test'
import assert from 'node:assert/strict'
import { act, newGame, workAreas } from '../github-pages/js/game.js'
import { story, scene, menu } from '../github-pages/js/story.js'
import { buildPlace } from '../github-pages/js/places.js'
import { painter } from '../github-pages/js/paint.js'

function play(s, ...commands) {
  for (const id of commands) act(s, id)
  return s
}
const arrive = () =>
  play(
    newGame(4),
    'wake',
    'ready',
    'talk',
    'go:bathroom',
    'rinse',
    'go:lounge',
    'go:street',
    'go:station',
    'go:platform',
    'metro',
    'arrive',
  )

test('办公区、午休和加班都能通过三扇门往返，任务和阶段保持不变', () => {
  const s = arrive()
  for (const phase of ['desk', 'lunch', 'overtime']) {
    assert.equal(s.phase, phase)
    const tasks = s.tasks,
      office = scene(s)
    assert.deepEqual(
      story(s).exits.map((row) => row[0]),
      workAreas,
    )
    const officeMap = buildPlace(office, s)
    for (const [key, , action] of story(s).exits) {
      assert.ok(officeMap.doors[key])
      act(s, action)
      assert.equal(scene(s), key)
      const world = buildPlace(key, s)
      const info = story(s)
      for (const [id, , command] of info.spots) {
        assert.ok(world.points[id])
        if (command.startsWith('@')) assert.ok(menu(s, command.slice(1)))
      }
      assert.ok(world.doors[info.back[0]])
      act(s, info.back[2])
      assert.equal(scene(s), office)
      assert.equal(s.phase, phase)
      assert.equal(s.tasks, tasks)
    }
    if (phase === 'desk') act(s, 'done')
    else if (phase === 'lunch') play(s, 'meal', 'done', 'stay')
  }
  const start = s.clock,
    balance = s.cash
  play(s, 'go:pantry', 'brew', 'go:', 'go:restroom', 'hide', 'go:')
  assert.equal(s.clock, start + 11)
  while (s.phase === 'overtime') act(s, 'done')
  assert.equal(s.cash, balance)
  assert.equal(s.overtime, s.clock - 1080)
  act(s, 'go:lobby')
  assert.equal(scene(s), 'late')
})
test('自费牛奶只收一次，余额不足仍可冲黑咖啡，热水与工位共享', () => {
  const s = arrive(),
    broke = structuredClone(s)
  play(s, 'water', 'go:pantry', 'latte', 'brew', 'go:', 'go:pantry', 'latte', 'water')
  assert.equal(s.cash, 1526)
  assert.equal(s.clock, 554)
  assert.deepEqual(s.ledger.at(-1), { day: 1, label: '咖啡加奶', amount: -4 })
  assert.equal(story(s).label, '回工位')
  broke.cash = 3
  play(broke, 'go:pantry', 'latte')
  assert.equal(story(broke).label, '冲咖啡')
  act(broke, 'brew')
  assert.equal(broke.clock, 545)
  assert.equal(broke.cash, 3)
})
test('隔间休息和大堂散步会占用时间，散步进度可读档继续，不能跳步刷奖励', () => {
  const s = arrive(),
    tasks = s.tasks
  play(s, 'go:restroom', 'clips', 'hide', 'splash', 'splash', 'go:', 'go:lobby', 'reception')
  assert.equal(s.clock, 555)
  assert.equal(story(s).label, '去落地窗')
  play(s, 'view', 'go:', 'go:lobby')
  const saved = JSON.parse(JSON.stringify(s))
  assert.equal(story(saved).label, '绕过花池')
  play(saved, 'garden', 'reception', 'garden', 'view', 'reception')
  assert.equal(saved.clock, 565)
  assert.equal(saved.delay, 25)
  assert.equal(saved.fatigue, s.fatigue - 5)
  assert.equal(saved.tasks, tasks)
  assert.equal(story(saved).label, '回工位')
})
test('关闭面板后只保留当前帧的热区，双摇杆和剧情按钮互不遮挡', () => {
  const noop = () => {}
  const paint = painter(
    new Proxy(
      {
        createLinearGradient: () => ({ addColorStop: noop }),
        measureText: (t) => ({ width: t.length * 16 }),
      },
      { get: (o, k) => o[k] ?? noop },
    ),
  )
  for (const [w, h] of [
    [390, 844],
    [1141, 527],
    [1250, 745],
    [845, 475],
  ]) {
    const ui = {
      state: arrive(),
      images: {},
      hits: [],
      stick: { dx: 0, dy: 0 },
      gaze: { dx: 0, dy: 0 },
      markers: [],
      signs: [],
      w,
      h,
      extra: 0,
    }
    paint(ui, 0)
    const count = ui.hits.length
    ui.panel = 'nearby'
    paint(ui, 1)
    ui.panel = null
    paint(ui, 2)
    paint(ui, 3)
    assert.equal(ui.hits.length, count)
    assert.ok(!ui.hits.some(({ id }) => id === 'close'))
    const [left, action, right] = ['stick', '@work', 'gaze'].map((key) =>
      ui.hits.find(({ id }) => id === key),
    )
    assert.ok(left.x + left.width < action.x && action.x + action.width < right.x)
    const buttons = workAreas.map((key) => ui.hits.find(({ id }) => id === 'spot:' + key))
    assert.ok(buttons.every((button, i) => button.x + button.width < (buttons[i + 1]?.x ?? w)))
  }
})
