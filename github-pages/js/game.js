// All times are minutes from waking day's midnight. Late journeys can run past 24:00.
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
export const clock = (t) => [Math.floor(t / 60) % 24, t % 60].map((n) => String(n).padStart(2, '0')).join(':')
export const weekday = (s) => ((s.month - 1) * 30 + s.day - 1) % 7
export const weekend = (s) => weekday(s) >= 5
export const rent = (s) => (s.flat ? 1700 : 1200)
export const hours = (n) => +(n / 60).toFixed(1)
export const savings = (s) => s.cash - s.opening
export const homeEvents = [
  '阿杰把衣服泡在洗手池里，占着卫生间。问他多久，他头也不抬：“再五分钟。”',
  '外卖盒翻了。桌上的麻辣烫，比我先铺开了新的一天。',
  '室友昨晚连麦到三点。隔着一堵墙，我也上了王者。',
  '洗衣液只剩半滴。室友说借过一点，可能是按桶算的。',
  '冰箱里，我的饭盒被挤到角落。里面的鸡腿也搬走了。',
  '隔壁今天居然没动静。走廊里，连拖鞋都摆得整整齐齐。',
  '天花板滴答滴答。房东上次说的“马上”，已经过了十天。',
  '又跳闸了。房东的头像亮着，消息依然是未读。',
]
// Description, delay, fatigue and incidental cost.
export const commute = [
  ['车门一开，我还没迈步，就被后面的人送上了车。', 0, 5],
  ['前方列车临时停车。老板的头像，开始在脑子里闪烁。', 15, 7],
  ['背包挤破了豆浆。衬衫收获了早餐，我收获了洗衣费。', 4, 6, 8],
  ['耳机掉了。还好，旁边的大叔用皮鞋帮我围了个安全区。', 3, 4],
  ['有人往里挪了半步。我终于有地方放下另一只脚。', 0, -4],
  ['扶手满员。一个急刹，我跟全车人鞠了个躬。', 5, 6],
  ['包子被挤成了馅饼。好消息是，口味没变。', 0, 4],
  ['鞋面多了个脚印。今天也是有人踩着我前进的一天。', 2, 5],
]
export const officeEvents = [
  ['同事说“顺手帮个忙”，转来一个叫「很简单」的文件夹。', 1, 3],
  ['开了一场两小时的会，结论是明天再开一次。', 0, 5],
  ['表格卡住了。转了十分钟的小圈，比我今天走的路还多。', 0, 4],
  ['老板说感觉不对。刚交的版本，又回到了待办里。', 1, 4],
  ['隔壁工位给我留了块饼干。今天的工位有点甜。', 0, -4],
  ['群里说今天只做一件事。我点开附件，里面有六个子文件。', 0, 2],
]
const bosses = [
  '辛苦一下，今晚把这个做完，大家都理解一下',
  '这个不急，今晚帮忙收尾一下，辛苦辛苦。',
  '年轻人多历练，加班是学习机会。',
  '大家都在扛，你也要跟上节奏。',
]
export const buys = {
  rice: ['热饭团', 6, 4],
  soy: ['热豆浆', 3, 2],
  bun: ['肉包', 4, 3],
  coffee: ['冰咖啡', 9, 6],
  waterBottle: ['矿泉水', 2, 1],
  food: ['外卖', 26, 7],
  paper: ['纸巾', 6, 1],
  soap: ['洗衣液', 19, 2],
  treat: ['小夜灯', 36, 6],
  medicine: ['感冒药', 32, 6],
  shirt: ['新衬衫', 69, 5],
}
const variety = (s, n) => {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0
  return Math.floor((s.seed / 4294967296) * n)
}
function spend(s, label, amount) {
  if (amount === 0) return
  s.cash -= amount
  s.ledger.push({ day: s.day, label, amount: -amount })
}
function payday(s) {
  s.opening = s.cash
  s.ledger = []
  s.overtime = 0
  spend(s, '到手工资', -3000)
  spend(s, s.flat ? '公寓房租' : '合租房租', rent(s))
  spend(s, '水电分摊', 150)
  spend(s, '通勤月卡', 120)
}
function morning(s) {
  const first = s.month === 1 && s.day === 1
  const event = first ? 0 : (s.event + 1 + variety(s, 7)) % 8
  Object.assign(s, {
    event,
    area: '',
    phase: 'wake',
    used: [],
    clock: 450,
    extra: 0,
    late: false,
    tasks: 0,
    done: 0,
    metro: first ? 0 : variety(s, commute.length),
    office: first ? 5 : variety(s, officeEvents.length),
    boss: first ? 0 : variety(s, bosses.length),
    free: !first && variety(s, 6) === 0,
    special: variety(s, 10),
    delay: 0,
    note: '',
    issue: '',
    discount: false,
  })
  if (s.cold && !s.flat) s.event = variety(s, 5)
  if (s.day === 1) payday(s)
  if (!first && s.day === 1) s.phase = 'salary'
}
export function newGame(seed = Math.floor(Math.random() * 4294967296)) {
  const s = {
    version: 1,
    seed,
    month: 1,
    day: 1,
    name: '小陈',
    cash: 0,
    fatigue: 25,
    streak: 0,
    cold: 0,
    flat: false,
    burden: 0,
    records: [],
    totalOT: 0,
    promoted: false,
    awards: [],
    muted: false,
    slow: false,
  }
  morning(s)
  return s
}
function change(s, minutes, fatigue) {
  s.clock += minutes
  if (s.phase === 'desk' || s.phase === 'lunch') s.clock = Math.min(1080, s.clock)
  s.fatigue = clamp(s.fatigue + fatigue, 0, 100)
}
function prepare(s, m, f, msg) {
  change(s, m, f)
  s.note = msg
  s.phase = 'wash'
}
function arrive(s) {
  s.late = s.clock > 540
  const [event, more, fatigue] = officeEvents[s.office]
  s.note = s.late
    ? '迟到' + (s.clock - 540) + '分钟。老板说，“明天把路上的时间也管理一下。”'
    : s.clock >= 535
      ? '压线打卡，考勤机比我先松了口气。'
      : '今天来早了，办公室的灯还没全开。'
  s.issue = event
  s.tasks = 2 + more + s.burden
  if (s.burden) s.issue = '老板把昨天的活也派给我了。' + event
  s.burden = 0
  s.clock = Math.max(540, s.clock)
  s.delay = s.late ? s.clock - 540 : 0
  change(s, 0, (s.late ? 6 : 0) + fatigue)
  s.phase = 'desk'
  if (s.office === 1) s.delay += 60
  if (s.office === 2) s.delay += 10
}
function overtime(s) {
  s.extra = Math.max(0, s.clock - 1080)
  s.overtime += s.extra
  s.totalOT += s.extra
  s.streak = s.extra ? s.streak + 1 : 0
  if (s.extra) change(s, 0, Math.ceil(s.extra / 18))
  s.phase = s.extra ? 'return' : 'dusk'
}
function dinner(s) {
  s.area = ''
  s.phase = 'dinner'
  s.discount = s.special <= 1
}
function sleep(s) {
  const recovery = clamp(40 - Math.max(0, Math.floor((s.clock - 1260) / 10)) - s.streak * 2, 12, 40)
  change(s, 0, -recovery)
  s.cold = Math.max(0, s.cold - 1)
  if (s.day < 30) {
    s.day++
    morning(s)
    return
  }
  s.phase = 'summary'
  s.records.push({ month: s.month, net: savings(s), ot: s.overtime, balance: s.cash })
  if (!s.flat && s.records.slice(-2).length === 2 && s.records.slice(-2).every((r) => r.net <= 100))
    award(s, '合租常驻客')
}
function award(s, title) {
  if (!s.awards.includes(title)) s.awards.push(title)
}
export const bossLine = (s) => bosses[s.boss]
export const task = (s) => {
  const num = ((s.day * 17 + s.month * 23 + s.done * 11 + s.special) % 90) + 10
  const types = [
    [
      '核对报表',
      '原始订单  ' + num + '  笔，报表登记  ' + (num + (num % 2) * 3) + '  笔。',
      '一致，提交',
      '有误，退回',
      num % 2,
    ],
    [
      '归档资料',
      num % 2 ? '《客户回款凭证.pdf》应该放进哪个文件夹？' : '《新人入职登记表.xlsx》应该放进哪个文件夹？',
      '人事档案',
      '财务凭证',
      num % 2,
    ],
    [
      '修改需求',
      '老板要“第 ' + num + ' 版”。选对文件再发，群里有 48 个人。',
      '方案_v' + (num + (num % 2)),
      '方案_v' + (num + (num % 2) - 1),
      num % 2,
    ],
  ]
  return types[(s.day + s.done - 1) % 3]
}
function finishTask(s) {
  const extra = s.phase === 'overtime'
  s.done++
  s.tasks--
  change(s, extra ? 90 : s.done <= 2 ? 180 : 25, extra ? 4 : 6)
  if (!extra && s.done > 2) s.delay += 30
  if (extra) {
    if (!s.tasks) {
      s.note = '最后一个同事走了。夜宵没有，饮水机还剩半杯凉白开。'
      overtime(s)
    }
  } else if (!s.tasks) {
    s.clock = 1080
    if (s.free) {
      s.note = '老板头像灰了。隔壁工位背起包，我也准点走出大楼。'
      overtime(s)
    } else s.phase = 'boss'
  } else {
    s.note = s.done === 1 ? s.issue : '刚划掉一行待办，又收到一句“在吗”。'
    if (s.done === 1) s.phase = 'lunch'
  }
}
export const workAreas = ['pantry', 'restroom', 'lobby']
export const atWork = (s) => ['desk', 'lunch', 'overtime'].includes(s.phase)
export const strollStops = ['view', 'garden', 'reception']
export const nextStop = (s) => strollStops.find((key) => !s.used.includes(key))

