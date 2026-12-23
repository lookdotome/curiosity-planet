// Circular orbits viewed from above the ecliptic. Radii and starting phases
// are illustrative; the period column is in Earth days.
function createOrrery(root, picture, icon) {
  const bodies = [
    ['sun',      0,        0, 102, '#ffcd64'],
    ['mercury', 87.97,   -56,  36, '#d9d4ce'],
    ['venus',  224.70,    36,  46, '#ffd68c'],
    ['earth',  365.256,  161,  52, '#63cfff'],
    ['mars',   686.98,   -37,  43, '#ff9766'],
    ['jupiter',4332.59,   82,  78, '#f4cbac'],
    ['saturn',10759.22, -153, 100, '#ffe097'],
    ['uranus',30688.5,  -102,  55, '#91fff1'],
    ['neptune',60182,      9,  54, '#7daaff']
  ]
  const toggle = document.querySelector('#pause')
  const speed = document.querySelector('#speed')
  const periods = document.querySelector('#periods')
  const scale = document.querySelector('#scale')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const speeds = [1, 2, 5, .5]
  let paused = reduced.matches, visible = false, held = false, proportional = false
  let frame = 0, previous = 0, rate = 0, width = 0, height = 0

  root.innerHTML = bodies.map((_,i) => i ?
    `<div class="track" style="width:${24+i*10}%;height:${24+i*10}%"></div>` : '').join('') +
    bodies.map(([id]) => picture(id)).join('')
  const planets = Array.from(root.querySelectorAll('button'), (el,i) => {
    const [,days,angle,size,color] = bodies[i]
    el.style.setProperty('--size',size+'px')
    el.style.setProperty('--tint',color)
    const label = el.querySelector('span')
    return {el,label,days,angle:angle*Math.PI/180,radius:i ? .12+.05*i : 0,
      // Compress long periods in demonstration mode so Neptune visibly moves too.
      period:days ? 15*Math.pow(days/88,.34) : 0}
  })

  function layout() {
    width = root.clientWidth
    height = root.clientHeight
    if (!width || !height) return
    for (const p of planets) {
      p.r = p.el.querySelector('img').offsetWidth*.43
      p.half = p.label.offsetWidth/2
    }
    render(0)
  }
  function render(dt) {
    for (const p of planets) {
      if (p.days) {
        const seconds = proportional ? p.days/6 : p.period
        p.angle -= dt*Math.PI*2/seconds
      }
      p.x = width*p.radius*Math.cos(p.angle)
      p.y = height*p.radius*Math.sin(p.angle)
      p.el.style.transform = `translate(-50%,-50%) translate3d(${p.x}px,${p.y}px,0)`
    }
    // Move labels out of the way at conjunctions, never the planet itself.
    const labels = []
    for (const p of planets) {
      const side = p.half+p.r+4, top = p.r+12
      const positions = [[0,top],[0,-top],[side,0],[-side,0],[side,top],[-side,-top],[side,-top],[-side,top]]
      let placed = false
      for (const [dx,dy] of positions) {
        const x = p.x+dx, y = p.y+dy
        if (Math.abs(x)+p.half>width/2+6 || Math.abs(y)>height/2+10) continue
        if (planets.some(q=>q!==p && Math.abs(x-q.x)<p.half+q.r && Math.abs(y-q.y)<12+q.r)) continue
        if (labels.some(q=>Math.abs(x-q.x)<p.half+q.half+4 && Math.abs(y-q.y)<23)) continue
        p.label.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px)`
        labels.push({x,y,half:p.half})
        placed = true
        break
      }
      if (!placed) p.label.style.transform = `translate(-50%,-50%) translateY(${p.y>0?-top:top}px)`
    }
  }
  function tick(now) {
    render(previous ? Math.min(.1,(now-previous)/1000)*speeds[rate] : 0)
    previous = now
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    previous = 0
    if (visible && !paused && !held && !document.hidden) frame = requestAnimationFrame(tick)
  }
  function controls() {
    toggle.innerHTML = paused ? icon('play')+'开始公转' : icon('pause')+'暂停公转'
    speed.textContent = speeds[rate]+' 倍速'
    periods.setAttribute('aria-pressed',String(proportional))
    scale.textContent = proportional ?
      `每秒相当于 ${6*speeds[rate]} 天 · 大小和距离为示意` :
      '点行星听讲解 · 为看清公转，大小、距离和周期差异已调整'
    sync()
  }
  toggle.onclick = () => { paused = !paused; controls() }
  speed.onclick = () => { rate = (rate+1)%speeds.length; controls() }
  periods.onclick = () => { proportional = !proportional; controls() }
  // A moving button must stay under a child's finger until it is released.
  root.addEventListener('pointerdown',() => { held = true; sync() })
  function release() {
    if (!held) return
    held = false
    sync()
  }
  window.addEventListener('pointerup',release)
  window.addEventListener('pointercancel',release)
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',() => { paused = reduced.matches; controls() })
  new ResizeObserver(layout).observe(root)
  controls()
  return active => {
    visible = active
    if (active) layout()
    sync()
  }
}
