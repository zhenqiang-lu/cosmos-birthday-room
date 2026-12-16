import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clear, connected, distance, names, obstacles, route, shore } from '../github-pages/js/world.js'
import Game, { seaWarning } from '../github-pages/js/game.js'

function start() {
  const g = new Game({play(){}}, () => {})
  g.update(0,780,360)
  return g
}
function advance(g,seconds) {
  for (let i = 0; i < seconds*30; i++) g.update(1/30,780,360)
}

test('60 件物资均在岛上且可绕行到达', () => {
  const g = start()
  assert.equal(g.items.length,60)
  for (const item of g.items) {
    const path = route(g.player,item)
    assert.ok(path.length && clear(item))
    let last = g.player
    for (const q of path) {
      assert.ok(connected(last,q))
      last = q
    }
    assert.equal(last,item)
  }
})

test('六种物资可拾取、选中、丢弃并再次拾取，物品数量不变', () => {
  names.forEach((name,type) => {
    const g = start()
    g.items[0].type = type
    const it = g.focus
    g.take(it)
    g.take(it)
    assert.equal(g.bag.length,1)
    g.inventory()
    assert.equal(g.selected,type)
    g.drop()
    assert.equal(g.bag.length,0)
    advance(g,0.4)
    assert.equal(g.focus.id,it.id)
    g.take(g.focus)
    assert.equal(g.bag.length,1)
    assert.equal(g.items.length,59)
  })
})

test('摇杆朝海行走时禁止出海并显示指定提示', () => {
  const g = start()
  g.player.yaw = -Math.PI/2
  g.stick.y = -1
  advance(g,5)
  assert.equal(g.toast,seaWarning)
  assert.ok(shore(g.player.x,g.player.z) >= 0.45)
})

test('树干和石块阻挡移动，遮挡拾取视线', () => {
  for (const type of ['palm','rock']) {
    const g = start()
    const o = obstacles.find(o => o.type === type && o.h > 1.5 && o.r < 1.6 &&
      clear({x:o.x,z:o.z+o.r+0.7}) && clear({x:o.x,z:o.z-o.r-0.4}))
    assert.ok(o)
    Object.assign(g.player,{x:o.x,z:o.z+o.r+0.7,yaw:0,pitch:-0.4})
    g.items = [{type:0,x:o.x,z:o.z-o.r-0.4,id:1}]
    g.stick.y = -1
    advance(g,1.5)
    assert.ok(distance(g.player,o) >= o.r+0.29)
    assert.ok(g.player.z > o.z)
    assert.equal(g.focus,undefined)
  }
})

test('屏幕点地反投影、自动行走与摇杆接管', () => {
  const g = start(), target = {x:0,z:-3}
  const {x,y} = g.camera.project(target,0)
  g.tap(x,y,780,360)
  assert.ok(g.path.length)
  advance(g,4)
  assert.ok(distance(g.player,target)<0.12)
  g.path = route(g.player,{x:0,z:6})
  g.stick.x = 1
  advance(g,0.1)
  assert.equal(g.path.length,0)
})

test('远处和身后的物品不可拾取，背包打开时停止移动', () => {
  const g = start()
  g.take(g.items[1])
  g.turn(540,0,360)
  advance(g,0.2)
  assert.equal(g.focus,undefined)
  assert.equal(g.bag.length,0)
  g.stick.y = -1
  g.inventory()
  advance(g,1)
  assert.equal(g.player.z,6)
})
