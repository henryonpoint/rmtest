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
if('IntersectionObserver'in window&&!motion.matches){
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 io.unobserve(target)
 if(!motion.matches)target.animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],{duration:820,easing:'cubic-bezier(.2,.8,.2,1)'})
 }),{threshold:.08})
 all('.pair>div,.card,.moment h2,.people h2,.end h2,.offices article,.story article p').forEach(el=>io.observe(el))
}
const hero=q('.still'),pans=all('.wide img')
if(hero||pans.length){
 let queued=false
 const sync=()=>{
  queued=false
  if(motion.matches)return
  if(hero&&scrollY<innerHeight*2){
   hero.style.transform='translateY('+scrollY*.17+'px) scale('+(1+Math.min(scrollY/innerHeight,1)*.11)+')'
  }
  for(const img of pans){
   const b=img.parentElement.getBoundingClientRect()
   if(b.top<innerHeight&&b.bottom>0)img.style.transform='translateY('+((innerHeight-b.top)/(innerHeight+b.height)-.5)*b.height*.22+'px)'
  }
 }
 function move(){if(!queued){queued=true;requestAnimationFrame(sync)}}
 addEventListener('scroll',move,{passive:true});addEventListener('resize',move);sync()
}
