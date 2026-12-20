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
if('IntersectionObserver'in window&&!motion.matches){
 const observer=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  if(!motion.matches)target.animate([{opacity:.15,transform:'translateY(32px)'},{opacity:1,transform:'none'}],{duration:1050,easing:'cubic-bezier(.17,.8,.2,1)'})
 }),{threshold:.08})
 all('.statement,.names a,.docket,#answers h2,.outro div,.profile figure,.offices article,.compose').forEach(el=>observer.observe(el))
}
const cover=q('.opening')
if(cover&&!motion.matches){
 let frame
 function follow(){
  frame=0
  const y=Math.min(scrollY,cover.offsetHeight)
  cover.style.setProperty('--lift',y*.24+'px')
  cover.style.setProperty('--slide',y*.078+'px')
 }
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(follow)},{passive:true})
 follow()
}
