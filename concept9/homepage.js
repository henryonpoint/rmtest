const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],motion=matchMedia('(prefers-reduced-motion: reduce)')
const menu=q('.menu'),panel=q('dialog')
menu.onclick=()=>{panel.showModal();menu.setAttribute('aria-expanded','true')}
q('.close').onclick=()=>panel.close()
panel.onclose=()=>menu.setAttribute('aria-expanded','false')
panel.onclick=e=>{if(e.target.closest('a'))panel.close()}

const poster=q('.poster'), rail=q('.readline'), opening=q('.opening')
const limit=n=>Math.max(0,Math.min(n,1))
const phone=matchMedia('(max-width:760px), (pointer:coarse) and (max-width:1024px)')
const chapters=all('.chapter .photo')
let frame=0
function paint(){
 frame=0
 const y=Math.max(0,scrollY), height=opening.offsetHeight
 const length=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 // Measure stationary frames before writing transforms. No CSS timeline dependency on phones.
 const boxes=phone.matches&&!motion.matches?chapters.map(el=>el.getBoundingClientRect()):[]
 const viewport=innerHeight
 boxes.forEach(({top,height:h},i)=>{
  if(top>=viewport||top+h<=0)return
  const p=limit((viewport-top)/(viewport+h))
  const distance=1-2*p
  const side=i%2?-1:1
  const image=chapters[i].querySelector('img')
  image.style.transform='translate3d('+(-side*distance*7)+'%,'+(-distance*4)+'%,0) scale('+(1+.18*Math.hypot(distance,.16))+')'
 })
 const t=limit(y/(.58*height))
 poster.style.setProperty('--ink',motion.matches?1:1-t*t*(3-2*t))
 poster.style.setProperty('--push',motion.matches?1:1+.105*t*t*(3-2*t))
 rail.style.setProperty('--read',motion.matches?0:limit(y/length))
}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
addEventListener('pageshow',schedule)
paint()


// Observe the frame, never the translated image. Keep the timing independent of swipe speed.
const frames=all('.chapter .photo,.giving figure,.outro .photo')
const elements=all('.chapter>div,.split h2,.split details,#community h2,.giving>div,.local>div,.outro>div')
// Stage before the first visible frame. Re-entering the viewport never rewinds a card.
const arrivals=all('#results h2,.resultIntro figure,.ledger article,#team h2,#team .partner')
let reveal
function setupArrivals(){
 reveal?.disconnect()
 arrivals.forEach(el=>el.classList.remove('arrival','waiting','arrived'))
 if(motion.matches||!('IntersectionObserver' in window))return
 const below=arrivals.filter(el=>el.getBoundingClientRect().top>=innerHeight)
 reveal=new IntersectionObserver((entries,observer)=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||observer!==reveal)continue
   observer.unobserve(target)
   target.classList.replace('waiting','arrived')
  }
 })
 below.forEach(el=>{
  el.classList.add('arrival','waiting')
  reveal.observe(el)
 })
}
setupArrivals()
motion.addEventListener('change',setupArrivals)

let scenes, entrances
function configure(){
 chapters.forEach(el=>{
  el.parentElement.classList.toggle('stage-copy',phone.matches&&!motion.matches&&'IntersectionObserver' in window)
  el.querySelector('img').style.removeProperty('transform')
  if(phone.matches)el.classList.remove('prepared','revealed')
 })
 scenes?.disconnect()
 entrances?.disconnect()
 if(motion.matches||!('IntersectionObserver' in window)){
  frames.forEach(el=>el.classList.remove('prepared','revealed'))
  elements.forEach(el=>el.classList.remove('enter'))
  paint()
  return
 }
 scenes=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting||entry.intersectionRatio<.13)continue
   const el=entry.target
   scenes.unobserve(el)
   const img=el.querySelector('img')
   const start=()=>{if(!motion.matches&&el.classList.contains("prepared"))el.classList.add('revealed')}
   if(img.complete)start()
   else img.addEventListener('load',start,{once:true})
  }
 },{threshold:.13})
 entrances=new IntersectionObserver(entries=>{
  let delay=0
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   if(entry.target.matches("details"))entry.target.style.setProperty("--delay",`${Math.min(delay++,4)*70}ms`)
   entrances.unobserve(entry.target)
   const target=entry.target.matches(".chapter h2")?entry.target.parentElement:entry.target
   if(!motion.matches)target.classList.add('enter')
  }
 },{rootMargin:phone.matches?'0px 0px -108px 0px':'0px 0px -40px 0px'})
 frames.forEach(el=>{
  if(phone.matches&&chapters.includes(el))return
  el.classList.add('prepared')
  scenes.observe(el)
 })
 elements.forEach(el=>entrances.observe(phone.matches&&el.matches('.chapter>div')?el.querySelector('h2'):el))
 paint()
}
configure()
motion.addEventListener('change',configure)
phone.addEventListener('change',configure)
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 poster.addEventListener('pointermove',event=>{
  if(motion.matches)return
  const r=poster.getBoundingClientRect()
  poster.style.setProperty('--dx',((event.clientX-r.left)/r.width-.5)*10+'px')
  poster.style.setProperty('--dy',((event.clientY-r.top)/r.height-.5)*6+'px')
 })
 poster.addEventListener('pointerleave',()=>{
  poster.style.removeProperty('--dx')
  poster.style.removeProperty('--dy')
 })
}

function showMatter(){
 const item=document.getElementById(location.hash.slice(1))
 if(!item?.matches('details[name="matters"]'))return
 item.open=true
 requestAnimationFrame(()=>item.scrollIntoView({block:'start'}))
}
addEventListener('hashchange',showMatter)
panel.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(link&&link.hash===location.hash&&link.hash.startsWith('#case-'))showMatter()
})
showMatter()
