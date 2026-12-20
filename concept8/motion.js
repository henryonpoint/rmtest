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
  q('#compose').href='sms:+19362617591'+(/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(box.textContent)
  if(!motion.matches)box.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260})
 }
 all('.choices button').forEach(b=>b.onclick=()=>pick(b.getAttribute('aria-pressed')==='true'?null:b.dataset.n))
 const t=new URLSearchParams(location.search).get('topic')
 pick(/^[0-4]$/.test(t)?t:null)
}
const still=q('.scene img'),hero=q('.opening'),canvas=q('canvas')
if(hero){
 const context=canvas.getContext('2d')
 const dust=Array.from({length:95},()=>({x:Math.random(),y:Math.random(),speed:Math.random()*.022+.003,r:Math.random()*1.5+.3,phase:Math.random()*Math.PI*2}))
 let width,height,raf=0,start=performance.now()
 function resize(){
  width=canvas.width=hero.clientWidth
  height=canvas.height=hero.clientHeight
  request()
 }
 function request(){if(!raf&&!motion.matches)raf=requestAnimationFrame(draw)}
 function draw(now){
  raf=0
  if(motion.matches)return
  const seconds=Math.min(4.9,(now-start)/1000)
  const offset=Math.min(height,scrollY)
  q('.portraits').style.setProperty('--y',offset*.105+'px')
  const b=still.parentElement.getBoundingClientRect()
  still.style.setProperty('--drift',Math.max(-6,Math.min(6,12*((innerHeight-b.top)/(innerHeight+b.height)-.5)))+'%')
  if(offset>=height)return
  context.clearRect(0,0,width,height)
  context.fillStyle='#f7c182'
  for(const d of dust){
   const x=d.x*width+Math.sin(d.phase+seconds*.4)*13
   const y=((1+d.y-seconds*d.speed)%1)*height-offset*d.r*.12
   context.globalAlpha=(.13+.115*Math.cos(d.phase+seconds*.85))*Math.min(1,seconds)
   context.beginPath();context.arc(x,y,d.r,0,Math.PI*2);context.fill()
  }
  if(seconds<4.9)request()
 }
 addEventListener('resize',resize);addEventListener('scroll',request,{passive:true});motion.addEventListener('change',resize);resize()
}
if('IntersectionObserver'in window&&!motion.matches){
 const observer=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  if(!motion.matches)target.animate([{opacity:.15,transform:'translateY(32px)'},{opacity:1,transform:'none'}],{duration:1050,easing:'cubic-bezier(.17,.8,.2,1)'})
 }),{threshold:.08})
 all('.statement,.names a,.docket,#answers h2,.outro div,.profile figure,.offices article,.compose').forEach(el=>observer.observe(el))
}
