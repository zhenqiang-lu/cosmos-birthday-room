import test from 'node:test'
import assert from 'node:assert/strict'
import { act, newGame } from '../github-pages/js/game.js'
import { buildPlace } from '../github-pages/js/places.js'
import { scene, story, menu } from '../github-pages/js/story.js'
import { spawn, approach } from '../github-pages/js/explore.js'

function play(s, ...actions) {
  for (const id of actions) act(s, id)
  return s
}
const start = () => play(newGame(13), 'wake', 'ready')
const street = () => play(start(), 'talk', 'go:bathroom', 'rinse', 'go:lounge', 'go:street')

test('公用卫生间先敲门再洗漱，清理外卖盒和洗澡每天生效一次', () => {
  const s = start()
  assert.equal(scene(s), 'lounge')
  assert.ok(menu(s, 'nearby').options.some(([name]) => name === '敲卫生间门'))
  play(s, 'go:bathroom', 'go:street', 'metro', 'taxi', 'arrive')
  assert.equal(s.phase, 'roommate')
  assert.equal(scene(s), 'lounge')
  play(s, 'fight', 'wipe', 'wipe')
  assert.equal(s.cold, 3)
  assert.ok(!story(s).spots.some(([key]) => key === 'table'))
  play(s, 'go:bathroom', 'shower', 'shower', 'wc', 'rinse', 'rinse')
  assert.equal(s.clock, 450 + 35 + 5 + 12 + 4)
  assert.equal(s.phase, 'leave')
  assert.equal(scene(s), 'bathroom')
  play(s, 'go:lounge', 'go:', 'go:lounge', 'go:street')
  assert.equal(scene(s), 'street')
})
test('赶时间可以不洗漱，选择打车只扣一次钱', () => {
  const s = start(),
    fatigue = s.fatigue
  play(s, 'rush', 'rush')
  assert.equal(s.fatigue, fatigue + 8)
  assert.equal(scene(s), 'street')
  play(s, 'taxi', 'taxi', 'arrive')
  assert.equal(s.cash, 1530 - 48)
  assert.equal(scene(s), 'office')
})
test('买早餐后读档、反复进店及刷卡，不会重复扣款或增加逛店时间', () => {
  const s = street()
  play(s, 'go:shop', 'rice')
  const saved = JSON.parse(JSON.stringify(s))
  assert.equal(scene(saved), 'shop')
  play(
    saved,
    'go:street',
    'go:shop',
    'rice',
    'go:street',
    'go:station',
    'go:platform',
    'go:station',
    'go:platform',
  )
  assert.equal(saved.cash, 1524)
  assert.equal(saved.ledger.length, 5)
  assert.equal(saved.clock, 450 + 23 + 3)
  assert.equal(scene(saved), 'platform')
  const broke = { ...saved, cash: 1, area: 'shop' }
  assert.match(act(broke, 'soy'), /不够/)
  assert.equal(broke.cash, 1)
  assert.ok(!broke.used.includes('soy'))
  const early = play(structuredClone(saved), 'metro')
  play(saved, 'queue', 'queue', 'metro')
  assert.equal(saved.clock, early.clock + 6)
  assert.equal(saved.fatigue, early.fatigue - 3)
  assert.ok(buildPlace('metro', saved).vertices.length < buildPlace('metro', early).vertices.length)
  play(saved, 'arrive')
  assert.equal(saved.phase, 'desk')
  assert.equal(saved.cash, 1524)
})
test('搬进公寓后没有室友，周末和下班后仍可逛小卖铺', () => {
  const s = newGame(42)
  s.flat = true
  s.day = 6
  play(s, 'wake')
  assert.equal(s.phase, 'wash')
  assert.equal(buildPlace('lounge', s).points.jie, undefined)
  assert.ok(!story(s).spots.some(([key]) => key === 'jie'))
  play(s, 'go:bathroom', 'rinse', 'go:lounge', 'go:street', 'go:station')
  assert.equal(s.phase, 'rest')
  assert.equal(scene(s), 'street')
  play(s, 'go:shop', 'go:street', 'go:lounge', 'go:', 'rest', 'meal', 'go:lounge', 'go:street', 'go:shop')
  assert.equal(scene(s), 'shop')
  assert.equal(s.phase, 'home')
})
test('旧版出发存档可继续，附近的每个入口都能走到，门和闸机有动画', () => {
  const s = street()
  delete s.area
  assert.equal(scene(s), 'room')
  for (const next of [
    'lounge',
    'bathroom',
    'lounge',
    'street',
    'shop',
    'street',
    'station',
    'platform',
    'station',
  ]) {
    const info = story(s),
      world = buildPlace(scene(s), s)
    for (const [key, , action] of info.spots) {
      assert.ok(world.points[key], key)
      assert.ok(approach(world, spawn(world), world.points[key]), key)
      if (action.startsWith('go:') || action === 'metro') assert.ok(world.doors[key], key)
    }
    play(s, 'go:' + next)
    assert.equal(scene(s), next)
  }
})
