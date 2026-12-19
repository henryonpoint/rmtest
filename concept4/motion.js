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
const waves=q('.ripple')
if(waves){
 const photo=q('.portrait img')
 waves.innerHTML='<svg viewBox="0 0 1400 740" preserveAspectRatio="none">'+Array.from({length:27},(_,i)=>'<path opacity="'+(.08+i*.008)+'" d="M-50 '+(630+i*6)+' C600 '+(920-i*7)+' 650 '+(125-i*11)+' 1450 '+(200+i*13)+'"/>').join('')+'</svg>'
 const ribbon=q('.ripple svg')
 let tx=0,ty=0,x=0,y=0,frame=0
 function draw(){
  frame=0
  if(motion.matches)return
  x+=(tx-x)*.075;y+=(ty-y)*.075
  const p=Math.min(1,scrollY/innerHeight)
  ribbon.style.transform='translate3d('+x*21+'px,'+(y*30-p*62)+'px,0) rotate('+x*4+'deg) scale(1.15)'
  photo.style.setProperty('--drift',Math.min(2.3,p*4+y*.7)+'%')
  if(Math.abs(tx-x)+Math.abs(ty-y)>.002)queue()
 }
 function queue(){if(!frame&&!motion.matches)frame=requestAnimationFrame(draw)}
 window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;queue()}},{passive:true})
 window.addEventListener('scroll',queue,{passive:true})
 queue()
}
if('IntersectionObserver'in window&&!motion.matches){
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 io.unobserve(target)
 if(!motion.matches)target.animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],{duration:820,easing:'cubic-bezier(.2,.8,.2,1)'})
 }),{threshold:.08})
 all('.pair>div,.card,.moment h2,.people h2,.end h2,.offices article,.story article p').forEach(el=>io.observe(el))
}
