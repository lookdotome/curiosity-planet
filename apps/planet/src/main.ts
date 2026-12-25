import {createApp,ref,shallowRef,onMounted,computed} from 'vue'
import {sky,art,icon} from './pictures'
import './sky.css'

const halls=[
  {id:'life',name:'生命馆',caption:'认植物，找恐龙',pages:[['life','物种观察'],['dino','恐龙与鸟'],['plant','植物辨认'],['quiz','探索问答']]},
  {id:'atom',name:'元素馆',caption:'搭原子，拼分子',pages:[['what','元素是什么'],['atom','走进原子'],['table','元素周期表'],['mol','拼分子'],['quiz','小挑战']]},
  {id:'lab',name:'电路馆',caption:'接电线，点亮灯泡',pages:[['lab','自由实验'],['examples','示例电路']]},
  {id:'cosmos',name:'宇宙馆',caption:'逛太阳系，探黑洞',pages:[['map','太阳系全景'],['nebula','恒星的一生'],['white','白矮星'],['neutron','中子星'],['hole','黑洞'],['milky','星系']]},
  {id:'physics',name:'物理馆',caption:'玩重力，探磁光',pages:[['gravity','重力实验'],['magnet','磁力探索'],['optics','光学迷宫'],['quiz','物理问答']]},
  {id:'earth',name:'地球馆',caption:'看火山，探地貌',pages:[['landforms','地貌大观'],['volcano','火山实验室'],['sculptor','地貌雕刻师'],['explorer','地球探险家']]},
  {id:'body',name:'人体馆',caption:'探器官，看细胞',pages:[['anatomy','人体透视镜'],['lab','器官实验室'],['cells','细胞保卫战'],['detective','人体小侦探']]}
]
const menu=[['home','首页'],['explore','探索'],['star','收藏']]
type Place={id:string;page:string;title:string;key:string;[k:string]:unknown}
type Bridge={read:()=>boolean;stop:()=>void;state:()=>Place;open:(s:Partial<Place>)=>void;voiceLabel:()=>string}
const prefix='planet:'+location.pathname.replace(/index\.html$/,'')
function get<T>(key:string,other:T):T{
  try{return JSON.parse(localStorage.getItem(prefix+key)||'null')??other}catch{return other}
}
function label(id:string){return halls.find(h=>h.id===id)?.name}

