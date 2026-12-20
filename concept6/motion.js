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
const poster=q('.poster'),scene=q('.scene img')
if(poster){
 let handle=0,x=0,target=0
 function update(){
  handle=0
  if(motion.matches)return
  x+=(target-x)*.09
  const p=Math.min(1,scrollY/poster.offsetHeight)
  poster.style.setProperty('--shift',p*poster.offsetHeight*.17+'px')
  poster.style.setProperty('--pan',x+'px')
  poster.style.setProperty('--zoom',1+p*.08)
  const rect=scene.parentElement.getBoundingClientRect()
  if(rect.top<innerHeight&&rect.bottom>0)scene.style.transform='translateY('+((innerHeight-rect.top)/(innerHeight+rect.height)-.5)*rect.height*.22+'px)'
  if(Math.abs(x-target)>.1)request()
 }
 function request(){if(!handle&&!motion.matches)handle=requestAnimationFrame(update)}
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request)
 poster.onpointermove=e=>{if(e.pointerType==='mouse'&&innerWidth>760){target=(e.clientX/innerWidth-.5)*26;request()}}
 poster.onpointerleave=()=>{target=0;request()}
 motion.onchange=()=>{poster.removeAttribute('style');scene.removeAttribute('style');request()};request()
}
if('IntersectionObserver' in window&&!motion.matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 observer.unobserve(target)
 if(!motion.matches)target.animate([{opacity:0,translate:'0 40px'},{opacity:1,translate:'0 0'}],{duration:750,easing:'cubic-bezier(.2,.8,.22,1)'})
 }),{threshold:.1})
 all('.intro,.card,.end h2,.scene h2,.profile figure,.story p,.compose,.offices article').forEach(x=>observer.observe(x))
}
