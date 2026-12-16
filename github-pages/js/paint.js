import { clamp, clock } from './game.js'
import { date, menu, scene, story } from './story.js'

const ink = '#38261c',
  milk = '#fff7df',
  gold = '#ffca55',
  glass = 'rgba(38,29,24,.87)',
  rim = '#fff2cc80'
export function painter(c) {
  function box(x, y, w, h, r, fill, line, l = 1) {
    r = Math.min(r, w / 2, h / 2)
    c.beginPath()
    c.moveTo(x + r, y)
    c.arcTo(x + w, y, x + w, y + h, r)
    c.arcTo(x + w, y + h, x, y + h, r)
    c.arcTo(x, y + h, x, y, r)
    c.arcTo(x, y, x + w, y, r)
    c.closePath()
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (line) {
      c.strokeStyle = line
      c.lineWidth = l
      c.stroke()
    }
  }
  function dot(x, y, r, fill, line, w = 1.8) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (line) {
      c.lineWidth = w
      c.strokeStyle = line
      c.stroke()
    }
  }
  function stroke(color, w, ...coords) {
    c.beginPath()
    c.moveTo(coords[0], coords[1])
    for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1])
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  function icon(id, x, y, size, color = milk) {
    c.save()
    c.translate(x, y)
    c.scale(size / 24, size / 24)
    const l = (...points) => stroke(color, 2.1, ...points)
    const ring = (x, y, r) => dot(x, y, r, null, color, 2)
    const rect = (x, y, w, h, r) => box(x, y, w, h, r, null, color, 2)
    switch (id) {
      case 'sun':
        dot(0, 0, 6.5, color)
        for (let i = 0; i < 8; i++) {
          c.rotate(Math.PI / 4)
          l(0, 9, 0, 11)
        }
        break
      case 'moon':
        c.beginPath()
        c.arc(0, 0, 10, -1.25, 2.83)
        c.quadraticCurveTo(6, 7, 3, -9.5)
        c.fillStyle = color
        c.fill()
        break
      case 'wallet':
        rect(-10, -6, 20, 15, 3)
        l(-10, -3, -10, -7, 5, -10, 5, -6)
        box(1, -2, 10, 7, 2, ink, color, 2)
        dot(5, 1.5, 1.3, color)
        break
      case 'tired':
        ring(0, 0, 10)
        l(-6, -2, -3, -1)
        l(3, -1, 6, -2)
        l(-2, 5, 0, 4, 2, 5)
        break
      case 'sound':
      case 'mute':
        l(-10, -4, -6, -4, 0, -9, 0, 9, -6, 4, -10, 4, -10, -4)
        if (id === 'mute') {
          l(5, -3, 11, 3)
          l(5, 3, 11, -3)
        } else {
          l(4, -4, 5.5, -2, 5.5, 2, 4, 4)
          l(8, -7, 10, -4, 11, 0, 10, 4, 8, 7)
        }
        break
      case 'settings':
        ring(0, 0, 3.2)
        c.beginPath()
        for (let i = 0; i <= 8; i++) {
          c.lineTo(8, -2.7)
          c.lineTo(10.6, -1.5)
          c.lineTo(10.6, 1.5)
          c.lineTo(8, 2.7)
          c.rotate(Math.PI / 4)
        }
        c.lineWidth = 1.9
        c.strokeStyle = color
        c.stroke()
        break
      case 'book':
        rect(-8, -10, 17, 20, 2)
        l(-4, -9, -4, 9)
        l(-10, -5, -7, -5)
        l(-10, 0, -7, 0)
        l(-10, 5, -7, 5)
        l(0, -4, 5, -4)
        break
      case 'pin':
        c.beginPath()
        c.arc(0, -3, 7.7, Math.PI * 0.8, Math.PI * 2.2)
        c.lineTo(0, 11)
        c.closePath()
        c.fillStyle = color
        c.fill()
        dot(0, -3, 3, milk)
        break
      case 'leaf':
        c.beginPath()
        c.moveTo(9, -10)
        c.bezierCurveTo(11, 1, 7, 12, -5, 6)
        c.bezierCurveTo(-12, -7, 3, -5, 9, -10)
        c.strokeStyle = color
        c.lineWidth = 2
        c.stroke()
        l(-10, 10, 3, -2)
        break
      case 'note':
        l(-9, -10, 9, -10, 9, 3, 2, 10, -9, 10, -9, -10)
        l(2, 9, 2, 3, 8, 3)
        l(-5, -4, 4, -4)
        l(-5, 0, 0, 0)
        break
      case 'door':
        l(-10, 10, 10, 10)
        l(-7, 10, -7, -10, 7, -10, 7, 10)
        dot(3, 1, 1.3, color)
        break
      case 'arrow':
        l(-9, 0, 9, 0)
        l(2, -7, 9, 0, 2, 7)
        break
      case 'x':
        l(-6, -6, 6, 6)
        l(6, -6, -6, 6)
        break
      case 'bag':
        rect(-9, -5, 18, 15, 2)
        l(-4, -2, -4, -8, -2, -10, 2, -10, 4, -8, 4, -2)
        break
      case 'phone':
        rect(-7, -10, 14, 20, 2)
        l(-1, 6, 1, 6)
        break
      case 'music':
        l(-4, 6, -4, -7, 9, -10, 9, 3)
        dot(-7, 6, 3.5, color)
        dot(6, 3, 3.5, color)
        break
      case 'screen':
        rect(-10, -9, 20, 14, 2)
        l(0, 5, 0, 10)
        l(-5, 10, 5, 10)
        break
      case 'cup':
        rect(-9, -2, 14, 12, 3)
        l(5, 0, 10, 0, 10, 5, 5, 6)
        l(-5, -6, -5, -9)
        l(1, -6, 1, -9)
        break
    }
    c.restore()
  }
  const font = (size, weight) => {
    c.font = weight + ' ' + size + 'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif'
  }
  function text(str, x, y, size, color = ink, weight = 600, align = 'left', width = 1200) {
    font(size, weight)
    c.fillStyle = color
    c.textAlign = align
    c.textBaseline = 'middle'
    const w = c.measureText(str).width
    c.save()
    c.translate(x, y)
    c.scale(w > width ? width / w : 1, 1)
    c.fillText(str, 0, 0)
    c.restore()
  }
  function wrap(str, width, size, weight = 500) {
    font(size, weight)
    const lines = []
    let line = ''
    for (const ch of str) {
      if (ch === '\n' || (c.measureText(line + ch).width > width && !'。，、？！：”'.includes(ch))) {
        lines.push(line)
        line = ''
      }
      if (ch !== '\n') line += ch
    }
    return [...lines, line]
  }
  function paper(x, y, w, h) {
    c.save()
    c.shadowColor = '#1a0f0880'
    c.shadowBlur = 18
    c.shadowOffsetY = 6
    box(x, y + 4, w, h, 21, '#b9996f', ink, 2.5)
    c.restore()
    const g = c.createLinearGradient(x, y, x, y + h)
    g.addColorStop(0, '#fff9e9')
    g.addColorStop(1, '#fceccc')
    box(x, y, w, h, 21, g, ink, 2.5)
    box(x + 5, y + 5, w - 10, h - 10, 17, null, '#cfab744f', 1.2)
  }
  function pill(x, y, w, h, hover = false) {
    box(x, y + 2, w, h, h / 2, '#200c0530')
    box(x, y, w, h, h / 2, hover ? '#5c412a' : glass, hover ? gold : rim, 1.2)
  }
  return function paint(ui, time) {
    const { w, h, state: s, images, cam, hits, hover, panel } = ui
    const short = h < 570,
      narrow = w < 700,
      mobile = w < 550
    c.lineJoin = c.lineCap = 'round'
    const act = (id, x, y, width, height) => hits.push({ id, x, y, width, height })
    const t = s.slow ? 0 : time / 1000
    const name = scene(s)
    const img = images[name]
    const bw = Math.max(w, h * 1.777) * cam.zoom,
      bh = bw / 1.777
    const left = clamp(w / 2 - cam.x * bw, w - bw, 0),
      top = clamp(h / 2 - cam.y * bh, h - bh, 0)
    ui.frame = { left, top, bw, bh }
    if (img) c.drawImage(img, left, top, bw, bh)
    else {
      c.fillStyle = ink
      c.fillRect(0, 0, w, h)
      text('转场中…', w / 2, h / 2, 16, milk, 500, 'center')
    }
    const shade = c.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, 'rgba(32,17,9,.33)')
    shade.addColorStop(0.24, 'rgba(32,17,9,0)')
    shade.addColorStop(0.63, 'rgba(32,17,9,0)')
    shade.addColorStop(1, 'rgba(25,12,9,.46)')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    if (s.fatigue > 45 || s.streak >= 2) {
      c.fillStyle = 'rgba(43,49,61,' + clamp((s.fatigue - 45) * 0.004 + s.streak * 0.019, 0, 0.32) + ')'
      c.fillRect(0, 0, w, h)
    }
    if (name === 'flat' && s.clock >= 1080) {
      c.fillStyle = '#24235183'
      c.fillRect(0, 0, w, h)
    }
    if (name === 'room' && !s.slow)
      for (let i = 0; i < 36; i++) {
        dot(
          left + bw * (0.1 + ((i * 0.157) % 0.5) + 0.008 * Math.sin(i + t * 0.3)),
          top + bh * ((i * 0.365 - t * 0.009 + 5000) % 1),
          0.7 + (i % 3) * 0.45,
          '#fffbc080',
        )
      }
    const info = story(s)
    const pad = mobile ? 14 : short ? 18 : 30
    const cardW = Math.min(1020, w - pad * 2),
      cardX = (w - cardW) / 2
    const fs = mobile ? 15 : short ? 16 : 18
    const sticker = mobile ? 78 : narrow ? 90 : short ? 96 : 124
    const ix = cardX + (mobile ? 4 : 12)
    const tx = ix + sticker + (mobile ? 4 : 12)
    const btnW = mobile ? cardW - 32 : narrow ? 154 : short ? 180 : 214,
      btnH = mobile ? 46 : short ? 53 : 64
    const bx = cardX + cardW - btnW - (mobile ? 16 : short ? 18 : 28)
    const lw = mobile ? cardW - 34 : bx - tx - 12
    const lines = wrap(info.line, lw, fs)
    const cardH = (mobile ? 177 : narrow ? 147 : short ? 99 : 122) + Math.max(0, lines.length - 2) * (fs + 5)
    const bottom = h - (short ? 18 : mobile ? 24 : 36),
      cy = bottom - cardH
    // World-space interaction points stay fixed to objects when panning.
    for (const [nx, ny, label, id, sym] of info.spots) {
      const x = left + bw * nx,
        y = top + bh * ny
      if (x < 8 || x > w - 8 || y < (mobile ? 110 : short ? 56 : 86) || y > cy - 12) continue
      const near = ['@pc', 'water', '@work'].includes(id) && cam.zoom < 1.19
      if (!label || near) {
        if (!near && cam.zoom < 1.13) continue
        dot(x, y, 7, '#fff9dce0', ink)
        dot(x, y, 12, null, milk, 1.2)
        act(near ? 'near:' + id : id, x - 25, y - 25, 50, 50)
        continue
      }
      const active = hover === id
      const r = mobile ? 10 : 12
      const dh = mobile ? 34 : 38,
        dw = (mobile ? 15 : 16) * label.length + 52
      const px = clamp(x - dw / 2, 8, w - dw - 8)
      const py = Math.max(
        mobile ? 113 : short ? 62 : 93,
        y - dh - (short ? 25 : 34) + Math.sin(t * 1.7 + nx * 9) * 2,
      )
      if (y - py < dh + 10) {
        dot(x, y, 7, milk, ink)
        act(id, x - 20, y - 20, 40, 40)
        continue
      }
      stroke('#24170c82', 3, x, py + dh - 1, x, y - 8)
      stroke(milk, 1.5, x, py + dh - 1, x, y - 8)
      dot(x, y, r + 3.5 + Math.sin(t * 3 + nx * 6) * 2, '#ffe69b35')
      dot(x, y, r, '#422e1d80', active ? gold : milk, 1.8)
      dot(x, y, r * 0.48, active ? gold : '#fff8dc')
      pill(px, py, dw, dh, active)
      icon(sym, px + 21, py + dh / 2, 18, '#ffda87')
      text(label, px + 37, py + dh / 2 + 0.5, mobile ? 15 : 16, milk)
      act(id, px - 3, py - 5, dw + 6, dh + 10)
      act(id, x - 22, py + dh, 44, y + 24 - py - dh)
    }
    if (bw > w * 1.38 && info.spots.length) {
      for (const side of [-1, 1]) {
        if (side < 0 ? left > -8 : left + bw < w + 8) continue
        const xx = side < 0 ? 25 : w - 25,
          yy = cy - 56
        pill(xx - 18, yy - 18, 36, 36)
        stroke(milk, 2.5, xx - side * 3, yy - 7, xx + side * 4, yy, xx - side * 3, yy + 7)
        act(side < 0 ? 'panLeft' : 'panRight', xx - 24, yy - 24, 48, 48)
      }
      if (!ui.looked && s.phase === 'wake') {
        pill(w / 2 - 69, cy - 72, 138, 32)
        text('左右滑动环顾房间', w / 2, cy - 56, 14, milk, 500, 'center')
      }
    }
    // Status strip
    const barY = pad,
      barH = mobile ? 40 : short ? 44 : 52
    const mid = barY + barH / 2
    const dateW = mobile ? 197 : 232
    pill(pad, barY, dateW, barH)
    icon(s.clock >= 1080 ? 'moon' : 'sun', pad + (mobile ? 23 : 29), mid, mobile ? 24 : 29, gold)
    text(clock(s.clock), pad + (mobile ? 43 : 53), mid, mobile ? 20 : 24, milk, 750)
    const sep = pad + (mobile ? 107 : 129)
    stroke('#fff1c74d', 1.3, sep, mid - 10, sep, mid + 10)
    text(
      date(s),
      sep + (mobile ? 44 : 51),
      mid + 0.5,
      mobile ? 14 : 16,
      milk,
      600,
      'center',
      dateW - (sep - pad) - 16,
    )
    act('@auto', pad, barY, dateW, barH)
    const wrapBar = w - ui.extra < 825
    const sx = wrapBar ? pad : pad + dateW + 12,
      sy = wrapBar ? barY + barH + 9 : barY
    const sh = wrapBar ? 36 : barH,
      center = sy + sh / 2
    const moneyW = wrapBar ? 106 : 132
    pill(sx, sy, moneyW, sh, hover === '@ledger')
    icon('wallet', sx + (wrapBar ? 21 : 27), center, wrapBar ? 19 : 23, gold)
    text(
      '¥ ' + s.cash,
      sx + (wrapBar ? 37 : 48),
      center,
      wrapBar ? 17 : 20,
      milk,
      700,
      'left',
      moneyW - (wrapBar ? 48 : 62),
    )
    act('@ledger', sx, sy, moneyW, sh)
    const fx = sx + moneyW + 10
    pill(fx, sy, wrapBar ? 169 : 196, sh, hover === '@help')
    icon('tired', fx + (wrapBar ? 20 : 25), center, wrapBar ? 20 : 24, '#ffa567')
    text('疲惫', fx + (wrapBar ? 36 : 44), center, wrapBar ? 14 : 16, milk)
    for (let i = 0; i < 8; i++)
      box(
        fx + (wrapBar ? 73 : 87) + i * (wrapBar ? 8 : 9),
        center - 6,
        wrapBar ? 5.7 : 6.6,
        12,
        2,
        i < Math.round(s.fatigue * 0.08) ? (s.fatigue > 65 ? '#ff785a' : '#ffae63') : '#fff8df44',
      )
    text(String(s.fatigue), fx + (wrapBar ? 151 : 176), center, wrapBar ? 14 : 16, milk, 650, 'center')
    act('@help', fx, sy, wrapBar ? 169 : 196, sh)
    const rad = mobile ? 19 : barH / 2
    ;[
      ['settings', '@settings'],
      [s.muted ? 'mute' : 'sound', 'mute'],
      ['book', '@goals'],
    ].forEach(([sym, id], i) => {
      const x = w - pad - rad - ui.extra - i * (rad * 2 + (mobile ? 7 : 12))
      pill(x - rad, mid - rad, rad * 2, rad * 2, hover === id)
      icon(sym, x, mid, mobile ? 21 : 25)
      act(id, x - rad - 2, mid - rad - 2, rad * 2 + 4, rad * 2 + 4)
    })
    // Paper dialogue, with an alarm sticker that sits just above its edge.
    paper(cardX, cy, cardW, cardH)
    const iy = cy + (mobile ? -10 : narrow ? 5 : (cardH - sticker * 0.91) * 0.5 - 7)
    if (images.icon) c.drawImage(images.icon, ix, iy, sticker, sticker * 0.91)
    const ty = cy + (mobile ? 30 : short ? 29 : 38)
    const by = mobile ? bottom - btnH - 15 : cy + (cardH - btnH) / 2 - 2
    const heading = mobile ? 18 : short ? 19 : 22
    const titleW = info.place.length * heading + 30
    stroke('#ffd478', 9, tx + 1, ty + 8, tx + titleW, ty + 6)
    icon('pin', tx + 10, ty - 1, heading, '#984226')
    text(info.place, tx + 26, ty, heading, ink, 800)
    lines.forEach((v, i) =>
      text(
        v,
        mobile ? cardX + 18 : tx,
        cy + (mobile ? 70 : short ? 57 : 72) + (lines.length === 1 && !mobile ? 3 : 0) + i * (fs + 5),
        fs,
        '#513d31',
        500,
        'left',
        lw,
      ),
    )
    const pressed = ui.pressed === info.action ? 3 : 0
    box(bx, by + 4, btnW, btnH, btnH / 2, '#ba7126', ink, 2.3)
    box(bx, by + pressed, btnW, btnH, btnH / 2, hover === info.action ? '#ffdc76' : gold, ink, 2.3)
    box(bx + 3, by + 3 + pressed, btnW - 6, btnH - 6, btnH / 2, null, '#fff2ab92', 1.8)
    text(
      info.label,
      bx + btnW / 2 - 15,
      by + btnH / 2 + pressed,
      mobile ? 18 : short ? 19 : 22,
      ink,
      800,
      'center',
      btnW - 62,
    )
    icon(
      'arrow',
      bx + btnW / 2 + Math.min(info.label.length * 11 + 5, btnW / 2 - 25),
      by + btnH / 2 + pressed,
      24,
      ink,
    )
    act(info.action, bx, by, btnW, btnH + 5)
    ui.qr = null
    if (panel) {
      hits.length = 0
      act('close', 0, 0, w, h)
      c.fillStyle = '#1c130fa6'
      c.fillRect(0, 0, w, h)
      if (panel === 'support' || panel === 'friend') {
        const tip = panel === 'support'
        const ratio = tip ? 643 / 845 : 950 / 1296
        const ih = Math.min(h - (short ? 36 : 148), (w * 0.87) / ratio, 580),
          iw = ih * ratio
        const pw = short ? iw + 285 : Math.min(w - 22, Math.max(iw + 36, 346)),
          ph = short ? ih + 20 : ih + 118
        const x = (w - pw) / 2,
          y = (h - ph) / 2,
          ix = short ? x + 12 : (w - iw) / 2,
          iy = short ? y + 10 : y + 54
        paper(x, y, pw, ph)
        act('ignore', x, y, pw, ph)
        const cx = short ? x + iw + 140 : w / 2
        text(tip ? '打赏开发者' : '添加开发者为好友', cx, short ? h / 2 - 42 : y + 29, 20, ink, 750, 'center')
        if (images[panel]) c.drawImage(images[panel], ix, iy, iw, ih)
        ui.qr = { panel, ix, iy, iw, ih }
        text(
          tip ? '微信扫码，自愿打赏真实金额' : '打开微信扫一扫，添加好友',
          cx,
          short ? h / 2 + 2 : iy + ih + 20,
          15,
          ink,
          600,
          'center',
        )
        text(
          tip ? '与游戏余额和进度无关' : '也可截图后在微信中识别',
          cx,
          short ? h / 2 + 28 : iy + ih + 42,
          13,
          '#805c42',
          500,
          'center',
        )
        icon('x', x + pw - 24, y + 25, 24, ink)
        act('close', x + pw - 50, y, 50, 50)
      } else {
        const data = menu(s, panel, ui.page)
        const pw = Math.min(w - 26, 430)
        const lines = wrap(data.body, pw - 50, 16)
        const rh = 30,
          oh = 55
        const ph = 84 + lines.length * 24 + data.rows.length * rh + data.options.length * oh
        const scale = Math.min(1, (h - 24) / ph)
        const x = w / 2 - (pw * scale) / 2,
          y = (h - ph * scale) / 2
        c.save()
        c.translate(x, y)
        c.scale(scale, scale)
        paper(0, 0, pw, ph)
        act('ignore', x, y, pw * scale, ph * scale)
        stroke('#ffcf67', 8, 23, 40, Math.min(pw - 50, data.title.length * 21 + 24), 38)
        text(data.title, 22, 31, 22, ink, 800, 'left', pw - 73)
        icon('x', pw - 27, 29, 23, ink)
        act('close', x + (pw - 54) * scale, y, 54 * scale, 54 * scale)
        let yy = 70
        for (const v of lines) {
          text(v, 24, yy, 16, '#573e2d', 500)
          yy += 24
        }
        for (const [a, b] of data.rows) {
          stroke('#dcc6a2', 1, 24, yy - 8, pw - 24, yy - 8)
          text(a, 25, yy + 6, 15, ink, 500)
          text(b, pw - 25, yy + 6, 16, b.startsWith('+') ? '#37715b' : ink, 650, 'right')
          yy += rh
        }
        yy += 3
        data.options.forEach(([label, id, desc], i) => {
          const highlight =
            i === 0 &&
            [
              'salary',
              'summary',
              'transport',
              'lunch',
              'dinner',
              'boss',
              'conflict',
              'pc',
              'weekend',
            ].includes(panel)
          box(
            19,
            yy,
            pw - 38,
            45,
            13,
            hover === id ? '#ffe09a' : highlight ? gold : '#fffaeb',
            '#8a6746',
            1.4,
          )
          text(label, 34, yy + 22, 16, ink, 650)
          if (desc) text(desc, pw - 34, yy + 22, 14, '#795032', 500, 'right', pw - 86 - label.length * 16)
          else icon('arrow', pw - 43, yy + 22, 18, ink)
          act(id, x + 19 * scale, y + yy * scale, (pw - 38) * scale, 45 * scale)
          yy += oh
        })
        c.restore()
      }
    }
    if (ui.notice && time < ui.until) {
      const msg = ui.notice
      const width = Math.min(w - 24, msg.length * 15 + 45),
        y = panel ? 12 : cy - 118
      pill((w - width) / 2, y, width, 44)
      text(msg, w / 2, y + 22, 15, milk, 550, 'center', width - 20)
    }
  }
}
