import {
  weekday,
  weekend,
  task,
  homeEvents,
  commute,
  bossLine,
  hours,
  savings,
  rent,
  buys,
  atWork,
  nextStop,
} from './game.js'

export function scene(s) {
  if (s.area) return s.area
  if (['desk', 'lunch', 'boss'].includes(s.phase)) return 'office'
  if (['overtime', 'return'].includes(s.phase)) return 'late'
  if (['dusk', 'end'].includes(s.phase)) return 'sunset'
  if (['metro', 'taxi'].includes(s.phase)) return s.phase
  if (s.flat) return 'flat'
  return s.clock >= 1080 ? 'night' : 'room'
}
export const date = (s) => '第 ' + ((s.month - 1) * 30 + s.day) + ' 天 · 周' + '一二三四五六日'[weekday(s)]
const exits = [
  ['pantry', '茶水间', 'go:pantry', 'cup'],
  ['restroom', '卫生间', 'go:restroom', 'door'],
  ['lobby', '大堂', 'go:lobby', 'pin'],
]
export function story(s) {
  const room = s.flat ? '单人公寓' : '合租出租屋'
  const wake = s.flat
    ? '只有闹钟在响。这一刻，房租花得值。'
    : s.fatigue >= 65
      ? '人醒了，灵魂还在昨晚的工位上。'
      : s.streak >= 2
        ? '眼睛刚闭上，闹钟怎么又响了？'
        : weekend(s)
          ? '今天不用打卡。身体记得七点半，忘了今天是周末。'
          : s.day === 1
            ? '闹钟响了三遍，隔壁还在外放短视频。'
            : s.event === 5
              ? '好安静，难道是我睡过头了？'
              : '闹钟叫醒了我，房租让我保持清醒。'
  if (s.area) return neighborhoodStory(s)
  const after = s.phase === 'overtime'
  const entries = {
    wake: [room, wake, weekend(s) ? '起床' : '起床洗漱', s.day === 1 && s.month === 1 ? 'wake' : 'spot:hall'],
    salary: [room, '工资到账了。房东、水电和地铁也都在等我。', '查看工资', '@salary'],
    roommate: [room, '去客厅看看。', '去客厅', 'spot:hall'],
    wash: [room, s.note, '去客厅', 'spot:hall'],
    leave: [room, s.note, '去客厅', 'spot:hall'],
    rest: [room, s.note, '过个周末', '@weekend'],
    metro: ['早高峰地铁', s.note || commute[s.metro][0], '下车打卡', 'arrive'],
    taxi: ['上班路上', '有座位，有空调。四十八块，买到了半小时的从容。', '下车打卡', 'arrive'],
    desk: ['公司工位', s.note, '处理待办 ' + s.tasks, '@work'],
    lunch: ['午休时间', s.note, '吃午饭', '@lunch'],
    boss: ['下班时间', '电脑刚要关机，老板的消息就到了。比考勤机还准。', '查看消息', '@boss'],
    overtime: [
      '独自加班',
      s.tasks > 1 ? s.note : '办公室只剩我和电脑了。它还有散热风扇。',
      '继续加班 ' + s.tasks,
      '@work',
    ],
    dusk: ['准点下班', s.note, '坐地铁回家', 'ride'],
    return: [
      '深夜下班',
      '加班 ' + hours(s.extra) + ' 小时，收入 0 元。' + s.note,
      s.clock >= 1380 ? (s.cash >= 56 ? '打车 ¥56' : '夜班公交') : '地铁回家',
      'ride',
    ],
    dinner: [room, s.note + (s.discount ? ' 便利店的饭团刚好打折！' : ''), '吃晚饭', '@dinner'],
    home: [
      room,
      s.note +
        (s.special === 3 && !s.used.includes('medicine')
          ? ' 有点感冒，看看小卖部吧。'
          : s.special === 4 && !s.used.includes('shirt')
            ? ' 衬衫袖口磨破了。'
            : ''),
      '关灯睡觉',
      'sleep',
    ],
    summary: [
      '月底结算',
      '这个月加班 ' + hours(s.overtime) + ' 小时，到手还是 3000 元。',
      '查看月结',
      '@summary',
    ],
    end: ['下一站，自由', '我叫' + s.name + '。今天，地铁开走了，我没有追。', '新的篇章', '@reset'],
  }
  const [place, line, label, action] = entries[s.phase]
  let spots = []
  if (['room', 'night', 'flat'].includes(scene(s)) && !['summary', 'salary'].includes(s.phase)) {
    const evening = s.clock >= 1080
    spots = [
      ['window', evening ? '睡前听歌' : '窗边发呆', evening ? 'music' : 'window', evening ? 'music' : 'leaf'],
      ['note', '书桌便签', '@note', 'note'],
      ['hall', s.phase === 'wake' ? '开门去客厅' : '客厅', s.phase === 'wake' ? 'wake' : 'go:lounge', 'door'],
      ['ledger', '记账本', '@ledger', 'book', true],
      ['bed', '躺一会', 'bed', 'moon', true],
      ['fan', '吹风扇', 'fan', 'leaf', true],
      ['travel', '旅行照片', '@travel', 'pin', true],
    ]
  } else if (s.phase === 'metro')
    spots = [
      ['scroll', '刷会手机', 'scroll', 'phone'],
      ['stop', '看看站点', '@stop', 'pin'],
    ]
  else if (s.phase === 'desk' || after)
    spots = [
      ['window', '窗边发呆', 'window', 'leaf'],
      ['pc', '电脑', '@pc', 'screen'],
      ['water', '接杯热水', 'water', 'cup'],
      ['file', '整理文件', '@work', 'note'],
      ['memo', '备忘录', '@memo', 'note', true],
    ]
  else if (s.phase === 'dusk') spots = [['sunset', '看看晚霞', 'sunset', 'sun']]
  if (atWork(s)) spots.push(...exits)
  return {
    exits: atWork(s) ? exits : [],
    place,
    line,
    label,
    action,
    spots: spots.filter(([, , id]) => !s.used.includes(id) || id === 'scroll'),
  }
}
const choice = (title, body, options, rows = []) => ({ title, body, options, rows })
const back = ['关闭', 'close']
const purchase = (id) => [buys[id][0] + '   ¥' + buys[id][1], id, '疲惫 −' + buys[id][2]]
export function menu(s, key, page = 0) {
  const late = s.phase === 'overtime'
  const total = savings(s)
  const needed = Math.max(0, 2400 - s.cash)
  const work = task(s)
  const meal = key === 'dinner' && s.discount
  const nickname = s.name.length > 8 ? s.name.slice(0, 8) : s.name
  const extras = s.special === 3 ? ['medicine'] : s.special === 4 ? ['shirt'] : []
  switch (key) {
    case 'machine':
      return choice('茶水间 · 自助咖啡机', '公司提供咖啡豆，牛奶得自费。每天可以冲一杯。', [
        ['冲黑咖啡', 'brew', '免费 · 5 分钟 · 疲惫 −5'],
        ['加奶做拿铁', 'latte', '¥4 · 6 分钟 · 疲惫 −8'],
        ['先不喝了', 'close'],
      ])
    case 'cubicle':
      return choice('隔间里 · 暂时离线', '反锁，静音。门外有人接电话，说自己还在工位上。', [
        ['闭眼歇一会', 'hide', '6 分钟 · 疲惫 −4'],
        ['偷偷刷视频', 'clips', '12 分钟 · 疲惫 −7'],
        ['回去吧', 'close'],
      ])
    case 'occupied':
      return choice('有人在里面', '“稍等，我这个会马上就开完了。”', [['换个隔间', 'close']])
    case 'fridgeOffice':
      return choice('公用冰箱', '上面三层是同事的减脂餐。下面一层是同一批人的蛋糕。', [back])
    case 'salary':
      return choice(
        '工资到账：3000 元',
        nickname +
          '，第 ' +
          s.month +
          ' 月工资发放成功。\n' +
          (s.month === 1 ? '本月加班 0 h' : '上月加班 ' + hours(s.records[s.records.length - 1].ot) + ' h') +
          '，无加班费、无调休。',
        [['收下，去客厅', 'ready']],
        [
          ['房租', '−¥' + rent(s)],
          ['水电分摊', '−¥150'],
          ['通勤月卡', '−¥120'],
          ['账户余额', '¥' + s.cash],
        ],
      )
    case 'nearby':
      return choice(
        '附近 · ' + story(s).place,
        '选择一个地点或物件，自动走近互动。',
        story(s).spots.map(([key, label]) => [label, 'spot:' + key]),
      )
    case 'rush':
      return choice('还没洗漱', '赶时间？直接出门会让今天更疲惫。', [
        ['先去洗漱', 'close'],
        ['不洗了，出门', 'rush', '疲惫 +8'],
      ])
    case 'jie':
      return choice(
        '室友 · 阿杰',
        s.cold
          ? '阿杰看了你一眼，把刚收起来的拖鞋踢回了门口。'
          : s.used.includes('quiet')
            ? '“我都调到百分之八十了，你要求也太高了。”'
            : '“耳机？挂脖子上搭衣服的。对了，你的纸我先借用一下啊。”',
        [
          ['提醒他戴耳机', 'quiet', '2 分钟'],
          ['跟他理论', 'argue', '冷战两天'],
          ['算了', 'close'],
        ],
      )
    case 'fridge':
      return choice(
        '打开冰箱',
        s.flat
          ? '冰箱第一层放蔬菜，第二层放水果。没有人偷吃我的鸡腿。'
          : '整整两层都是阿杰的饮料。我的饭盒在角落，贴着“谁吃谁洗碗”。',
        [back],
      )
    case 'table':
      return choice('公共茶几', '三只外卖盒，两根吸管，还有一滩分不清是哪天的汤。', [
        ['顺手收拾', 'wipe', '5 分钟'],
        ['留给阿杰', 'close'],
      ])
    case 'breakfast':
    case 'drinks':
      return choice(
        key === 'breakfast' ? '阿婆的早餐摊' : '饮料货架',
        '余额 ¥' + s.cash + '。阿婆说，赶时间也要吃口热的。',
        (key === 'breakfast' ? ['rice', 'bun', 'soy'] : ['coffee', 'waterBottle', 'soy']).map(purchase),
      )
    case 'cab':
      return choice('路边打车', '直接去公司，路上大约 23 分钟。下车还要走 6 分钟。', [
        ['确认打车', 'taxi', '¥48'],
        ['再想想', 'close'],
      ])
    case 'map':
      return choice(
        '2 号线 · 往科技园',
        '春和路 → 人民广场 → 中心公园 → 科技园。月卡已付，进站不用再买票。',
        [back],
      )
    case 'conflict':
      return choice(
        s.event >= 6 ? '房子又出事了' : '合租日常',
        (s.cold ? '还在冷战。' : '') + homeEvents[s.event],
        s.event >= 6
          ? [
              ['联系房东', 'fix', '18 分钟'],
              ['先凑合一下', 'dodge', '9 分钟'],
            ]
          : [
              ['忍一忍', 'wait', '24 分钟'],
              ['先避开', 'dodge', '9 分钟'],
              ['委婉提醒', 'talk', '15 分钟'],
              ['吵一架', 'fight', '27 分钟 · 冷战两天'],
            ],
      )
    case 'weekend':
      return choice('难得的周末', '今天没有工作群消息。午饭花 15 元，余额不足就煮面。', [
        ['在家晒被子', 'rest', '疲惫 −12'],
        ['出去逛逛', 'out', '另花 ¥45 · 疲惫 −22'],
      ])
    case 'stop':
      return choice('下一站，科技园', '还要走 6 分钟才能打卡。再刷一会儿手机，小心坐过站。', [
        ['下车打卡', 'arrive'],
      ])
    case 'work':
      return choice(
        work[0] + '  ·  剩 ' + s.tasks + ' 项',
        work[1],
        work.slice(2, 4).map((txt, i) => [txt, work[4] === i ? 'done' : 'wrong']),
        [[late ? '加班费' : '工作时段', late ? '¥0' : '09:00 — 18:00']],
      )
    case 'pc':
      return choice('我的电脑', '桌面上有 12 个最终版，回收站里还有 38 个。', [
        [work[0], '@work', '待办 ' + s.tasks + ' 项'],
        ['偷偷刷手机', 'phone', '12 分钟'],
        ['浏览器收藏夹', '@jobs'],
        ['备忘录', '@memo'],
      ])
    case 'memo':
      return choice('备忘录', '“什么时候才能不用加班”\n创建于入职第一天，修改于昨天。', [back])
    case 'jobs':
      return choice('收藏夹 · 招聘网站', '搜索记录：双休、朝九晚五、离家近。最近搜索了 87 次。', [
        ['添加开发者为好友', '@friend', '微信扫码'],
      ])
    case 'lunch':
    case 'dinner':
      return choice(
        key === 'lunch' ? '今天午饭吃什么？' : '给自己留顿晚饭',
        '余额 ¥' + s.cash + '。' + (meal ? '饭团半价，今天还有点小运气。' : '多加一份肉，还是多存一点钱？'),
        [
          [meal ? '打折饭团' : '家常盒饭', 'meal', (meal ? '¥9' : '¥18') + ' · 疲惫 −3'],
          ['加肉套餐', 'nice', '¥38 · 疲惫 −10'],
          ['库存泡面', 'cheap', '¥0 · 疲惫 +6'],
        ],
      )
    case 'boss':
      return choice('老板  ·  18:00', '“' + bossLine(s) + '”\n不计加班费，也没有调休。', [
        ['留下来做完', 'stay', '至少 3.5 小时'],
        ['委婉拒绝', 'decline', '下次多 1 项任务'],
        ['据理力争', 'stand', '被约谈 · 多 2 项任务'],
      ])
    case 'note':
      return choice('书桌便签', '每月 1 号交房租。记得买纸巾。\n还有，别忘了答应自己的那趟旅行。', [
        ['翻开记账本', '@ledger', '¥' + s.cash],
        ['小卖铺送货上门', '@store'],
        ['看看旅行照片', '@travel'],
        ['添加开发者为好友', '@friend', '微信扫码'],
        ['打赏开发者', '@support', '彩蛋 · 微信扫码'],
      ])
    case 'travel':
      return choice(
        '桌上的旅行照片',
        '想去海边。截图存了两年，车票还在购物车里。' +
          (s.cash < 2000 ? '先把下个月的房租留出来吧。' : '等有年假的时候，就出发。'),
        [back],
      )
    case 'store':
      return choice(
        '阿婆小卖铺',
        '余额 ¥' + s.cash + '。每样每天限购一次。',
        [...extras, 'food', 'paper', 'soap', 'treat'].filter((k) => !s.used.includes(k)).map(purchase),
      )
    case 'ledger': {
      const rows = s.ledger
        .slice()
        .reverse()
        .slice(page * 6, page * 6 + 6)
        .map((r) => [r.day + ' 日   ' + r.label, (r.amount > 0 ? '+' : '−') + '¥' + Math.abs(r.amount)])
      return choice(
        '记账本  ·  第 ' + s.month + ' 月',
        '余额 ¥' +
          s.cash +
          '   本月结余 ¥' +
          total +
          '\n加班 ' +
          hours(s.overtime) +
          ' h   加班费 ¥0   无调休',
        [
          ['第 ' + (page + 1) + ' / ' + Math.ceil(s.ledger.length / 6) + ' 页', 'page', '翻页  →'],
          ['我的目标', '@goals', s.flat ? '已搬家' : '还差 ¥' + needed],
        ],
        rows,
      )
    }
    case 'summary':
      return choice(
        '第 ' + s.month + ' 月  ·  月底结算',
        '本月加班 ' +
          hours(s.overtime) +
          ' 小时，额外收入 0 元。' +
          (s.flat
            ? '回家后，终于能安静睡一觉。'
            : needed
              ? '离搬家还差 ' + needed + ' 元。'
              : '攒够了，可以搬家了！'),
        [
          ['进入下个月', 'next'],
          ['我的目标', '@goals', '搬家 / 辞职 / 晋升'],
          ['收支明细', '@ledger'],
        ],
        [
          ['工资', '+¥3000'],
          ['房租 / 水电 / 月卡', '−¥' + rent(s) + ' / 150 / 120'],
          ['其他生活开销', '−¥' + (3000 - rent(s) - 270 - total)],
          ['本月结余 / 余额', '¥' + total + ' / ' + s.cash],
        ],
      )
    case 'goals':
      return choice(
        '我的目标',
        '月底可以做新的决定。余额 ¥' +
          s.cash +
          '，累计加班 ' +
          hours(s.totalOT) +
          ' h。\n已解锁：' +
          (s.awards.join('、') || '暂无'),
        [
          [s.flat ? '已入住公寓' : '搬离合租', '@move', '存够 ¥2400'],
          ['辞职旅行', '@quit', '存够 ¥4500'],
          [s.promoted ? '已晋升' : '职级晋升', '@promote', '加班 60 h'],
          ['月度记录', '@records'],
        ],
      )
    case 'records':
      return choice(
        '月度记录',
        '连续两月结余都不超过 100 元，会解锁「合租常驻客」。最近六个月的结余如下。',
        [back],
        s.records.slice(-6).map((r) => ['第 ' + r.month + ' 月 · 加班 ' + hours(r.ot) + ' h', '¥' + r.net]),
      )
    case 'move':
    case 'quit':
    case 'promote': {
      const [title, body, ok] = {
        move: [
          '一个人的灯',
          '搬进单人公寓，没有室友。下月起房租 1700 元，不另扣搬家费。',
          !s.flat && !needed,
        ],
        quit: ['下一站，自由', '带着存款辞职旅行，结束这一段打工生活。', s.cash >= 4500],
        promote: [
          '资深打工人',
          '职级升一级，每次加班多做一项。到手还是 3000 元，老板管这叫成长。',
          !s.promoted && s.totalOT >= 3600,
        ],
      }[key]
      return choice(title, body, [
        [
          ok && s.phase === 'summary' ? '确认选择' : ok ? '月底再决定' : '返回目标',
          ok && s.phase === 'summary' ? key : '@goals',
        ],
      ])
    }
    case 'settings':
      return choice(
        '月薪三千',
        '第 ' + s.month + ' 月 ' + s.day + ' 日  ·  ' + nickname + '  ·  本机自动存档',
        [
          ['修改名字', 'rename', nickname],
          ['玩法说明', '@help'],
          ['镜头晃动', 'slow', s.slow ? '已关闭' : '已开启'],
          ['快进一周', '@auto'],
          ['重新开始', '@reset'],
        ],
      )
    case 'auto':
      return choice(
        '按日快进',
        '从第 2 天起，清晨可以快进最多七天，月底自动停下。默认挤地铁、吃简餐、周末宅家。',
        s.phase === 'wake' && s.day > 1
          ? [
              ['有加班就留下', 'autoStay'],
              ['尽量准点走', 'autoLeave'],
            ]
          : [back],
      )
    case 'reset':
      return choice('重新开始？', '当前存档和月度记录都会清空。', [
        ['保留存档', 'close'],
        ['确认重新开始', 'reset'],
      ])
    case 'help':
      return choice(
        '在城里过日子',
        '左摇杆移动，右摇杆转头和俯仰，也可以直接滑动画面。点标签自动走近，黄色按钮推进剧情。电脑可用 WASD 移动、方向键转头、E 互动、回车继续。\n点「附近」查看视野外的地点。出卧室去客厅，洗漱后下楼。路口左边是小卖铺，右边是地铁站。月卡刷闸免费，9 点打卡。\n上班、午休和加班都能去茶水间、卫生间和大堂。休息会消耗时间，待办还在。',
        [['知道了', 'close']],
      )
  }
}

