const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],motion=matchMedia('(prefers-reduced-motion: reduce)')
const menu=q('.menu'),panel=q('dialog')
menu.onclick=()=>{panel.showModal();menu.setAttribute('aria-expanded','true')}
q('.close').onclick=()=>panel.close()
panel.onclose=()=>menu.setAttribute('aria-expanded','false')
panel.onclick=e=>{if(e.target.closest('a'))panel.close()}
const drafts=['I was involved in a road collision.','I was injured at work or offshore.','I’m reaching out about a serious injury.','My family recently lost someone.','I’m not sure what type of help I need.']
const box=q('.message')
if(box){
 const initial=box.textContent
 function pick(n){
  all('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===n))
  box.textContent=drafts[n]?'Hello, '+drafts[n]+' Could we schedule a free consultation?':initial
  q('#compose').href='sms:+17135752903'+(/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(box.textContent)
  if(!motion.matches)box.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260})
 }
 all('.choices button').forEach(b=>b.onclick=()=>pick(b.getAttribute('aria-pressed')==='true'?null:b.dataset.n))
 const t=new URLSearchParams(location.search).get('topic')
 pick(/^[0-4]$/.test(t)?t:null)
}
all('dialog nav a').forEach((a,i)=>a.style.setProperty('--order',i))
const opening=q('.opening'),rail=q('.readline')
if(opening){
 const poster=q('.poster')
 all('.poster svg').forEach(svg=>{
  const tone=svg.querySelector('linearGradient'),mask=svg.querySelector('g[clip-path]')
  const shine=tone.cloneNode(false)
  shine.id=tone.id+'-light'
  shine.setAttribute('x2','100%')
  shine.setAttribute('y2','20%')
  ;[0,.28,.5,.72,1].forEach((x,i)=>{
   const stop=document.createElementNS(svg.namespaceURI,'stop')
   stop.setAttribute('offset',x)
   stop.setAttribute('stop-color','#fff')
   stop.setAttribute('stop-opacity',i===2?'1':'0')
   shine.append(stop)
  })
  tone.after(shine)
  const beam=mask.querySelector('rect').cloneNode(false)
  beam.setAttribute('class','shine')
  beam.setAttribute('fill','url(#'+shine.id+')')
  mask.append(beam)
 })
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  poster.addEventListener('pointermove',e=>{
   if(motion.matches)return
   const r=poster.getBoundingClientRect()
   poster.style.setProperty('--dx',((e.clientX-r.left)/r.width-.5)*16+'px')
   poster.style.setProperty('--dy',((e.clientY-r.top)/r.height-.5)*10+'px')
  })
  poster.addEventListener('pointerleave',()=>{poster.style.removeProperty('--dx');poster.style.removeProperty('--dy')})
 }
}
const photos=Array.from(all('.photo')),chapters=Array.from(all('.chapter'))
const portraits=Array.from(all('.partners:not(.bench) .partner,.giving figure'))
const posterArt=q('.poster'),point=q('.point')
const clamp=n=>Math.min(1,Math.max(0,n))
function ease(n){n=clamp(n);return n*n*(3-2*n)}
let raf=0
function update(){
 raf=0
 if(!opening)return
 const h=innerHeight, y=Math.max(0,scrollY),cover=opening.offsetHeight
 const maxScroll=document.documentElement.scrollHeight-h
 const sticky=getComputedStyle(chapters[0]).position==='sticky'
 const scenes=photos.map(t=>t.getBoundingClientRect())
 const blocks=chapters.map(t=>t.getBoundingClientRect())
 const cards=portraits.map(t=>t.getBoundingClientRect())
 document.body.classList.toggle('away',y>cover*.32)
 if(motion.matches)return
 rail.style.setProperty('--read',clamp(y/Math.max(1,maxScroll)))
 if(y<cover+200){
  const p=clamp(y/cover)
  posterArt.style.setProperty('--ink',1-ease(p*2.55))
  posterArt.style.setProperty('--push',1+.18*ease(p*1.5))
  point.style.transform='rotate('+ease(p*1.85)*90+'deg)'
 }
 photos.forEach((photo,i)=>{
  const r=scenes[i]
  if(r.bottom<0||r.top>h)return
  const amount=(h-r.top)/(h+r.height)
  const enter=ease((h-r.top)/Math.min(.78*h,r.height*.92))
  const left=1-enter
  photo.style.setProperty('--travel',(amount-.5)*9+'%')
  photo.style.setProperty('--bars',left*6+'%')
  photo.style.setProperty('--sides',left*(i===3?12:7)+'%')
  photo.style.setProperty('--zoom',1.1+left*.24)
  photo.style.setProperty('--silver',left*.98)
  photo.style.setProperty('--wash',left*.32)
 })
 chapters.forEach((el,i)=>{
  const r=blocks[i]
  if(r.bottom<0||r.top>h)return
  const incoming=ease((h-r.top)/(.85*h))
  const overlap=sticky&&blocks[i+1]?ease(1-blocks[i+1].top/h):0
  el.style.opacity=String(1-overlap*.62)
  el.style.setProperty('--recede',1-overlap*.075)
  el.style.setProperty('--rise',((1-incoming)*46-overlap*42)+'px')
  el.style.setProperty('--rule',incoming)
 })
 portraits.forEach((card,i)=>{
  const r=cards[i]
  if(r.bottom<0||r.top>h+100)return
  const left=1-ease((h-r.top)/(.82*h))
  card.style.setProperty('--offset',left*(i===1&&innerWidth>760?76:24)+'px')
  card.style.setProperty('--closeup',1+left*.14)
 })
}
function request(){if(!raf)raf=requestAnimationFrame(update)}
if(opening){
 addEventListener('scroll',request,{passive:true})
 addEventListener('resize',request)
 addEventListener('pageshow',request)
 motion.addEventListener('change',()=>{rail.style.removeProperty('--read');chapters.forEach(el=>el.style.opacity='');point.style.transform='';posterArt.style.removeProperty('--ink');posterArt.style.removeProperty('--push');request()})
 update()
}

if('IntersectionObserver' in window){
 const ease='cubic-bezier(.16,.8,.2,1)'
 const show=new IntersectionObserver(rows=>rows.forEach(({target:t,isIntersecting})=>{
  if(!isIntersecting)return
  show.unobserve(t)
  if(motion.matches)return
  t.classList.add('rolling')
  if(t.querySelector('em'))return
  const photo=t.matches('.partner,figure'),delay=t.matches('.chapter p,.partner:nth-child(even),.ledger article:nth-child(even)')?90:0
  const frames=photo?[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}]:[{opacity:0,transform:'translateY(32px)'},{opacity:1,transform:'none'}]
  t.animate(frames,{duration:photo?950:720,delay,easing:ease,fill:'backwards'})
 }),{threshold:.08})
 all('.chapter h2,.chapter p,.chapter .eyebrow,.partner,.wide h2,#results h2,.ledger article,.giving>*,.local>div,.split h2,#team h2,.outro h2,.offices article,.story article,.split details').forEach(t=>show.observe(t))
 const focus=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>target.classList.toggle('in-view',isIntersecting)),{rootMargin:'-25% 0px -25% 0px'})
 all('.partner').forEach(t=>focus.observe(t))
}
