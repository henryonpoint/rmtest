const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],motion=matchMedia('(prefers-reduced-motion: reduce)')
const menu=q('.menu'),nav=q('nav')
function toggle(v){menu.setAttribute('aria-expanded',v);nav.classList.toggle('open',v)}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
const drafts=['I was involved in a road collision.','I was injured at work or offshore.','I’m reaching out about a serious injury.','My family recently lost someone.','I’m not sure what type of help I need.']
const box=q('.message')
if(box){
 const initial=box.textContent
 function pick(n){
  all('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===n))
  box.textContent=drafts[n]?'Hello, '+drafts[n]+' Could we schedule a free consultation?':initial
  q('#compose').href='sms:+19362617591'+(/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(box.textContent)
  if(!motion.matches)box.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260})
 }
 all('.choices button').forEach(b=>b.onclick=()=>pick(b.getAttribute('aria-pressed')==='true'?null:b.dataset.n))
 const t=new URLSearchParams(location.search).get('topic')
 pick(/^[0-4]$/.test(t)?t:null)
}
const sequence=q('.sequence'),frame=q('.frame')
if(frame){
 const shapes=all('#type polygon').map((el,i)=>({
  el,from:el.getAttribute('points').split(/[, ]/).map(Number),
  to:i?[.624,0,1,0,1,.248,1,.248,1,.371,1,.371,1,.617,1,.617,1,.752,1,.752,1,1,.624,1]:[0,0,.17,0,.211,0,.235,0,.418,0,.444,0,.48,0,.625,0,.625,1,.36,1,.319,1,.285,1,0,1]
 }))
 const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 let pending=0,previous=-1
 function update(){
  pending=0
  const distance=sequence.offsetHeight-frame.offsetHeight
  const t=distance>0?Math.max(0,Math.min(1,-sequence.getBoundingClientRect().top/distance)):0
  if(t===previous)return
  previous=t
  const p=ease(t*1.18)
  frame.style.setProperty('--p',p)
  frame.style.setProperty('--fade',1-ease(t*4))
  frame.style.setProperty('--in',ease((t-.66)*3.4))
  frame.classList.toggle('open',t>.38)
  q('.lead').inert=q('.rail').inert=t>.38
  q('.credits a').tabIndex=t>.7||!distance?0:-1
  for(const {el,from,to} of shapes)el.setAttribute('points',from.map((v,i)=>v+(to[i]-v)*p).join(' '))
 }
 function request(){if(!pending)pending=requestAnimationFrame(update)}
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request);addEventListener('pageshow',request);motion.addEventListener('change',request);update()
}
if('IntersectionObserver'in window&&!motion.matches){
 const observer=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  if(!motion.matches)target.animate([{opacity:.1,translate:'0 42px'},{opacity:1,translate:'0 0'}],{duration:880,easing:'cubic-bezier(.17,.8,.2,1)'})
 }),{threshold:.12})
 all('.manifest p,.aside,.split>div,.portrait,.titles h2,.closing h2,.story article p,.offices article,.compose').forEach(el=>observer.observe(el))
}
