import { names } from './world.js'

const ink = '#163f43', cream = '#fff9e9', gold = '#ffda83'
const glass = 'rgba(15,58,66,0.63)'
const tau = Math.PI * 2

export default class UI {
  constructor(canvas) {
    this.canvas = canvas
    this.c = canvas.getContext('2d')
    this.buttons = []
  }
  resize(w, h, ratio, inset, top, bottom) {
    this.w = w
    this.h = h
    this.inset = inset
    this.top = top
    this.bottom = bottom
    this.canvas.width = Math.round(w*ratio)
    this.canvas.height = Math.round(h*ratio)
    this.c.scale(ratio, ratio)
    this.joy = { x: inset + 78, y: h - 81 - bottom }
    this.key = ''
  }
  box(x,y,w,h,r,fill,stroke,width = 1) {
    const c = this.c
    c.beginPath()
    c.moveTo(x+r,y)
    c.arcTo(x+w,y,x+w,y+h,r)
    c.arcTo(x+w,y+h,x,y+h,r)
    c.arcTo(x,y+h,x,y,r)
    c.arcTo(x,y,x+w,y,r)
    c.closePath()
    this.paint(fill,stroke,width)
  }
  paint(fill, stroke, width) {
    const c = this.c
    if (fill) { c.fillStyle = fill; c.fill() }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke() }
  }
  dot(x,y,r,fill,stroke,width = 1) {
    const c = this.c
    c.beginPath()
    c.arc(x,y,r,0,tau)
    this.paint(fill,stroke,width)
  }
  line(coords, color, width = 2, fill = null) {
    const c = this.c
    c.beginPath()
    c.moveTo(coords[0],coords[1])
    for (let i=2;i<coords.length;i+=2) c.lineTo(coords[i],coords[i+1])
    this.paint(fill,color,width)
  }
  text(label,x,y,size,color = cream,weight = 'bold') {
    const c = this.c
    c.fillStyle = color
    c.font = weight+' '+size+'px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(label,x,y)
  }
  button(x,y,w,h,action) {
    this.buttons.push({ x,y,w,h,action })
  }
  hit(x,y) {
    return this.buttons.find(b => Math.abs(b.x-x) <= b.w/2 && Math.abs(b.y-y) <= b.h/2)
  }
  bagIcon(x,y,k,color) {
    const c = this.c
    c.save()
    c.translate(x,y)
    c.scale(k,k)
    this.box(-4,-15,8,7,3,null,color,2)
    this.box(-11,-11,22,25,8,ink,color,2.1)
    this.box(-7,1,14,9,3,null,color,1.8)
    this.line([-3,-5,3,-5],color,2)
    this.line([3,2,3,4],color,1.6)
    c.restore()
  }
  hud(g) {
    const { w,h,joy,c } = this, x = this.inset + 16
    const edge = 'rgba(255,255,255,0.6)'
    c.save()
    c.translate(0,this.top)
    this.box(x,16,104,36,18,glass,edge)
    c.beginPath()
    c.arc(x+20,32,7,Math.PI*0.78,Math.PI*2.22)
    c.lineTo(x+20,43)
    c.closePath()
    this.paint(cream)
    this.dot(x+20,32,2.6,ink)
    this.text('月牙湾',x+64,35,16)
    const sx = x+130
    this.dot(sx,34,18,glass,edge)
    this.line([sx-10,31,sx-6,31,sx-1,27,sx-1,41,sx-6,37,sx-10,37],null,0,cream)
    if (!g.sound.muted) {
      for (const r of [5,9]) {
        c.beginPath()
        c.arc(sx,34,r,-0.75,0.75)
        this.paint(null,cream,1.9)
      }
    } else {
      this.line([sx+4,31,sx+10,37],cream)
      this.line([sx+4,37,sx+10,31],cream)
    }
    this.button(sx,34+this.top,44,44,() => { g.sound.toggle(); g.save() })
    const right = w-x-18, help = g.fullscreen ? right-44 : right
    this.dot(help,34,18,glass,edge)
    this.text('?',help,35,22)
    this.button(help,34+this.top,44,44,() => g.showHelp())
    if (g.fullscreen) {
      this.dot(right,34,18,glass,edge)
      const expanded = Boolean(document.fullscreenElement)
      for (const dx of [-1,1]) for (const dy of [-1,1]) {
        const a = expanded ? 3 : 8, b = expanded ? 8 : 3
        this.line([right+dx*a,34+dy*b,right+dx*a,34+dy*a,right+dx*b,34+dy*a],cream,2)
      }
      this.button(right,34+this.top,44,44,g.fullscreen)
    }
    if (w/2 - 100 > sx+20) {
      const angle = g.player.yaw * 180 / Math.PI
      for (let i=Math.ceil((angle-55)/5);i*5<angle+55;i++) {
        const d = i*5-angle, u = w/2 + d*1.74
        c.globalAlpha = Math.min(1, (55-Math.abs(d))/16)
        c.shadowColor = 'rgba(0,49,76,.55)'
        c.shadowBlur = 3
        if (i % 9 === 0) this.text(['N','NE','E','SE','S','SW','W','NW'][((i/9)%8+8)%8],u,30,13)
        else this.line([u,28,u,i%3===0?36:32],cream,1.4)
      }
      c.globalAlpha = 1
      this.line([w/2-4,14,w/2+4,14,w/2,21],null,0,gold)
      c.shadowBlur = 0
    }
    c.restore()
    const { x:j, y:k } = joy
    this.dot(j,k,55,'rgba(34,69,66,.18)','rgba(255,255,255,.8)',1.7)
    for (let i=0;i<4;i++) {
      c.save()
      c.translate(j,k)
      c.rotate(i*Math.PI/2)
      this.line([-5,-40,0,-45,5,-40],cream,2.4)
      c.restore()
    }
    this.dot(j+g.stick.x*36,k+g.stick.y*36,23,'rgba(255,252,236,0.76)',cream,2)
    const bx = w-x-42, by = h-65-this.bottom
    this.dot(bx,by,35,glass,edge,1.8)
    this.bagIcon(bx,by,1.24,cream)
    if (g.bag.length) {
      this.dot(bx+25,by-25,12,gold,cream)
      this.text(g.bag.length+'',bx+25,by-24,13,ink)
    }
    this.button(bx,by,86,86,() => g.inventory())
    this.dot(w/2,h/2,3,cream,'rgba(20,54,53,.5)',1.4)
    if (g.focus) {
      const y = h/2 + (this.promptAbove ? -42 : 42), label = '拾取' + '  ' + names[g.focus.type]
      const bw = g.focus.type === 4 ? 146 : 130, l = w/2 - bw/2
      this.box(l,y-19,bw,38,19,glass,cream,1.2)
      this.dot(l+20,y,12,gold)
      this.line([l+15,y,l+20,y-5,l+25,y],ink,2)
      this.line([l+20,y-4,l+20,y+5],ink,2)
      this.text(label,w/2+14,y+1,15)
      this.button(w/2,y,bw+12,48,() => g.take(g.focus))
    }
  }
  icon(type,x,y) {
    const c = this.c
    c.save()
    c.translate(x,y)
    if (type === 0) {
      for (let i=-4;i<=4;i++) {
        c.save()
        c.translate(0,15)
        c.rotate(i*0.26)
        const d = 32 - i*i*0.47
        this.line([0,0,-4,-d,4,-d],null,0,'#f39878')
        this.dot(0,-d,4,'#ffb597')
        this.line([0,-2,0,-d], '#ffcfac',2)
        c.restore()
      }
    } else if (type === 1) {
      c.rotate(-0.48)
      this.line([0,0,10,-12],'#a6683c',8)
      this.line([-19,0,18,0],'#ac693d',15)
      this.line([-18,-3,15,-3],'#cd8d56',3)
      this.dot(18,0,6,'#f4bd79')
      this.dot(18,0,3,'#c78248')
    } else if (type === 2) {
      this.line([-22,8,-13,-11,4,-16,18,-8,22,9,12,15,-11,16],null,0,'#73869c')
      this.line([-22,8,-13,-11,4,-16,18,-8,1,0],null,0,'#adbed0')
    } else if (type === 3) {
      for(let i=-1;i<=1;i++) {
        c.beginPath()
        c.moveTo(0,18)
        c.bezierCurveTo(28*i,0,-5,-6,17*i,-19+6*Math.abs(i))
        this.paint(null,i ? '#449968' : '#70bc61',8)
      }
    } else if (type === 4) {
      c.rotate(0.3)
      this.box(-5,-20,10,16,2,'#39b5ae')
      this.box(-11,-7,22,28,6,'#2ca097')
      this.box(-5,-23,10,6,2,'#b77843')
      this.box(-11,2,22,11,2,'#ffe8b3')
      this.line([-6,-3,-6,0],cream,2)
    } else {
      c.rotate(0.58)
      for (let i=0;i<9;i++) {
        const d = 10*Math.sin((i+1)*Math.PI/10)
        this.line([-d,4*i-22,0,4*i-14,d,4*i-22],'#95b4c6',3.5)
      }
      this.line([0,-21,0,23],'#fff9e7',2)
    }
    c.restore()
  }
  panel(g) {
    const { w,h,c } = this
    c.fillStyle = 'rgba(8,35,44,0.38)'
    c.fillRect(0,0,w,h)
    const width = Math.min(w-28,428), l = (w-width)/2, top = (h-328)/2
    this.box(l,top,width,328,26,'rgba(19,61,64,.96)','rgba(255,255,235,.7)',1.5)
    const x = l+width-32, y = top+32
    this.dot(x,y,16,'rgba(255,255,255,.12)')
    this.line([x-5,y-5,x+5,y+5],cream)
    this.line([x+5,y-5,x-5,y+5],cream)
    this.button(x,y,48,48,() => g.closePanel())
    if (g.help) {
      this.text('漫游指南',w/2,top+34,20,gold)
      const rows = [
        ['环顾','拖动画面，抬头或低头'],
        ['行走','推摇杆或点地面，也可用 WASD'],
        ['拾取','靠近后点物品或提示，也可按 E'],
        ['放下','点背包或按 B，选中物品后点丢弃']
      ]
      rows.forEach(([title,body],i) => {
        const v = top + 82 + i*43
        this.text(title,l+42,v,15,gold)
        c.textAlign = 'left'
        c.font = '14px sans-serif'
        c.fillStyle = cream
        c.fillText(body,l+78,v,width-98)
      })
      this.box(w/2-86,top+257,172,45,22,gold)
      this.text('继续散步',w/2,top+280,16,ink)
      this.button(w/2,top+280,178,52,() => g.closePanel())
      return
    }
    this.bagIcon(l+35,top+32,0.82,gold)
    this.text('背包',l+76,top+33,20)
    this.text('共 '+g.bag.length+' 件',l+134,top+34,13,'#c5e2d5','normal')
    const types = names.map((_,i) => i).filter(i => g.bag.some(it => it.type === i))
    const cell = (width-50)/3
    if (!types.length) {
      this.bagIcon(w/2,top+138,1.65,'#8fbaae')
      this.text('背包还是空的',w/2,top+192,17)
      this.text('靠近海边的物品，轻点拾取',w/2,top+224,14,'#c5e2d5','normal')
      return
    }
    types.forEach((type,i) => {
      const u = l+25+cell*(i%3+0.5), v = top+109+Math.floor(i/3)*94
      const active = type === g.selected
      this.box(u-cell/2+5,v-42,cell-10,84,15,active?'#fff3cf':'#cee4da',active?gold:null,3)
      this.icon(type,u,v-10)
      this.text(names[type]+' ×'+g.bag.filter(it => it.type === type).length,u,v+25,14,ink)
      this.button(u,v,cell,90,() => { g.selected = type })
    })
    this.box(w/2-93,top+264,186,43,22,gold)
    this.text('丢弃  ·  '+names[g.selected],w/2,top+286,16,ink)
    this.button(w/2,top+285,196,52,() => g.drop())
  }
  draw(g) {
    const target = g.focus && g.focus.screen
    this.promptAbove = target && Math.abs(target.x-this.w/2)<106 &&
      target.y > this.h/2 - 7 && target.y < this.h/2 + 92
    const key = [g.open,g.help,g.selected,g.sound.muted,g.bag.length,g.focus && g.focus.id,this.promptAbove,
      g.toast,Math.round(g.player.yaw*130),Math.round(g.stick.x*36),Math.round(g.stick.y*36)].join('/')
    if (key === this.key) return false
    this.key = key
    const { c,w,h } = this
    c.clearRect(0,0,w,h)
    c.lineJoin = c.lineCap = 'round'
    this.buttons = []
    if (g.open) this.panel(g)
    else this.hud(g)
    if (g.toast) {
      const width = g.toast.length*15+40, y = g.open ? h/2 : this.top+77
      this.box((w-width)/2,y-17,width,34,17,'rgba(15,54,59,.87)')
      this.text(g.toast,w/2,y+1,14,cream)
    }
    return true
  }
}
