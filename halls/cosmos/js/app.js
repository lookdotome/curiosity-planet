'use strict'
const $ = selector => document.querySelector(selector)
const paths = {
  map:'M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 16C-2 9 20 2 22 8S4 23 2 16',
  solar:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  stars:'m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
  hole:'M5 12a7 7 0 1 1 14 0M6 16a7 7 0 0 0 12 0M2 15l20-6',
  galaxy:'M12 12c-2-7 10-6 9 1-1 6-7 9-13 7M12 12C14 19 2 18 3 11 4 5 10 2 16 4',
  voice:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  stop:'M6 6h12v12H6z',
  play:'M6 4l13 8-13 8z',
  pause:'M8 5v14M16 5v14',
  reset:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5',
  quiz:'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15m0 3v.2M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0',
  back:'M20 12H4m7-7-7 7 7 7'
}
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
const topics = chapters.flatMap(chapter => chapter.items)
const byId = new Map(topics.map(item => [item[0],item]))
const map = $('#map'), rail = $('#objects'), dialog = $('dialog')
const player = new Audio()
let watchdog, speech
let current, chapter, mode, playing = false, lastTopic = 'earth', request = 0

// Initialize interactive 3D WebGL globes (gracefully degrades to static image if WebGL unavailable)
const hint3d = $('#hint3d')
let interacted = false
function markInteracted() {
  if (!interacted) {
    interacted = true
    if (hint3d) hint3d.classList.add('faded')
  }
}
const globeMain = typeof window.createGlobe3D === 'function'
  ? window.createGlobe3D($('#globe'), { onInteract: markInteracted })
  : { supported: false }
const globeFull = typeof window.createGlobe3D === 'function'
  ? window.createGlobe3D($('#globe-full'))
  : { supported: false }

if (globeMain.supported) {
  $('#view').classList.add('has-3d')
  globeMain.setVisible(false)
}
if (globeFull.supported) {
  $('#detail').classList.add('has-3d')
  globeFull.setVisible(false)
}

function syncSpinButtons() {
  if (!globeMain.supported) return
  const on = globeMain.isAutoSpin()
  $('#spin-toggle').innerHTML = icon(on ? 'pause' : 'play')
  $('#spin-toggle').setAttribute('aria-pressed', String(on))
  $('#spin-toggle').setAttribute('aria-label', on ? '暂停自转' : '开始自转')
  $('#spin-toggle').title = on ? '暂停自转' : '开始自转'
  if (globeFull.supported) {
    const onF = globeFull.isAutoSpin()
    $('#spin-full').innerHTML = icon(onF ? 'pause' : 'play') + (onF ? '暂停自转' : '开始自转')
    $('#spin-full').setAttribute('aria-pressed', String(onF))
  }
}
$('#reset-view').innerHTML = icon('reset')
syncSpinButtons()

$('#spin-toggle').onclick = () => {
  if (!globeMain.supported) return
  globeMain.setAutoSpin(!globeMain.isAutoSpin())
  syncSpinButtons()
}
$('#reset-view').onclick = () => {
  if (globeMain.supported) globeMain.resetView()
}
$('#spin-full').onclick = () => {
  if (!globeFull.supported) return
  globeFull.setAutoSpin(!globeFull.isAutoSpin())
  syncSpinButtons()
}
$('#reset-full').onclick = () => {
  if (globeFull.supported) globeFull.resetView()
}

function voice(active) {
  playing = active
  $('#read-toggle').innerHTML = icon(active?'stop':'voice') + (active?'停一下':'听一听')
}
function stop() {
  request++
  clearTimeout(watchdog)
  speech = null
  player.pause()
  voice(false)
}
function fallback(id,key) {
  if (id !== request) return
  stop()
  $('#message').textContent = '没能播放，请再点一次听一听。'
}
function play(key) {
  stop()
  const id = request
  $('#message').textContent = ''
  player.src = `audio/${key}.m4a`
  voice(true)
  // A supported MIME type does not guarantee that the device can start decoding.
  watchdog = setTimeout(() => fallback(id,key),4500)
  player.play().then(() => {
    if (id === request) clearTimeout(watchdog)
  }).catch(() => fallback(id,key))
}
player.onended = () => { if (player.ended) stop() }
function read() {
  if (playing) stop()
  else play(mode==='map'?'map':current[0]+(mode==='quiz'?'-q':''))
  return true
}
$('#read-toggle').onclick = read

const tabs = ['太阳系','天体图鉴',...chapters.slice(1).map(group => group.name)]
$('#chapters').innerHTML = tabs.map((name,i) =>
  `<button>${icon(['map','solar','stars','hole','galaxy'][i])}${name}</button>`).join('')
