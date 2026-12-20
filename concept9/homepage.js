const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],motion=matchMedia('(prefers-reduced-motion: reduce)')
const menu=q('.menu'),panel=q('dialog')
menu.onclick=()=>{panel.showModal();menu.setAttribute('aria-expanded','true')}
q('.close').onclick=()=>panel.close()
panel.onclose=()=>menu.setAttribute('aria-expanded','false')
panel.onclick=e=>{if(e.target.closest('a'))panel.close()}

const poster=q('.poster'), rail=q('.readline'), opening=q('.opening')
const limit=n=>Math.max(0,Math.min(n,1))
let frame=0
function paint(){
 frame=0
 const y=Math.max(0,scrollY), height=opening.offsetHeight
 const length=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 const away=document.body.classList.contains('away')
 document.body.classList.toggle('away',y>height*(away ? .32 : .48))
 const t=limit(y/(.58*height))
 poster.style.setProperty('--ink',motion.matches?1:1-t*t*(3-2*t))
 rail.style.setProperty('--read',motion.matches?0:limit(y/length))
}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
addEventListener('pageshow',schedule)
paint()

// Observe the still frames, not the moving photographs. Each entrance runs once.
if('IntersectionObserver' in window){
 const scenes=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting,intersectionRatio} of entries){
   if(!isIntersecting||intersectionRatio<.16)continue
   scenes.unobserve(target)
   const img=target.querySelector('img')
   const start=()=>target.classList.add('settled')
   if(img.complete)start()
   else{
    img.addEventListener('load',start,{once:true})
    img.addEventListener('error',start,{once:true})
   }
  }
 },{threshold:.16})
 const headings=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue
   headings.unobserve(target)
   if(!motion.matches)target.classList.add('enter')
  }
 },{rootMargin:'0px 0px -6% 0px'})
 if(!motion.matches){
  all('.chapter .photo,.wide .photo,.giving figure').forEach(f=>{
   f.classList.add('framed')
   scenes.observe(f)
  })
  all('.chapter h2,.split h2,#results h2,#team h2,.ledger article,.partners:not(.bench) .partner').forEach(el=>headings.observe(el))
 }
 motion.addEventListener('change',()=>{
  if(motion.matches){
   scenes.disconnect()
   headings.disconnect()
   all('.framed,.enter').forEach(t=>t.classList.remove('framed','enter'))
  }
  paint()
 })
}
