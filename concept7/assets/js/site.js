/* Roberts Markland LLP | Concept 7 "Reel" | vanilla JS, no dependencies */
(function(){
  'use strict';
  var doc=document.documentElement, body=document.body;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W=innerWidth, H=innerHeight;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function seg(p,a,b){return clamp((p-a)/(b-a),0,1)}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function easeOut(t){return 1-Math.pow(1-t,3)}
  function setv(el,k,v){el.style.setProperty(k,v)}
  var mobile=function(){return W<=760};

  /* ---------- Header, menu ---------- */
  var head=document.querySelector('.site-head');
  var menuBtn=document.querySelector('.menu-btn');
  if(menuBtn){
    menuBtn.addEventListener('click',function(){
      var open=!body.classList.contains('menu-open');
      body.classList.toggle('menu-open',open);
      menuBtn.setAttribute('aria-expanded',open);
      menuBtn.querySelector('.t').textContent=open?'Close':'Menu';
      document.getElementById('menu').setAttribute('aria-hidden',!open);
      if(open){var f=document.querySelector('#menu a');f&&f.focus()}
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&body.classList.contains('menu-open')){menuBtn.click();menuBtn.focus()}
    });
    document.querySelectorAll('#menu a').forEach(function(a){a.addEventListener('click',function(){if(body.classList.contains('menu-open'))menuBtn.click()})});
  }

  /* ---------- Fit giant words to their frame ---------- */
  var fits=[].slice.call(document.querySelectorAll('[data-fit]'));
  var meas=document.createElement('span');
  meas.setAttribute('aria-hidden','true');
  meas.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-size:100px;line-height:1;pointer-events:none';
  function lineTexts(box){
    var els=[].slice.call(box.querySelectorAll('.ln,.c'));
    if(!els.length)return [box.textContent.trim()];
    var stacked=getComputedStyle(els[0]).display==='block';
    var lines=[];
    els.forEach(function(l){
      var kids=[].slice.call(l.children);
      if(kids.length&&getComputedStyle(kids[0]).display==='block'){kids.forEach(function(k){lines.push(k.textContent.trim())})}
      else lines.push(l.textContent.replace(/\s+/g,' ').trim());
    });
    return stacked?lines:[lines.join(' ')];
  }
  function fitAll(){
    if(!meas.parentNode)body.appendChild(meas);
    fits.forEach(function(el){
      var box=el.querySelector('.fitbox')||el;
      var fw=parseFloat(el.getAttribute('data-fw')||'.9');
      var fh=parseFloat(el.getAttribute('data-fh')||'.7');
      var mfw=el.getAttribute('data-mfw'); if(mobile()&&mfw)fw=parseFloat(mfw);
      var mfh=el.getAttribute('data-mfh'); if(mobile()&&mfh)fh=parseFloat(mfh);
      var ref=el.getAttribute('data-ref')==='parent'?el.parentElement:el;
      var cs=getComputedStyle(ref), es=getComputedStyle(el);
      var cw=ref.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
      meas.style.fontFamily=es.fontFamily;meas.style.fontWeight=es.fontWeight;
      meas.style.letterSpacing=(parseFloat(es.letterSpacing)/parseFloat(es.fontSize)*100||0)+'px';
      meas.style.textTransform=es.textTransform;
      var lines=lineTexts(box),w=1;
      lines.forEach(function(t){meas.textContent=t;w=Math.max(w,meas.getBoundingClientRect().width)});
      var lhr=parseFloat(es.lineHeight)/parseFloat(es.fontSize); if(!lhr||isNaN(lhr))lhr=1;
      var h=lines.length*100*lhr;
      var fs=Math.min(100*cw*fw/w,100*H*fh/h);
      var max=parseFloat(el.getAttribute('data-max')||'0'); if(max)fs=Math.min(fs,max);
      el.style.fontSize=Math.floor(fs)+'px';
    });
  }

  /* ---------- Scenes (pinned, scroll-scrubbed) ---------- */
  var scenes=[].slice.call(document.querySelectorAll('.scene'));
  function progress(el){
    var r=el.getBoundingClientRect(), span=r.height-H;
    if(span<=0)return r.top<0?1:0;
    return clamp(-r.top/span,0,1);
  }
  var handlers={
    hero:function(el,p){
      var lbmax=mobile()?Math.round(H*.05):Math.min(Math.round(H*.09),84);
      var lb=Math.round(lbmax*ease(seg(p,0,.14)));
      setv(el,'--lb',lb+'px');setv(el,'--lbpx',lb+'px');
      setv(el,'--intro',(1-seg(p,.02,.15)).toFixed(3));
      setv(el,'--metao',seg(p,.1,.22).toFixed(3));
      setv(el,'--wordo',ease(seg(p,.06,.3)).toFixed(3));
      setv(el,'--shade',(.18+.82*ease(seg(p,.16,.5))).toFixed(3));
      setv(el,'--cam',(1.14-.14*easeOut(seg(p,0,.55))).toFixed(4));
      var pan=ease(seg(p,.45,1));
      setv(el,'--wpy',((mobile()?20:30)-(mobile()?14:22)*pan).toFixed(2)+'%');
      var s=ease(seg(p,.52,.82));
      setv(el,'--ws',(1-.16*s).toFixed(4));
      setv(el,'--wy',(-(mobile()?.1:.09)*H*s).toFixed(1)+'px');
      setv(el,'--outro',ease(seg(p,.6,.82)).toFixed(3));
    },
    record:function(el,p){
      var lbmax=mobile()?Math.round(H*.05):Math.min(Math.round(H*.09),84);
      var lb=Math.round(lbmax*ease(seg(p,0,.1)));
      setv(el,'--lb',lb+'px');setv(el,'--lbpx',lb+'px');
      setv(el,'--heado',(1-seg(p,.26,.36)).toFixed(3));
      setv(el,'--npx',(10+60*seg(p,0,.34)).toFixed(2)+'%');
      var z=ease(seg(p,.3,.58));
      var ns=(.86+.14*easeOut(seg(p,0,.26)))*Math.pow(16,z);
      setv(el,'--ns',ns.toFixed(4));
      setv(el,'--numo',(1-ease(seg(p,.4,.52))).toFixed(3));
      setv(el,'--painto',ease(seg(p,.34,.52)).toFixed(3));
      setv(el,'--paints',(1.3-.22*easeOut(seg(p,.4,1))).toFixed(4));
      setv(el,'--capo',ease(seg(p,.64,.8)).toFixed(3));
    },
    strip:function(el,p){
      if(mobile()||reduce)return;
      var track=el.querySelector('.track');
      var dist=track.scrollWidth-W;
      setv(el,'--tx',(-dist*ease(p)).toFixed(1)+'px');
    },
    statement:function(el,p){
      var ws=el._w||(el._w=[].slice.call(el.querySelectorAll('.w')));
      var n=Math.round(seg(p,.06,.68)*ws.length);
      for(var i=0;i<ws.length;i++)ws[i].classList.toggle('on',i<n);
    },
    offices:function(el,p){
      setv(el,'--cx',(8+84*seg(p,0,1)).toFixed(2)+'%');
      var lis=el.querySelectorAll('.addr li');
      var k=p<.34?0:p<.67?1:2;
      lis.forEach(function(li,i){li.classList.toggle('on',i<=k)});
    },
    bio:function(el,p){
      setv(el,'--tago',(1-seg(p,.05,.18)).toFixed(3));
      setv(el,'--ws',(1+.05*ease(seg(p,0,.5))).toFixed(4));
      setv(el,'--photoo',ease(seg(p,.14,.46)).toFixed(3));
      setv(el,'--wordo',(1-seg(p,.4,.56)).toFixed(3));
      setv(el,'--capo',ease(seg(p,.52,.74)).toFixed(3));
    },
    contact:function(el,p){
      setv(el,'--tago',(1-seg(p,.05,.2)).toFixed(3));
      setv(el,'--cpx',(15+55*seg(p,0,.5)).toFixed(2)+'%');
      setv(el,'--ws',(1+.08*ease(seg(p,.1,.55))).toFixed(4));
      setv(el,'--photoo',ease(seg(p,.25,.55)).toFixed(3));
      setv(el,'--ps',(1.12-.1*easeOut(seg(p,.25,1))).toFixed(4));
      setv(el,'--wordo',(1-seg(p,.45,.6)).toFixed(3));
      setv(el,'--capo',ease(seg(p,.56,.78)).toFixed(3));
    }
  };

  /* Split statement text into words */
  document.querySelectorAll('[data-words]').forEach(function(el){
    var out=[];
    el.childNodes.forEach(function(n){
      var acc=n.nodeType===1&&n.classList.contains('acc');
      var txt=n.textContent;
      txt.split(/(\s+)/).forEach(function(t){
        if(!t)return;
        if(/^\s+$/.test(t)){out.push(' ');return}
        out.push('<span class="w'+(acc?' acc':'')+'">'+t+'</span>');
      });
    });
    el.innerHTML=out.join('');
  });

  /* Dive origin for the $81M zoom: centre of the "1" stem */
  function setDive(){
    document.querySelectorAll('.record .num').forEach(function(num){
      var d=num.querySelector('.dive'); if(!d)return;
      var x=d.offsetLeft-(d.offsetParent===num?0:num.offsetLeft)+d.offsetWidth*.56;
      setv(num,'--nox',x.toFixed(1)+'px');
    });
  }

  /* Parallax helpers (image inside letters drifts as it crosses the screen) */
  var drifts=[].slice.call(document.querySelectorAll('[data-drift]'));
  function driftAll(){
    drifts.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.bottom<-200||r.top>H+200)return;
      var t=clamp((H-r.top)/(H+r.height),0,1);
      var a=parseFloat(el.getAttribute('data-drift-a')||'10'),b=parseFloat(el.getAttribute('data-drift-b')||'60');
      setv(el,el.getAttribute('data-drift')||'--py',(a+(b-a)*t).toFixed(2)+'%');
    });
    document.querySelectorAll('[data-shift]').forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.bottom<-200||r.top>H+200)return;
      var t=clamp((H-r.top)/(H+r.height),0,1)-.5;
      setv(el,el.getAttribute('data-shift'),(t*parseFloat(el.getAttribute('data-shift-amt')||'80')).toFixed(1)+'px');
    });
  }

  /* Type bands */
  var bands=[].slice.call(document.querySelectorAll('.band'));
  function bandAll(){
    bands.forEach(function(b,i){
      var r=b.getBoundingClientRect();
      if(r.bottom<-100||r.top>H+100)return;
      var t=(H-r.top)/(H+r.height);
      var half=b.scrollWidth/2;
      var x=i%2===0?-t*half*.5:-half*.5+t*half*.5;
      b.style.transform='translate3d('+x.toFixed(1)+'px,0,0)';
    });
  }

  /* Chapter slate */
  var slate=document.querySelector('.slate');
  var chapters=[].slice.call(document.querySelectorAll('[data-chapter]'));
  var lastCh='';
  function slateUpdate(){
    if(!slate)return;
    var max=doc.scrollHeight-H;
    setv(slate,'--prog',(max>0?scrollY/max:0).toFixed(4));
    var cur=null;
    for(var i=0;i<chapters.length;i++){if(chapters[i].getBoundingClientRect().top<H*.5)cur=chapters[i]}
    var c=cur?cur.getAttribute('data-chapter'):'';
    if(c!==lastCh){
      lastCh=c;var parts=c.split('|');
      slate.querySelector('b').textContent=parts[0]||'';
      slate.querySelector('em').textContent=parts[1]||'';
      slate.style.opacity=c?1:0;
    }
  }

  /* Dock + header state */
  var dock=document.querySelector('.dock');
  function chrome(){
    if(head)head.classList.toggle('solid',scrollY>H*.6||!document.querySelector('.scene:first-of-type, .hero'));
    if(dock)dock.classList.toggle('show',mobile()||scrollY>H*.5);
  }

  var ticking=false;
  function frame(){
    ticking=false;
    chrome();slateUpdate();
    if(reduce)return;
    scenes.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.bottom<-H||r.top>H*2)return;
      var h=handlers[el.getAttribute('data-scene')];
      if(h)h(el,progress(el));
    });
    driftAll();bandAll();
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',req,{passive:true});
  addEventListener('resize',function(){W=innerWidth;H=innerHeight;fitAll();setDive();req()});

  /* Reveal on enter */
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
    document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
  }else{document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in')})}

  /* Reduced motion: set calm static end states */
  if(reduce){
    document.querySelectorAll('.statement .w').forEach(function(w){w.classList.add('on')});
  }

  function boot(){fitAll();setDive();frame();body.classList.add('ready')}
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(boot)}else{boot()}
  boot();

  /* ---------- "What happened?" picker ---------- */
  var TOPICS={
    crash:{label:'Car or truck crash',sms:'a car or truck crash'},
    work:{label:'Hurt at work',sms:'getting hurt at work'},
    offshore:{label:'Offshore',sms:'an offshore injury'},
    death:{label:'Lost a loved one',sms:'losing a loved one'},
    property:{label:'Unsafe property',sms:'an injury on unsafe property'},
    product:{label:'Defective product',sms:'a defective product'},
    other:{label:'Something else',sms:'something that happened'}
  };
  var TEXT='+17138437021';
  document.querySelectorAll('[data-picker]').forEach(function(pk){
    var out=pk.querySelector('.pick-out');
    var base=pk.getAttribute('data-contact')||'contact/';
    pk.querySelectorAll('.chip').forEach(function(ch){
      ch.addEventListener('click',function(){
        pk.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed','false')});
        ch.setAttribute('aria-pressed','true');
        var k=ch.getAttribute('data-topic'),t=TOPICS[k];
        var bodyTxt='Hello Roberts Markland, I would like a free consultation about '+t.sms+'.';
        out.querySelector('.sel').textContent=t.label+'. Choose how you would like to reach us.';
        var sms=out.querySelector('.go-sms'),msg=out.querySelector('.go-msg');
        sms.href='sms:'+TEXT+'?&body='+encodeURIComponent(bodyTxt);
        msg.href=base+'?topic='+k+'#form';
        out.querySelector('.btns').hidden=false;
      });
    });
  });

  /* ---------- Contact form ---------- */
  var form=document.getElementById('consult');
  if(form){
    var sel=form.querySelector('#f-topic');
    var q=new URLSearchParams(location.search).get('topic');
    if(q&&sel.querySelector('option[value="'+q+'"]'))sel.value=q;
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(!form.checkValidity()){form.reportValidity();return}
      form.hidden=true;
      var c=document.getElementById('confirm');
      c.classList.add('show');c.setAttribute('tabindex','-1');c.focus();
    });
  }
})();