function neighborhoodStory(s) {
  const pending = s.phase === 'roommate',
    wash = s.phase === 'wash',
    work = s.phase === 'leave'
  const quiet = s.event === 5 || s.used.includes('quiet')
  const occupied = pending && s.event === 0
  const hall = s.flat ? '我的客厅' : '公共客厅'
  const back = ['back', '回客厅', 'go:lounge', 'door']
  const home = ['bedroom', '回卧室', 'go:', 'door']
  const exit = ['outside', '出门上街', pending || wash ? '@rush' : 'go:street', 'door']
  const bath = ['bath', occupied ? '敲卫生间门' : '卫生间', pending ? '@conflict' : 'go:bathroom', 'door']
  const shop = ['shop', '阿婆小卖铺', 'go:shop', 'bag']
  const station = ['station', '进地铁站', 'go:station', 'pin']
  const info = (place, line, primary, spots, returnTo) => ({
    place,
    line,
    label: primary[1],
    action: 'spot:' + primary[0],
    back: returnTo,
    spots: [...spots, returnTo].filter(Boolean),
  })
  const desk = ['back', '回工位', 'go:', 'door']
  switch (s.area) {
    case 'pantry': {
      const brewed = s.used.includes('brew') || s.used.includes('latte')
      const machine = ['machine', '冲咖啡', '@machine', 'cup']
      const water = ['water', '接杯热水', 'water', 'cup']
      return info(
        '公司茶水间',
        brewed ? '咖啡喝完了，群里的“在吗”又多了一条。' : '免费的是黑咖啡。想把日子过甜一点，得自己加奶。',
        brewed ? desk : machine,
        [
          ...(brewed ? [] : [machine]),
          ...(s.used.includes('water') ? [] : [water]),
          ['cooler', '打开冰箱', '@fridgeOffice', 'door'],
        ],
        desk,
      )
    }
    case 'restroom': {
      const rested = s.used.includes('hide') || s.used.includes('clips')
      const stall = ['stall', '进隔间摸鱼', '@cubicle', 'phone']
      return info(
        '公司卫生间',
        rested ? '手机调回振动。刚刚的几分钟，归我了。' : '绿灯的隔间空着。这里没有会议邀请，只有排风扇。',
        rested ? desk : stall,
        [
          ...(rested ? [] : [stall]),
          ...(s.used.includes('splash') ? [] : [['basin', '洗把脸', 'splash', 'cup']]),
          ['busy', '敲敲门', '@occupied', 'door'],
        ],
        desk,
      )
    }
    case 'lobby': {
      const steps = {
        view: ['去落地窗', '散步一圈要 10 分钟。先去落地窗，再绕过花池走回前台。'],
        garden: ['绕过花池', '换个方向，沿着花池绕到树的另一边。'],
        reception: ['走回前台', '从花池绕回前台，这一圈就走完了。'],
      }
      const key = nextStop(s)
      const target = key ? [key, steps[key][0], key, 'pin'] : desk
      return info(
        '公司大堂',
        key ? steps[key][1] : '走完一圈，疲惫少了 6 点。今天也算运动过了。',
        target,
        [...(key ? [target] : []), ...(s.used.includes('sofa') ? [] : [['sofa', '坐一会', 'sofa', 'leaf']])],
        desk,
      )
    }
    case 'lounge': {
      const jie = ['jie', s.cold ? '阿杰 · 冷战' : '室友阿杰', pending ? '@conflict' : '@jie', 'sound']
      const line = pending
        ? (s.cold ? '冷战中。' : '') + homeEvents[s.event]
        : wash
          ? s.note
          : work
            ? '出门左手是小卖铺，右手是地铁站。'
            : s.flat
              ? '连沙发都是我一个人的。'
              : quiet
                ? '难得清净一会儿。'
                : s.used.includes('wipe')
                  ? '茶几干净了。外放还在继续。'
                  : '阿杰刷着短视频，茶几上的外卖盒又多了一层。'
      return info(
        hall,
        line,
        pending && !s.flat && s.event < 5 ? jie : pending || wash ? bath : work ? exit : home,
        [
          bath,
          exit,
          ['fridge', '看看冰箱', '@fridge', 'door'],
          ...(s.flat
            ? []
            : [jie, ...(s.used.includes('wipe') ? [] : [['table', '外卖盒', '@table', 'cup', true]])]),
        ],
        home,
      )
    }
    case 'bathroom': {
      const sink = ['sink', wash ? '洗脸刷牙' : '洗手池', 'rinse', 'cup']
      const door = back
      return info(
        s.flat ? '卫生间' : '公用卫生间',
        wash
          ? s.flat
            ? '洗漱要 8 分钟。一支牙刷，一个杯子。'
            : '洗漱要 8 分钟。左边是我的牙杯，右边那只……怎么也是我的？'
          : s.note || '热水器正在艰难工作。',
        wash ? sink : door,
        [sink, ['wc', '上厕所', 'wc', 'door'], ['shower', '冲个澡', 'shower', 'cup']],
        door,
      )
    }
    case 'street': {
      const door = ['building', '回家', 'go:lounge', 'door']
      return info(
        '春和路',
        work ? '小卖铺隔壁就是 2 号线，坐到科技园约 48 分钟。' : '今天不赶车，去小卖铺转转，或者回家休息。',
        work ? station : shop,
        [shop, ...(work ? [station, ['cab', '打车 ¥48', '@cab', 'pin']] : [])],
        door,
      )
    }
    case 'shop': {
      const door = ['back', '回街上', 'go:street', 'door']
      return info(
        '阿婆小卖铺',
        '“豆浆还热，吸管自己拿。” 这句话每天都比早安准时。',
        door,
        [
          ['snack', '买早餐', '@breakfast', 'cup'],
          ['pay', '收银台', '@store', 'wallet'],
          ['drinks', '饮料架', '@drinks', 'cup'],
          ['supplies', '日用品', '@store', 'bag'],
        ],
        door,
      )
    }
    case 'station': {
      const gate = ['gate', '刷月卡', 'go:platform', 'wallet']
      return info(
        '春和路站 · 站厅',
        '月卡已经扣过钱了。找亮绿灯的闸机，往科技园方向走。',
        gate,
        [gate, ['map', '线路图', '@map', 'note']],
        ['back', '出站', 'go:street', 'door'],
      )
    }
    case 'platform': {
      const train = ['train', '挤上地铁', 'metro', 'door']
      return info(
        '2 号线 · 站台',
        s.used.includes('queue')
          ? '下一班到了，车门就在面前。'
          : '列车到站。要么现在挤进去，要么再等 6 分钟。',
        train,
        [train, ...(s.used.includes('queue') ? [] : [['queue', '等下一班', 'queue', 'tired']])],
        ['back', '回站厅', 'go:station', 'door'],
      )
    }
  }
}
