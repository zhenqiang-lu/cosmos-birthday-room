import {
  weekday,
  weekend,
  clock,
  task,
  homeEvents,
  commute,
  bossLine,
  hours,
  savings,
  rent,
  buys,
} from './game.js'

export function scene(s) {
  if (['desk', 'lunch', 'boss'].includes(s.phase)) return 'office'
  if (['overtime', 'return'].includes(s.phase)) return 'late'
  if (['dusk', 'end'].includes(s.phase)) return 'sunset'
  if (['metro', 'taxi'].includes(s.phase)) return s.phase
  if (s.flat) return 'flat'
  return s.clock >= 1080 ? 'night' : 'room'
}
export const date = (s) => '第 ' + ((s.month - 1) * 30 + s.day) + ' 天 · 周' + '一二三四五六日'[weekday(s)]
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
  const after = s.phase === 'overtime'
  const entries = {
    wake: [room, wake, weekend(s) ? '起床' : '起床洗漱', 'wake'],
    salary: [room, '工资到账了。房东、水电和地铁也都在等我。', '查看工资', '@salary'],
    roommate: [room, s.cold ? '冷战中。' + homeEvents[s.event] : homeEvents[s.event], '怎么办', '@conflict'],
    leave: [room, s.note, '出门上班', '@transport'],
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
      [
        0.255,
        0.353,
        evening ? '睡前听歌' : '窗边发呆',
        evening ? 'music' : 'window',
        evening ? 'music' : 'leaf',
      ],
      [0.565, 0.363, '书桌便签', '@note', 'note'],
      [
        0.846,
        0.46,
        evening ? '小卖部' : s.phase === 'leave' ? '出门' : s.flat ? '小卖部' : '卫生间',
        evening ? '@store' : s.phase === 'leave' ? '@transport' : s.flat ? '@store' : '@door',
        evening ? 'bag' : 'door',
      ],
      [0.486, 0.527, '', '@ledger'],
      [0.153, 0.69, '', 'bed'],
      [0.663, 0.466, '', 'fan'],
      [0.054, 0.27, '', '@travel'],
    ]
    if (s.flat) spots = spots.slice(0, 3)
  } else if (s.phase === 'metro')
    spots = [
      [0.49, 0.635, '刷会手机', 'scroll', 'phone'],
      [0.75, 0.2, '看看站点', '@stop', 'pin'],
    ]
  else if (s.phase === 'desk' || after)
    spots = [
      [0.21, 0.28, '窗边发呆', 'window', 'leaf'],
      [0.52, 0.58, '电脑', '@pc', 'screen'],
      [0.775, 0.67, '接杯热水', 'water', 'cup'],
      [0.1, 0.635, '整理文件', '@work', 'note'],
      [0.704, 0.607, '', '@memo'],
    ]
  else if (s.phase === 'dusk') spots = [[0.57, 0.5, '看看晚霞', 'sunset', 'sun']]
  return {
    place,
    line,
    label,
    action,
    spots: spots.filter(([, , , id]) => !s.used.includes(id) || id === 'scroll'),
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
    case 'salary':
      return choice(
        '工资到账：3000 元',
        nickname +
          '，第 ' +
          s.month +
          ' 月工资发放成功。\n' +
          (s.month === 1 ? '本月加班 0 h' : '上月加班 ' + hours(s.records[s.records.length - 1].ot) + ' h') +
          '，无加班费、无调休。',
        [['收下，去洗漱', 'ready']],
        [
          ['房租', '−¥' + rent(s)],
          ['水电分摊', '−¥150'],
          ['通勤月卡', '−¥120'],
          ['账户余额', '¥' + s.cash],
        ],
      )
    case 'door':
      return choice(
        '卫生间',
        s.event === 0 ? '门缝里传来短视频的声音。看来得排队了。' : homeEvents[s.event],
        [
          s.phase === 'wake'
            ? ['起床洗漱', 'wake']
            : s.phase === 'roommate'
              ? ['处理一下', '@conflict']
              : back,
        ],
      )
    case 'conflict':
      return choice(
        s.event >= 6 ? '房子又出事了' : '合租日常',
        story(s).line,
        s.event >= 6
          ? [
              ['联系房东', 'fix', '26 分钟'],
              ['先凑合一下', 'dodge', '17 分钟'],
            ]
          : [
              ['忍一忍', 'wait', '32 分钟'],
              ['先避开', 'dodge', '17 分钟'],
              ['委婉提醒', 'talk', '23 分钟'],
              ['吵一架', 'fight', '35 分钟 · 冷战两天'],
            ],
      )
    case 'weekend':
      return choice('难得的周末', '今天没有工作群消息。午饭花 15 元，余额不足就煮面。', [
        ['在家晒被子', 'rest', '疲惫 −12'],
        ['出去逛逛', 'out', '另花 ¥45 · 疲惫 −22'],
      ])
    case 'transport':
      return choice('怎么去公司？', '现在是 ' + clock(s.clock) + '，9 点前要打卡。下车后还得走 6 分钟。', [
        ['挤地铁', 'metro', '月卡 · 约 48 分钟'],
        ['打车', 'taxi', '¥48 · 23 分钟'],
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
        ['逛小卖部', '@store'],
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
        '楼下小卖部',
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
        '拖动画面环顾，点场景走近，再点空处退回。点光标走近物件，黄色按钮推进时间。\n每月 30 天，1 日领薪 3000 元。周末双休，工作日 9 点打卡。疲惫越高，眼前越灰。\n试试翻看书桌便签和电脑收藏夹。',
        [['知道了', 'close']],
      )
  }
}