export function act(s, a) {
  const relax = (minutes, fatigue, msg) => {
    if (s.used.includes(a)) return '今天已经试过了。'
    s.used.push(a)
    if (s.phase === 'desk' || s.phase === 'lunch') s.delay += minutes
    change(s, minutes, fatigue)
    return msg
  }
  const buy = (name, cost, relief) => {
    if (s.cash < cost) return '余额不够，还是再等等。'
    spend(s, name, cost)
    change(s, 0, -relief)
    return name + '  −¥' + cost + '，疲惫 −' + relief
  }
  if (Object.hasOwnProperty.call(buys, a)) {
    if (s.used.includes(a)) return '今天已经买过了。'
    if (s.cash >= buys[a][1]) s.used.push(a)
    return buy(...buys[a])
  }
  if (a.startsWith('go:')) {
    const next = a.slice(3)
    if (atWork(s)) {
      if ((!s.area && workAreas.includes(next)) || (workAreas.includes(s.area) && next === '')) {
        s.area = next
        return ''
      }
      return '先回工位，再去其他地方。'
    }
    const allowed = {
      '': ['lounge'],
      lounge: ['', 'bathroom', 'street'],
      bathroom: ['lounge'],
      street: ['lounge', 'shop', 'station'],
      shop: ['street'],
      station: ['street', 'platform'],
      platform: ['station'],
    }
    if (
      !['roommate', 'wash', 'leave', 'rest', 'home', 'dinner'].includes(s.phase) ||
      !allowed[s.area || '']?.includes(next)
    )
      return '从旁边的门过去吧。'
    if (next === 'street' && ['roommate', 'wash'].includes(s.phase)) return '先去卫生间洗漱，再出门吧。'
    if (next === 'bathroom' && s.phase === 'roommate') return '先处理一下合租的麻烦。'
    if (next === 'station' && s.phase !== 'leave') return '今天不用赶早高峰。'
    s.area = next
    if (next === 'platform') return '滴！通勤月卡有效，本次扣款 0 元。'
    if (next === 'shop' && !s.used.includes('shopVisit')) {
      s.used.push('shopVisit')
      change(s, 3, 0)
      return '进店逛逛  ·  +3 分钟'
    }
    return ''
  }
  if (a === 'water' && atWork(s) && (!s.area || s.area === 'pantry'))
    return relax(8, -5, '捧着热水站了一会儿。  +8 分钟 · 疲惫 −5')
  if (workAreas.includes(s.area)) {
    if (!atWork(s)) return ''
    if (s.area === 'pantry' && (a === 'brew' || a === 'latte')) {
      if (s.used.includes('brew') || s.used.includes('latte')) return '今天已经喝过一杯了。'
      if (a === 'latte') {
        if (s.cash < 4) return '余额不够，黑咖啡免费。'
        spend(s, '咖啡加奶', 4)
        return relax(6, -8, '奶泡刚好盖住了咖啡的苦。  疲惫 −8')
      }
      return relax(5, -5, '第一口很苦，第二口醒了。  疲惫 −5')
    }
    if (s.area === 'restroom') {
      if (a === 'hide' || a === 'clips') {
        if (s.used.includes('hide') || s.used.includes('clips')) return '再待下去，隔壁要敲门了。'
        return a === 'hide'
          ? relax(6, -4, '排风扇的声音，盖过了群消息。  疲惫 −4')
          : relax(12, -7, '小猫跳空了三次。我笑了三次。  疲惫 −7')
      }
      if (a === 'splash') return relax(3, -2, '用凉水洗了把脸。镜子里的人又上线了。  疲惫 −2')
    }
    if (s.area === 'lobby') {
      if (a === 'sofa') return relax(5, -3, '沙发比工位舒服。难怪只给访客坐。  疲惫 −3')
      if (a === nextStop(s)) {
        if (a === 'view')
          return relax(
            3,
            -1,
            s.phase === 'overtime' ? '街灯亮了。再去花池边走走。' : '看了一会儿路过的公交车。去花池那边吧。',
          )
        if (a === 'garden') return relax(4, -2, '绿萝又长出了新叶。绕回前台就走完一圈了。')
        if (a === 'reception') return relax(3, -3, '走完一圈。十分钟里，只有步数在涨。')
      }
    }
    return ''
  }
  switch (a) {
    case 'wake':
      if (s.day === 1 && s.month === 1) {
        s.phase = 'salary'
        break
      }
      return act(s, 'ready')
    case 'ready':
      s.area = 'lounge'
      if (s.flat || (s.event === 5 && !s.cold))
        prepare(
          s,
          10,
          -5,
          s.flat ? '没有人排队。洗漱台上，只有我的牙刷。' : '卫生间空着。安静，居然也是一种礼物。',
        )
      else s.phase = 'roommate'
      break
    case 'rush':
      if (s.area !== 'lounge' || !['roommate', 'wash'].includes(s.phase)) return ''
      change(s, 3, 8)
      s.phase = weekend(s) ? 'rest' : 'leave'
      s.area = 'street'
      s.note = '今天连牙刷都比我休息得好。'
      break
    case 'rinse':
      if (s.phase !== 'wash' || s.area !== 'bathroom') return '今天已经洗漱过了。'
      s.phase = weekend(s) ? 'rest' : 'leave'
      change(s, 8, 0)
      s.note = '洗完脸，终于有点清醒了。'
      break
    case 'wc':
      return relax(4, -2, '终于轮到我了。  +4 分钟 · 疲惫 −2')
    case 'shower':
      return relax(12, -7, '热水只坚持了半首歌。  +12 分钟 · 疲惫 −7')
    case 'wipe':
      return relax(5, 2, '桌子干净了。阿杰以为保洁来过了。  +5 分钟')
    case 'quiet':
      return relax(2, -2, '外放小了两格。至少今天的抗议有回音。')
    case 'argue':
      if (s.used.includes('argue')) return '谁也不理谁。'
      s.cold = 3
      return relax(6, 7, '阿杰把耳机挂回脖子，外放又开大了。冷战两天。')
    case 'queue':
      if (s.area !== 'platform') return ''
      return relax(6, -3, '让过一班车，终于排到了队头。  +6 分钟')
    case 'wait':
      prepare(s, 24, 6, '再等一会。轮到我了，抓紧洗漱。')
      break
    case 'dodge':
      prepare(s, 9, 4, '终于错开了。每个合租人都自带一份调度表。')
      break
    case 'talk':
      prepare(s, 15, 2, '对方回了一句“哦”。大概是听进去了一个字。')
      break
    case 'fight':
      s.cold = 3
      prepare(s, 27, 9, '门摔得很响。接下来两天，公共区域大概更难用了。')
      break
    case 'fix':
      prepare(s, 18, 3, '房东回了个“收到”。我先拿盆和手电筒自己顶上。')
      break
    case 'window':
      return relax(8, -5, '云慢慢飘过去了。  +8 分钟  ·  疲惫 −5')
    case 'bed':
      return relax(10, -4, '床垫咯吱一声。再躺十分钟。  疲惫 −4')
    case 'fan':
      return relax(3, -2, '风扇转了一圈，终于吹到我了。  疲惫 −2')
    case 'music':
      return relax(15, -7, '听完一首，又听了三首。  疲惫 −7')
    case 'metro':
      if (s.area !== 'platform' || s.phase !== 'leave') return '先到站台候车。'
      change(s, 48 + commute[s.metro][1], commute[s.metro][2])
      if (commute[s.metro][3] && s.cash >= 8) spend(s, '洗衣费', 8)
      s.note =
        s.used.includes('queue') && s.metro === 0
          ? '这一班没那么挤，终于能把背包从胸口放下来了。'
          : commute[s.metro][0]
      s.area = ''
      s.phase = 'metro'
      break
    case 'taxi':
      if (s.area !== 'street' || s.phase !== 'leave') return '先到街上拦车。'
      if (s.cash < 48) return '打车费不够，月卡还能用。'
      spend(s, '打车上班', 48)
      change(s, 23, -3)
      s.area = ''
      s.phase = 'taxi'
      break
    case 'scroll': {
      const missed = s.used.includes('scroll') || s.special === 2
      if (missed) {
        if (s.used.includes('miss')) return '不能再坐了，下一站是终点。'
        s.used.push('miss', 'scroll')
        change(s, 14, 6)
        s.note = '刷过站了！换乘回去，多花了 14 分钟。'
        return s.note
      }
      return relax(3, -3, '看了两只小猫打架。  疲惫 −3')
    }
    case 'arrive':
      if (!['metro', 'taxi'].includes(s.phase)) return ''
      change(s, 6, 1)
      arrive(s)
      break
    case 'phone':
      return relax(12, -5, '刷了会儿手机。待办一条也没少。  +12 分钟')
    case 'wrong':
      if (s.phase === 'desk') s.delay += 15
      change(s, 15, 3)
      return '被打回了。再检查一次。  +15 分钟'
    case 'done':
      finishTask(s)
      break
    case 'meal':
    case 'nice':
    case 'cheap': {
      const lunch = s.phase === 'lunch',
        deal = !lunch && s.discount
      const cost = a === 'cheap' ? 0 : a === 'nice' ? 38 : deal ? 9 : 18
      if (cost > s.cash) return '余额不足，柜子里还剩一包面。'
      spend(
        s,
        a === 'cheap' ? '泡面' : a === 'nice' ? '加肉套餐' : deal ? '打折饭团' : lunch ? '工作午餐' : '晚饭',
        cost,
      )
      change(s, 30, a === 'cheap' ? 6 : a === 'nice' ? -10 : -3)
      s.phase = lunch ? 'desk' : 'home'
      if (!lunch)
        s.note =
          s.streak >= 3
            ? '连着加班第 ' + s.streak + ' 天。回到家，只想把自己调成静音。'
            : s.flat
              ? '钥匙一转，整间屋子的安静都是我的。'
              : s.cold
                ? '我的拖鞋又被踢到门口了。冷战还在继续。'
                : '把包放下。今天剩下的这点时间，归我了。'
      break
    }
    case 'stay':
      s.tasks = 2 + (s.promoted ? 1 : 0) + variety(s, 2)
      s.phase = 'overtime'
      change(s, 30 + s.delay, 4)
      s.note = '同事们陆续走了。群里又发来一版“最终版”。'
      break
    case 'decline':
    case 'stand':
      s.burden = a === 'stand' ? 2 : 1
      change(s, 0, s.burden * 4)
      s.note =
        a === 'stand'
          ? '被叫进会议室谈绩效。下个工作日，多了两份“锻炼”。'
          : '老板说我缺乏团队精神。下个工作日的麻烦活有着落了。'
      overtime(s)
      break
    case 'sunset':
      return relax(12, -7, '今天的晚霞，不用付费。  疲惫 −7')
    case 'ride':
      if (s.clock >= 1380 && s.cash >= 56) {
        spend(s, '深夜打车', 56)
        change(s, 30, 2)
        s.note = '末班车走了。花了 56 元，买了一张回家的后座。'
      } else if (s.clock >= 1380) {
        change(s, 98, 12)
        s.note = '打车钱不够。等了一班很慢的夜班公交。'
      } else {
        change(s, 50, 4)
        s.note = '挤完最后一段地铁，终于到楼下了。'
      }
      dinner(s)
      break
    case 'rest':
    case 'out':
      if (a === 'out' && s.cash < 45) return '今天还是宅家吧。'
      if (a === 'out') spend(s, '周末逛街', 45)
      if (s.cash >= 15) spend(s, '周末午饭', 15)
      s.clock = 1080
      s.streak = 0
      change(s, 0, a === 'out' ? -22 : -12)
      s.note = a === 'out' ? '逛了旧书店，给自己买了一束花。' : '洗晒完床单，睡了一整个下午。'
      dinner(s)
      break
    case 'sleep':
      sleep(s)
      break
    case 'next':
      s.month++
      s.day = 1
      morning(s)
      break
    case 'move':
      if (s.phase !== 'summary' || s.flat || s.cash < 2400) return '月底攒够 2400 元就能搬家。'
      s.flat = true
      s.cold = 0
      award(s, '一个人的灯')
      break
    case 'quit':
      if (s.cash < 4500) return '还需要一点底气。'
      award(s, '下一站，自由')
      s.phase = 'end'
      break
    case 'promote':
      if (s.totalOT < 3600 || s.promoted) return '累计加班 60 小时后开放。'
      s.promoted = true
      award(s, '资深打工人')
      break
  }
  return ''
}

// Fast-forward uses exactly the same ledger, overtime and sleep rules as manual play.
export function advance(s, stay) {
  if (s.phase !== 'wake' || s.day === 1) return
  for (let i = 0; i < 7 && s.phase === 'wake'; i++) {
    act(s, 'wake')
    if (s.phase === 'roommate') act(s, 'dodge')
    act(s, 'go:bathroom')
    act(s, 'rinse')
    if (s.phase === 'rest') act(s, 'rest')
    else {
      for (const action of ['go:lounge', 'go:street', 'go:station', 'go:platform', 'metro']) act(s, action)
      act(s, 'arrive')
      while (s.phase === 'desk' || s.phase === 'lunch')
        act(s, s.phase === 'desk' ? 'done' : s.cash >= 18 ? 'meal' : 'cheap')
      if (s.phase === 'boss') act(s, stay ? 'stay' : 'decline')
      while (s.phase === 'overtime') act(s, 'done')
      act(s, 'ride')
    }
    act(s, s.cash >= (s.discount ? 9 : 18) ? 'meal' : 'cheap')
    act(s, 'sleep')
  }
}
