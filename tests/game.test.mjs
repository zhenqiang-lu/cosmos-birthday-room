import assert from 'node:assert/strict'
import test from 'node:test'
import { act, advance, newGame, task, weekend } from '../github-pages/js/game.js'
import { story, menu, scene } from '../github-pages/js/story.js'

const wash = ['go:bathroom', 'rinse', 'go:lounge']
const ride = ['go:street', 'go:station', 'go:platform', 'metro']
function office(s) {
  act(s, 'wake')
  act(s, 'ready')
  act(s, 'talk')
  for (const action of [...wash, ...ride]) act(s, action)
  assert.equal(s.phase, 'metro')
  assert.match(story(s).line, /送上了车/)
  act(s, 'arrive')
  assert.equal(s.phase, 'desk')
}
function work(s) {
  while (s.phase === 'desk' || s.phase === 'lunch') act(s, s.phase === 'desk' ? 'done' : 'meal')
}
test('1 号发薪并自动记账，存档重载和打开工资单不会重复入账', () => {
  const s = newGame(42)
  assert.equal(s.cash, 1530)
  assert.deepEqual(
    s.ledger.map((r) => r.amount),
    [3000, -1200, -150, -120],
  )
  act(s, 'wake')
  assert.equal(s.phase, 'salary')
  const saved = JSON.parse(JSON.stringify(s))
  assert.match(menu(saved, 'salary').title, /3000/)
  assert.equal(saved.cash, 1530)
  assert.equal(saved.ledger.length, 4)
})
test('合租冷战、迟到、漏站、摸鱼和选错报表都有代价', () => {
  const s = newGame(7)
  for (const a of ['wake', 'ready', 'fight', ...wash, ...ride, 'scroll', 'scroll', 'arrive']) act(s, a)
  assert.equal(s.late, true)
  assert.equal(s.cold, 3)
  assert.match(s.note, /迟到/)
  const n = s.tasks,
    start = s.clock
  act(s, 'water')
  act(s, 'water')
  act(s, 'wrong')
  assert.equal(s.clock, start + 8 + 15)
  assert.equal(s.tasks, n)
  const [, , a, b, correct] = task(s)
  assert.notEqual(a, b)
  assert.equal(menu(s, 'work').options[correct][1], 'done')
})
test('加班不计薪、末班车后打车、次日起床疲惫', () => {
  const s = newGame(3)
  office(s)
  work(s)
  assert.equal(s.phase, 'boss')
  assert.match(menu(s, 'boss').body, /大家都理解一下/)
  const cash = s.cash
  act(s, 'stay')
  assert.equal(scene(s), 'late')
  act(s, 'water')
  while (s.phase === 'overtime') act(s, 'done')
  assert.ok(s.overtime >= 210)
  assert.equal(s.overtime, s.clock - 1080)
  assert.equal(s.cash, cash)
  if (s.clock < 1380) s.clock = 1380
  act(s, 'ride')
  assert.equal(s.cash, cash - 56)
  act(s, 'meal')
  act(s, 'sleep')
  assert.equal(s.day, 2)
  assert.ok(s.fatigue > 25)
  assert.equal(s.streak, 1)
})
test('拒绝加班后下个工作日增加工作量', () => {
  const s = newGame(21)
  office(s)
  work(s)
  const n = JSON.parse(JSON.stringify(s))
  act(s, 'stand')
  act(n, 'decline')
  for (const state of [s, n]) {
    assert.equal(state.overtime, 0)
    for (const a of ['ride', 'meal', 'sleep', 'wake']) act(state, a)
    if (state.phase === 'roommate') act(state, 'dodge')
    for (const action of [...wash, ...ride]) act(state, action)
    act(state, 'arrive')
  }
  assert.equal(s.tasks, n.tasks + 1)
  assert.equal(s.burden, 0)
})
test('首月到新月的模拟，长期搬家、晋升、辞职和周末', () => {
  const s = newGame(27)
  office(s)
  work(s)
  act(s, 'decline')
  for (const a of ['ride', 'meal', 'sleep']) act(s, a)
  let weekends = 0
  for (let m = 1; m <= 10; m++) {
    if (m !== 1) {
      assert.equal(s.phase, 'salary')
      assert.equal(s.ledger[0].amount, 3000)
      assert.equal(s.ledger[1].amount, -1200)
      if (weekend(s)) weekends++
      act(s, 'ready')
      if (s.phase === 'roommate') act(s, 'dodge')
      for (const action of wash) act(s, action)
      if (s.phase === 'rest') act(s, 'rest')
      else {
        for (const action of ride) act(s, action)
        act(s, 'arrive')
        work(s)
        if (s.phase === 'boss') act(s, 'decline')
        act(s, 'ride')
      }
      act(s, 'meal')
      act(s, 'sleep')
    }
    for (let i = 0; i < 5; i++) advance(s, false)
    assert.equal(s.phase, 'summary')
    assert.equal(s.records.length, m)
    assert.equal(s.cash, s.opening + s.ledger.reduce((v, r) => v + r.amount, 0))
    if (m < 10) act(s, 'next')
  }
  assert.ok(weekends)
  assert.ok(s.cash >= 4500)
  const resign = structuredClone(s)
  act(resign, 'quit')
  assert.equal(resign.phase, 'end')
  act(s, 'move')
  assert.equal(scene(s), 'flat')
  s.totalOT = 3600
  act(s, 'promote')
  assert.ok(s.promoted)
  act(s, 'next')
  assert.deepEqual(
    s.ledger.map((i) => i.amount),
    [3000, -1700, -150, -120],
  )
  act(s, 'ready')
  assert.notEqual(s.phase, 'roommate')
})
test('书桌便签和招聘收藏夹仅提供游戏内操作', () => {
  const s = newGame(10)
  const actions = (panel) => menu(s, panel).options.map(([, id]) => id)
  assert.deepEqual(actions('note'), ['@ledger', '@store', '@travel'])
  assert.deepEqual(actions('jobs'), ['close'])
  assert.equal(s.cash, 1530)
})
