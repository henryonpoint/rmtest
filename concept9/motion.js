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
const opening=q('.opening')
const photos=all('.photo'),chapters=all('.chapter')
let raf=0
function update(){
 raf=0
 if(!opening)return
 const h=innerHeight, y=scrollY
 document.body.classList.toggle('away',y>opening.offsetHeight*.32)
 if(motion.matches)return
 if(y<opening.offsetHeight+160){
  const progress=Math.min(1,Math.max(0,y/opening.offsetHeight))
  all('.drift').forEach((el,i)=>el.setAttribute('transform','translate(0 '+progress*(i?16:12)+')'))
  q('.point').style.transform='rotate('+progress*90+'deg)'
 }
 photos.forEach(photo=>{
  const rect=photo.getBoundingClientRect()
  if(rect.bottom<0||rect.top>h)return
  const amount=(h-rect.top)/(h+rect.height)
  photo.style.setProperty('--travel',(amount-.5)*10+'%')
 })
 chapters.forEach((el,i)=>{
  if(!chapters[i+1])return
  const overlap=Math.min(1,Math.max(0,1-chapters[i+1].getBoundingClientRect().top/h))
  el.style.opacity=String(1-overlap*.7)
 })
}
function request(){if(!raf)raf=requestAnimationFrame(update)}
if(opening){
 addEventListener('scroll',request,{passive:true})
 addEventListener('resize',request)
 addEventListener('pageshow',request)
 motion.addEventListener('change',()=>{chapters.forEach(el=>el.style.opacity='');all('.drift').forEach(el=>el.removeAttribute('transform'));request()})
 update()
}
if('IntersectionObserver'in window&&!motion.matches){
 const observer=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  if(motion.matches)return
  const isPic=target.matches('figure,.partner')
  target.animate(isPic?[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}]:[{opacity:0,transform:'translateY(45px)'},{opacity:1,transform:'none'}],{duration:isPic?1100:830,delay:target.matches('p,.partner+.partner')?105:0,easing:'cubic-bezier(.16,.8,.2,1)',fill:'backwards'})
 }),{threshold:.1})
 all('.chapter h2,.chapter p,.chapter .eyebrow,.partner,.wide h2,.ledger article,.giving>div,.local>div,.split h2,#team h2,.outro h2,.offices article').forEach(el=>observer.observe(el))
}
