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
const reel=q('.reel'),letters=q('.type'),cover=q('.cover'),still=q('.reveal'),portrait=q('.reveal img'),tag=q('.reveal p')
const clamp=v=>Math.max(0,Math.min(v,1))
const ease=v=>v*v*(3-2*v)
let frame=0
function render(){
 frame=0
 if(reel){
  const range=reel.offsetHeight-q('.screen').offsetHeight
  const p=range>0?clamp(-reel.getBoundingClientRect().top/range):0
  const t=ease(clamp(p/.85))
  const blend=ease(clamp((p-.13)/.54))
  letters.style.transform='scale('+(1+t*t*4)+')'
  cover.style.opacity=1-blend
  cover.inert=blend>.65
  still.style.opacity=range>0?blend:1
  portrait.style.transform='scale('+(range>0?1.16-.16*ease(p):1)+')'
  tag.style.opacity=range>0?ease(clamp((p-.58)/.33)):1
  tag.style.translate='0 '+(range>0?(1-p)*60:0)+'px'
 }
 if(!motion.matches)for(const word of all('.word')){
  const b=word.getBoundingClientRect()
  if(b.top<innerHeight&&b.bottom>0)word.style.backgroundPositionY=(17+32*(innerHeight-b.top)/(b.height+innerHeight))+'%'
 }
}
function queue(){if(!frame)frame=requestAnimationFrame(render)}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('pageshow',queue);motion.addEventListener('change',queue);render()
if('IntersectionObserver'in window&&!motion.matches){
 const observer=new IntersectionObserver(list=>list.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  if(!motion.matches)target.animate([{opacity:.1,translate:'0 35px'},{opacity:1,translate:'0 0'}],{duration:850,easing:'cubic-bezier(.17,.8,.2,1)'})
 }),{threshold:.1})
 all('.split>div,.titles,.portrait,.closing h2,.story article p,.offices article,.compose').forEach(el=>observer.observe(el))
}