const buttons = [...$('#chapters').children]
buttons.forEach((button,i) => {
  button.onclick = () => show(i===0?'map':chapters[i-1].items[0][0],true)
})
function picture(id) {
  return `<button data-id="${id}"><img alt="" src="images/thumb/${id}.webp"><span>${byId.get(id)[1]}</span></button>`
}
const orbitView = createOrrery($('#orbits'),picture,icon)
for (const parent of [rail,$('#orbits')]) {
  parent.onclick = e => {
    const button = e.target.closest('button')
    if (button) show(button.dataset.id,true)
  }
}
function show(id='map', narrate=false) {
  stop()
  if (dialog.open) dialog.close()
  const overview = id==='map'
  mode = overview?'map':'story'
  current = byId.get(overview?lastTopic:id)||byId.get('earth')
  const [key,name,question,description] = current
  chapter = chapters.find(group => group.items.includes(current))
  buttons.forEach((button,i) => button.setAttribute('aria-pressed',i===(overview?0:chapters.indexOf(chapter)+1)))
  $('#scene').hidden = $('#rail').hidden = overview
  map.hidden = !overview
  $('#story').hidden = false
  $('#quiz').hidden = true
  $('#message').textContent = ''
  const target = overview?map:$('article')
  const toolbar = overview?$('#map footer'):target
  toolbar.append($('.actions'))
  target.append($('#message'))
  $('#ask').innerHTML = overview?icon('back')+current[1]+'讲解':icon('quiz')+'猜一猜'
  orbitView(overview)
  if (globeMain.supported) globeMain.setVisible(!overview)
  if (!overview) {
    lastTopic = key
    $('h1').textContent = name
    $('#story h2').textContent = question
    $('#description').textContent = description
    const img = $('#planet')
    img.src = `images/${key}.webp`
    img.alt = name+' · '+(photoCredits[key]||'3D 交互模型')
    const animTarget = globeMain.supported ? $('#globe') : img
    animTarget.classList.remove('arrive')
    void animTarget.offsetWidth
    animTarget.classList.add('arrive')
    if (globeMain.supported) {
      globeMain.setTopic(key)
      globeMain.resize()
    }
    if (!rail.querySelector(`[data-id="${key}"]`)) {
      rail.innerHTML = chapter.items.map(item => picture(item[0])).join('')
    }
    for (const button of rail.children) {
      button.setAttribute('aria-pressed',button.dataset.id===key)
      if (button.dataset.id===key) rail.scrollLeft = button.getBoundingClientRect().left-
        rail.getBoundingClientRect().left+rail.scrollLeft+(button.offsetWidth-rail.clientWidth)/2
    }
  }
  window.scrollTo(0,0)
  if (narrate) read()
}
function step(delta) {
  const list = chapter.items
  show(list[(list.indexOf(current)+delta+list.length)%list.length][0],true)
}
$('#prev').onclick = () => step(-1)
$('#next').onclick = () => step(1)
$('#ask').onclick = () => {
  if (mode!=='story') return show(lastTopic)
  mode = 'quiz'
  $('#story').hidden = true
  $('#quiz').hidden = false
  $('#quiz h2').textContent = current[4]
  $('#feedback').textContent = ''
  $('#ask').innerHTML = icon('back')+'返回讲解'
  Array.from($('#answers').children).forEach((button,i) => {
    button.textContent = current[5+i]
    button.className = ''
    button.onclick = () => {
      const yes = i===current[7]
      button.className = yes?'correct':'retry'
      $('#feedback').textContent = yes?'答对啦！':'再想想，试试另一个答案。'
      play(yes?'yes':'no')
    }
  })
  play(current[0]+'-q')
}
$('#expand-view').onclick = () => {
  $('dialog img').src = $('#planet').src
  $('dialog p').textContent = globeFull.supported
    ? current[1] + ' · 拖动 360° 自由观察，双指或滚轮缩放'
    : $('#planet').alt
  $('#spin-full').hidden = !globeFull.supported
  $('#reset-full').hidden = !globeFull.supported
  $('#zoom').hidden = globeFull.supported
  dialog.showModal()
  if (globeFull.supported) {
    if (globeMain.supported) globeMain.setVisible(false)
    globeFull.setTopic(current[0])
    globeFull.setVisible(true)
    globeFull.resize()
    syncSpinButtons()
  } else {
    zoom(false)
  }
}
dialog.addEventListener('close', () => {
  if (globeFull.supported) globeFull.setVisible(false)
  if (globeMain.supported && mode !== 'map') {
    globeMain.setVisible(true)
    globeMain.resize()
  }
})
function zoom(enlarged) {
  const detail = $('#detail')
  detail.classList.toggle('enlarged',enlarged)
  detail.scrollLeft = (detail.scrollWidth-detail.clientWidth)/2
  detail.scrollTop = (detail.scrollHeight-detail.clientHeight)/2
  $('#zoom').textContent = enlarged?'还原大小':'放大 2 倍'
  $('#zoom').setAttribute('aria-pressed',String(enlarged))
}
$('#zoom').onclick = () => zoom(!$('#detail').classList.contains('enlarged'))
$('#close').onclick = () => dialog.close()
document.addEventListener('visibilitychange',() => { if (document.hidden) stop() })
window.planet = {
  read, stop,
  voiceLabel:() => playing?'停一下':'听一听',
  state:() => mode==='map'?{page:'map',title:'太阳系全景',lastTopic}:{page:current[0],title:current[1]},
  open(place) {
    if (byId.has(place.lastTopic)) lastTopic = place.lastTopic
    show(place.page)
  }
}
window.__cosmosGlobe = globeMain
show('map')