createApp({setup(){
  const hall=shallowRef<typeof halls[number]>()
  const frame=ref<HTMLIFrameElement>()
  const screen=ref('home'),ready=ref(false),starred=ref(false)
  const loading=ref('正在打开…'),talking=ref(false),toast=ref('')
  const childVoice=ref('听一听')
  const voiceLabel=computed(()=>talking.value?'停一下':childVoice.value)
  let audioObserver:MutationObserver|undefined
  const favorites=shallowRef<Place[]>(get('stars',[])),last=shallowRef<Place|null>(get('last',null))
  const audio=new Audio()
  let requested:Partial<Place>={},timer=0,currentAudio=''
  function notify(text:string){
    toast.value=text
    clearTimeout(timer)
    timer=window.setTimeout(()=>toast.value='',2100)
  }
  function store(key:string,value:unknown){
    try{localStorage.setItem(prefix+key,JSON.stringify(value))}
    catch{notify('本机空间不足，未能保存')}
  }
  function bridge():Bridge|undefined{
    return (frame.value?.contentWindow as (Window & {planet?:Bridge})|null)?.planet
  }
  function silence(){
    audio.pause();audio.currentTime=0;talking.value=false;currentAudio=''
  }
  audio.onended=silence
  function speak(key:string){
    const same=currentAudio===key
    silence()
    if(same)return
    if(key==='body'){notify('人体馆语音将在配音完成后上线');return}
    currentAudio=key
    audio.src=`./voice/${key==='home'||key==='explore'?key+'6':key}.m4a`
    talking.value=true
    audio.play().catch(e=>{if(e.name!=='AbortError'){silence();notify('请再点一次喇叭')}})
  }
  function listen(){
    if(!hall.value)return
    if(talking.value)return silence()
    const api=bridge()
    if(api&&!api.read())speak(hall.value.id)
    if(api)childVoice.value=api.voiceLabel()
  }
  function capture(){
    const api=bridge()
    if(!api||!ready.value||!hall.value)return
    const s=api.state()
    s.id=hall.value.id
    const object=s.page==='life'?s.pair||s.species:s.page==='plant'?s.family:s.page==='dino'?s.node:
      s.page==='table'?s.element:s.page==='atom'?s.atom:s.page==='mol'?s.molIdx:s.page==='lab'?[s.parts,s.links]:s.id==='physics'?s.mode:s.id==='body'?(s.organ||s.cell||s.mode||null):null
    s.key=JSON.stringify([s.id,s.page,object])
    return s
  }
  function remember(){
    const s=capture()
    if(!s)return
    last.value=s;store('last',s)
    if(s.id==='lab')store('draft',s)
    else store(s.id,s)
  }
  function updateStar(){
    const s=capture()
    starred.value=!!s&&favorites.value.some(f=>f.key===s.key)
  }
  function bookmark(){
    const s=capture()
    if(!s)return
    if(s.id==='lab'&&!(s.parts as unknown[]).length)return notify('先搭一个电路吧')
    const found=favorites.value.findIndex(f=>f.key===s.key)
    if(found>=0)return remove(found)
    favorites.value=[s,...favorites.value];store('stars',favorites.value)
    updateStar();notify('已放入收藏')
  }
  function remove(n:number){
    favorites.value=favorites.value.filter((_,i)=>i!==n)
    store('stars',favorites.value);updateStar();notify('已取消收藏')
  }
  function enter(id:string,place?:Partial<Place>){
    const h=halls.find(x=>x.id===id)
    if(!h)return
    silence()
    const saved=get<Partial<Place>>(id==='lab'?'draft':id,{})
    requested=place||saved
    if(id==='lab'&&place&&!place.parts)requested={...saved,...place}
    loading.value='正在打开'+h.name+'…'
    ready.value=starred.value=false
    hall.value=h
    history.pushState({hall:id},'','#'+id)
  }
  function loaded(){
    const api=bridge()
    if(!api){loading.value='未能载入，请回首页再试一次';return}
    try{api.open(requested)}catch{notify('已回到展馆起点')}
    ready.value=true
    updateStar()
    const doc=frame.value!.contentDocument!
    const syncVoice=()=>{childVoice.value=api.voiceLabel()}
    syncVoice()
    audioObserver?.disconnect()
    audioObserver=new MutationObserver(syncVoice)
    for(const control of doc.querySelectorAll('#read-toggle,#btnSpeak,#listenAll,#mSpeak,#molListen,#quizSpeak,.spk')){
      audioObserver.observe(control,{attributes:true,attributeFilter:['class'],childList:true})
    }
    doc.addEventListener('click',()=>{silence();updateStar()})
    doc.addEventListener('pointerup',()=>requestAnimationFrame(updateStar))
  }
  function leave(){
    if(!hall.value)return
    audioObserver?.disconnect()
    childVoice.value='听一听'
    remember();bridge()?.stop();silence()
    hall.value=undefined;ready.value=false;screen.value='home'
  }
  function back(){
    leave()
    if(history.state?.hall)history.back()
    else history.replaceState(null,'',location.pathname)
  }
  function switchTo(s:string){
    silence()
    screen.value=s
  }
  window.addEventListener('popstate',()=>{
    leave()
    if(location.hash)history.replaceState(null,'',location.pathname)
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){remember();silence();bridge()?.stop()}
  })
  window.addEventListener('pagehide',remember)
  // 旧版本曾注册离线 Service Worker。这里静默卸载残留的 Service Worker 并清空 Cache Storage，
  // 让浏览器和 iPad 每次都直接读取服务器上的最新文件。
  async function clearOldOfflineCache(){
    try{
      if('serviceWorker' in navigator){
        const regs=await navigator.serviceWorker.getRegistrations()
        await Promise.all(regs.map(reg=>reg.unregister().catch(()=>false)))
      }
    }catch{/* 静默处理，不影响正常使用 */}
    try{
      if('caches' in window){
        const keys=await caches.keys()
        await Promise.all(keys.map(key=>caches.delete(key).catch(()=>false)))
      }
    }catch{/* 静默处理，不影响正常使用 */}
  }
  onMounted(()=>{
    history.replaceState(null,'',location.pathname+location.search)
    clearOldOfflineCache()
  })
  return {sky,art,icon,halls,menu,label,hall,frame,screen,ready,starred,loading,talking,toast,
    favorites,last,speak,listen,voiceLabel,bookmark,remove,enter,loaded,back,switchTo}
}}).mount('#app')
