/* Roberts Markland LLP | Concept 7 "Reel" v8 | vanilla JS, no dependencies */
(function(){
  'use strict';
  var doc=document.documentElement, body=document.body;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(pointer: fine)').matches;
  var W=innerWidth, H=innerHeight;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function seg(p,a,b){return clamp((p-a)/(b-a),0,1)}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function easeOut(t){return 1-Math.pow(1-t,3)}
  function setv(el,k,v){el.style.setProperty(k,v)}
  function mobile(){return W<=760}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}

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
    $$('#menu a').forEach(function(a){a.addEventListener('click',function(){if(body.classList.contains('menu-open'))menuBtn.click()})});
  }

  /* ---------- Knockout words: split into letters, clone a brass outline layer ---------- */
  var kos=$$('[data-ko]');
  kos.forEach(function(ko){
    var mask=ko.querySelector('.ko-mask');
    var i=0;
    $$('.ln',mask).forEach(function(ln){
      var t=ln.textContent;ln.textContent='';
      for(var k=0;k<t.length;k++){
        var c=t.charAt(k),s=document.createElement('span');
        s.className='ch';s.textContent=c===' '?'\u00a0':c;s.style.setProperty('--i',i++);
        ln.appendChild(s);
      }
    });
    var art=mask.cloneNode(true);
    art.classList.remove('ko-mask');art.classList.add('ko-art');
    art.setAttribute('aria-hidden','true');
    ko.parentNode.insertBefore(art,ko.nextSibling);
    ko._mask=mask;ko._art=art;
  });

  /* ---------- Fit giant words ---------- */
  var meas=document.createElement('span');
  meas.setAttribute('aria-hidden','true');
  meas.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-size:100px;line-height:1;pointer-events:none';
  function textW(el,t){
    var es=getComputedStyle(el);
    meas.style.fontFamily=es.fontFamily;meas.style.fontWeight=es.fontWeight;meas.style.textTransform=es.textTransform;
    meas.style.letterSpacing=(parseFloat(es.letterSpacing)/parseFloat(es.fontSize)*100||0)+'px';
    meas.textContent=t;return meas.getBoundingClientRect().width;
  }
  function attr(el,k,mk,d){var v=mobile()&&el.getAttribute(mk)!=null?el.getAttribute(mk):el.getAttribute(k);return v==null?d:v}
  function fitKo(ko){
    var mask=ko._mask,word=mask.querySelector('.ko-word');
    var lines=$$('.ln',mask),artLines=$$('.ln',ko._art);
    var rot=mobile()&&ko.getAttribute('data-mrot')==='1';
    var st0=ko.closest('.stage');if(st0)st0.classList.toggle('rot',rot);
    var cs=getComputedStyle(mask);
    var cw=mask.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    var ch=mask.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    if(rot){var tmp=cw;cw=ch;ch=tmp}
    var fw=parseFloat(attr(ko,'data-fw','data-mfw','.94'));
    var fh=parseFloat(attr(ko,'data-fh','data-mfh','.8'));
    if(!mobile()&&W<1200&&ko.getAttribute('data-tfh'))fh=parseFloat(ko.getAttribute('data-tfh'));
    var per=attr(ko,'data-per','data-mper','0')==='1';
    var lh=parseFloat(getComputedStyle(word).lineHeight)/parseFloat(getComputedStyle(word).fontSize)||.86;
    var join=ko.getAttribute('data-join')==='d'&&!mobile();
    word.classList.toggle('joined',join);ko._art.querySelector('.ko-word').classList.toggle('joined',join);
    var ws=lines.map(function(l){return textW(word,l.textContent)+8});
    if(join){var sum=ws.reduce(function(a,b){return a+b},0);ws=ws.map(function(){return sum})}
    var sizes;
    if(per){
      sizes=ws.map(function(w){return 100*cw*fw/w});
      var tot=sizes.reduce(function(a,b){return a+b*lh},0);
      var lim=ch*fh; if(tot>lim){var r=lim/tot;sizes=sizes.map(function(s){return s*r})}
    }else{
      var mw=Math.max.apply(null,ws);
      var s=Math.min(100*cw*fw/mw,ch*fh/((join?1:lines.length)*lh));
      sizes=ws.map(function(){return s});
    }
    var max=parseFloat(ko.getAttribute('data-max')||'0');
    lines.forEach(function(l,k){
      var fs=Math.floor(max?Math.min(sizes[k],max):sizes[k])+'px';
      l.style.fontSize=fs;if(artLines[k])artLines[k].style.fontSize=fs;
    });
    word.style.fontSize=artLines.length?lines[0].style.fontSize:'';
    ko._art.querySelector('.ko-word').style.fontSize=word.style.fontSize;
  }
  /* Simple fitted words (background-clip type) */
  var fits=$$('[data-fit]');
  function fitSimple(el){
    var box=el.querySelector('.fitbox')||el;
    var fw=parseFloat(attr(el,'data-fw','data-mfw','.9'));
    var fh=parseFloat(attr(el,'data-fh','data-mfh','.7'));
    var ref=el.getAttribute('data-ref')==='parent'?el.parentElement:el;
    var cs=getComputedStyle(ref);
    var cw=ref.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    var els=$$('.c',box),lines=[];
    if(!els.length)lines=[box.textContent.trim()];
    els.forEach(function(l){
      var kids=[].slice.call(l.children);
      if(kids.length&&getComputedStyle(kids[0]).display==='block'){kids.forEach(function(k){lines.push(k.textContent.trim())})}
      else lines.push(l.textContent.replace(/\s+/g,' ').trim());
    });
    var w=1;lines.forEach(function(t){w=Math.max(w,textW(el,t))});
    var es=getComputedStyle(el),lhr=parseFloat(es.lineHeight)/parseFloat(es.fontSize)||1;
    var fs=Math.min(100*cw*fw/w,100*H*fh/(lines.length*100*lhr));
    el.style.fontSize=Math.floor(fs)+'px';
  }

  /* Layout measurements that depend on the fitted letters */
  function offs(el,anc){var x=0,y=0;while(el&&el!==anc){x+=el.offsetLeft;y+=el.offsetTop;el=el.offsetParent}return {x:x,y:y}}
  function layout(){
    kos.forEach(function(ko){
      var st=ko.closest('.stage'),mask=ko._mask;if(!st)return;
      var lines=$$('.ln',mask);
      /* dive origin: inside the stem of a chosen letter */
      var dv=ko.getAttribute('data-dive');
      if(dv&&st.classList.contains('rot')){
        var pr=dv.split('|'),tg=null;
        $$('.ch',mask).forEach(function(c){if(!tg&&c.textContent.toUpperCase()===pr[0])tg=c});
        if(tg){
          var ln=tg.parentNode,lr=ln.getBoundingClientRect(),mr=mask.getBoundingClientRect(),sc=mr.width/mask.offsetWidth||1;
          var f=(tg.offsetLeft+tg.offsetWidth*parseFloat(pr[1]||'.5'))/ln.offsetWidth;
          setv(st,'--mox',((lr.left+lr.width/2-mr.left)/sc).toFixed(1)+'px');
          setv(st,'--moy',((lr.bottom-f*lr.height-mr.top)/sc).toFixed(1)+'px');
          var l0r=$$('.ln',mask)[0].getBoundingClientRect();
          setv(st,'--rule-x',((l0r.right-mr.left)/sc+4).toFixed(1)+'px');
          setv(st,'--rule-t',((l0r.top-mr.top)/sc).toFixed(1)+'px');
          setv(st,'--rule-h',(l0r.height/sc).toFixed(1)+'px');
        }
        return;
      }
      if(dv){
        var parts=dv.split('|'),target=null;
        $$('.ch',mask).forEach(function(c){if(!target&&c.textContent.toUpperCase()===parts[0])target=c});
        if(target){
          var o=offs(target,mask),fx=parseFloat(parts[1]||'.5');
          setv(st,'--mox',(o.x+target.offsetWidth*fx).toFixed(1)+'px');
          setv(st,'--moy',(o.y+target.offsetHeight*.5).toFixed(1)+'px');
        }
      }
      if(!lines.length)return;
      var l0=offs(lines[0],mask),last=lines[lines.length-1],lL=offs(last,mask);
      var fs0=parseFloat(lines[0].style.fontSize)||100;
      /* the hairline sits on the first line's baseline */
      var base=l0.y+lines[0].offsetHeight-(parseFloat(getComputedStyle(lines[0]).lineHeight)*.075);
      setv(st,'--rule-y',(base+Math.max(4,fs0*.03)).toFixed(1)+'px');
      setv(st,'--word-bottom',(lL.y+last.offsetHeight).toFixed(1)+'px');
      setv(st,'--word-top',l0.y.toFixed(1)+'px');
      /* hero: title-card columns either side of the first (short) line, or stacked below */
      if(st.querySelector('.hx-r')){
        var chs=$$('.ch',lines[0]),c0=chs[0],cl=chs[chs.length-1];
        var left=offs(c0,mask).x,right=offs(cl,mask).x+cl.offsetWidth;
        var padPx=Math.min(64,Math.max(20,W*.042)),gap=Math.max(28,W*.026);
        var stack=W<1200||(left-padPx-gap)<230;
        st.classList.toggle('stack',stack);
        if(stack){
          setv(st,'--ui-top',(lL.y+last.offsetHeight+(mobile()?22:30)).toFixed(1)+'px');
        }else{
          setv(st,'--l-w',(left-padPx-gap).toFixed(1)+'px');
          setv(st,'--r-x',(right+gap).toFixed(1)+'px');
          setv(st,'--ui-top',(l0.y).toFixed(1)+'px');
          setv(st,'--ui-h',(lines[0].offsetHeight).toFixed(1)+'px');
        }
      }
      /* record: geometry for the shrink to the left column */
      if(st.closest('.record')){
        var word=mask.querySelector('.ko-word');
        st._ww=word.offsetWidth;st._wh=word.offsetHeight;
      }
    });
  }
  function fitAll(){
    if(!meas.parentNode)body.appendChild(meas);
    kos.forEach(fitKo);fits.forEach(fitSimple);layout();
  }

  /* ---------- Scenes (pinned, scroll-scrubbed) ---------- */
  var scenes=$$('.scene');
  function progress(el){
    var r=el.getBoundingClientRect(),span=r.height-H;
    if(span<=0)return r.top<0?1:0;
    return clamp(-r.top/span,0,1);
  }
  function lbmax(){return mobile()?Math.round(H*.045):Math.min(Math.round(H*.075),70)}
  function dive(el,p,o){
    var st=el.querySelector('.stage');
    setv(st,'--ui',(1-seg(p,0,.1)).toFixed(3));
    var z=ease(seg(p,.03,.5));
    setv(st,'--ms',Math.pow(o.zoom||30,z).toFixed(4));
    setv(st,'--arto',(1-seg(p,.02,.16)).toFixed(3));
    setv(st,'--kz',(1+.08*z).toFixed(4));
    setv(st,'--photo',ease(seg(p,.36,.52)).toFixed(3));
    setv(st,'--pz',(1.12-.1*easeOut(seg(p,.36,1))).toFixed(4));
    var lb=Math.round(lbmax()*ease(seg(p,.5,.64)));
    setv(st,'--lb',lb+'px');
    var oo=ease(seg(p,.56,.76));
    setv(st,'--outro',oo.toFixed(3));
    var cap=st.querySelector('.outro,.cap');
    if(cap)cap.classList.toggle('live',oo>.6);
  }
  var handlers={
    hero:function(el,p){dive(el,p,{zoom:34})},
    bio:function(el,p){dive(el,p,{zoom:30})},
    contact:function(el,p){dive(el,p,{zoom:30})},
    record:function(el,p){
      var st=el.querySelector('.stage');
      setv(st,'--heado',(1-seg(p,.2,.32)).toFixed(3));
      var t=ease(seg(p,.22,.55));
      var ww=st._ww||W*.8,wh=st._wh||H*.4,s,tx,ty;
      if(mobile()){
        s=1-.18*t;
        ty=-t*(H*.5-(parseFloat(getComputedStyle(doc).getPropertyValue('--head-h'))||64)-wh*s*.5-H*.04);
        tx=0;
      }else{
        s=1-.44*t;
        var pad=parseFloat(getComputedStyle(st).paddingLeft)||0;
        var padPx=Math.min(64,Math.max(20,W*.042));
        tx=-t*(W/2-padPx-ww*s/2);
        ty=0;
      }
      setv(st,'--ms',s.toFixed(4));setv(st,'--mx',tx.toFixed(1)+'px');setv(st,'--my',ty.toFixed(1)+'px');
      setv(st,'--mox','50%');setv(st,'--moy','50%');
      setv(st,'--capo',ease(seg(p,.46,.66)).toFixed(3));
      var lb=Math.round(lbmax()*ease(seg(p,.0,.12)));
      setv(st,'--lb',lb+'px');
    },
    strip:function(el,p){
      var st=el.querySelector('.stage');
      setv(st,'--sp',p.toFixed(3));
      if(mobile()||reduce)return;
      var track=el.querySelector('.track');
      var dist=track.scrollWidth-W;
      setv(el,'--tx',(-dist*ease(p)).toFixed(1)+'px');
      var fr=$$('.frame',track);
      fr.forEach(function(f){var r=f.getBoundingClientRect();f.classList.toggle('lit',r.left<W*.5&&r.right>W*.25)});
    },
    trial:function(el,p){
      var st=el.querySelector('.stage');
      var t=ease(seg(p,.02,.5));
      setv(st,'--ct',(mobile()?30:22)*(1-t)+'%');
      setv(st,'--cl',(mobile()?12:30)*(1-t)+'%');
      setv(st,'--tz',(1.18-.18*t).toFixed(4));
      setv(st,'--two',(1-seg(p,.3,.46)).toFixed(3));
      setv(st,'--tco',ease(seg(p,.5,.7)).toFixed(3));
      setv(st,'--lb',Math.round(lbmax()*ease(seg(p,.45,.6)))+'px');
    },
    statement:function(el,p){
      var ws=el._w||(el._w=$$('.w',el));
      var n=Math.round(seg(p,.06,.68)*ws.length);
      for(var i=0;i<ws.length;i++)ws[i].classList.toggle('on',i<n);
    },
    offices:function(el,p){
      setv(el,'--cx',(8+84*seg(p,0,1)).toFixed(2)+'%');
      var lis=el.querySelectorAll('.addr li');
      var k=p<.34?0:p<.67?1:2;
      lis.forEach(function(li,i){li.classList.toggle('on',i<=k)});
    }
  };

  /* Split statement text into words */
  $$('[data-words]').forEach(function(el){
    var out=[];
    el.childNodes.forEach(function(n){
      var acc=n.nodeType===1&&n.classList.contains('acc');
      n.textContent.split(/(\s+)/).forEach(function(t){
        if(!t)return;
        if(/^\s+$/.test(t)){out.push(' ');return}
        out.push('<span class="w'+(acc?' acc':'')+'">'+t+'</span>');
      });
    });
    el.innerHTML=out.join('');
  });

  /* Parallax helpers */
  var drifts=$$('[data-drift]'),shifts=$$('[data-shift]');
  function driftAll(){
    drifts.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.bottom<-200||r.top>H+200)return;
      var t=clamp((H-r.top)/(H+r.height),0,1);
      var a=parseFloat(el.getAttribute('data-drift-a')||'10'),b=parseFloat(el.getAttribute('data-drift-b')||'60');
      setv(el,el.getAttribute('data-drift')||'--py',(a+(b-a)*t).toFixed(2)+'%');
    });
    shifts.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.bottom<-200||r.top>H+200)return;
      var t=clamp((H-r.top)/(H+r.height),0,1)-.5;
      setv(el,el.getAttribute('data-shift'),(t*parseFloat(el.getAttribute('data-shift-amt')||'80')).toFixed(1)+'px');
    });
  }

  /* Type bands */
  var bands=$$('.band');
  function bandAll(){
    bands.forEach(function(b,i){
      var r=b.getBoundingClientRect();
      if(r.bottom<-100||r.top>H+100)return;
      var t=(H-r.top)/(H+r.height),half=b.scrollWidth/2;
      var x=i%2===0?-t*half*.5:-half*.5+t*half*.5;
      b.style.transform='translate3d('+x.toFixed(1)+'px,0,0)';
    });
  }

  /* Chapter slate */
  var slate=document.querySelector('.slate');
  var chapters=$$('[data-chapter]'),lastCh='';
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
    slate.classList.toggle('away',scrollY<H*.6&&!!document.querySelector('.intro'));
  }

  /* Dock + header state */
  var dock=document.querySelector('.dock');
  function chrome(){
    if(head)head.classList.toggle('solid',scrollY>H*.5||body.classList.contains('menu-open'));
    if(dock)dock.classList.toggle('show',body.classList.contains('intro-done'));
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
  var rz;
  addEventListener('resize',function(){
    var nw=innerWidth,nh=innerHeight;
    if(nw===W&&Math.abs(nh-H)<120){H=nh;req();return} /* mobile URL bar: no refit */
    W=nw;H=nh;clearTimeout(rz);rz=setTimeout(function(){fitAll();req()},60);
  });

  /* ---------- Reveal on enter ---------- */
  var risers=$$('.rv,.wipe,.rise:not(.intro)');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
    risers.forEach(function(el){io.observe(el)});
  }else{risers.forEach(function(el){el.classList.add('in')})}

  /* ---------- The opening ---------- */
  var intros=$$('.intro');
  var played=false;
  function finishIntro(){if(!body.classList.contains('intro-done')){body.classList.add('intro-done');req()}}
  function play(){
    if(played)return;played=true;
    intros.forEach(function(el){el.classList.add('in')});
    if(reduce||!intros.length){finishIntro();return}
    setTimeout(finishIntro,mobile()?2500:2700);
    /* Any intent to act ends the wait for the chrome immediately */
    ['wheel','touchstart','keydown','pointerdown'].forEach(function(ev){addEventListener(ev,finishIntro,{once:true,passive:true})});
  }
  function boot(){fitAll();frame();body.classList.add('ready');play()}
  var booted=false;
  function bootOnce(){if(booted){fitAll();req();return}booted=true;boot()}
  if(document.fonts&&document.fonts.ready){
    document.fonts.ready.then(bootOnce);
    setTimeout(bootOnce,900); /* never wait long for fonts */
  }else bootOnce();
  if(document.fonts)document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',function(){fitAll();req()});

  /* ---------- Cursor and magnetic buttons ---------- */
  if(fine&&!reduce){
    var cur=document.createElement('div');cur.className='cursor';cur.setAttribute('aria-hidden','true');body.appendChild(cur);
    var cx=-100,cy=-100,tx=-100,ty=-100,run=false;
    function loop(){cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;cur.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';
      if(Math.abs(tx-cx)>.2||Math.abs(ty-cy)>.2)requestAnimationFrame(loop);else run=false}
    addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse')return;
      tx=e.clientX;ty=e.clientY;cur.classList.add('on');
      if(!run){run=true;requestAnimationFrame(loop)}
      var hot=e.target.closest&&e.target.closest('a,button,summary,label,select,input,textarea,.chip');
      cur.classList.toggle('hot',!!hot);
    },{passive:true});
    document.addEventListener('mouseleave',function(){cur.classList.remove('on')});
    addEventListener('pointerdown',function(){cur.classList.add('down')});
    addEventListener('pointerup',function(){cur.classList.remove('down')});
    $$('.btn,.dock a').forEach(function(b){
      b.addEventListener('pointermove',function(e){
        var r=b.getBoundingClientRect();
        var dx=(e.clientX-(r.left+r.width/2))/r.width,dy=(e.clientY-(r.top+r.height/2))/r.height;
        setv(b,'--gx',(dx*10).toFixed(1)+'px');setv(b,'--gy',(dy*8).toFixed(1)+'px');
      });
      b.addEventListener('pointerleave',function(){setv(b,'--gx','0px');setv(b,'--gy','0px')});
    });
    $$('.dock a').forEach(function(a){a.style.transform='translate3d(var(--gx,0),var(--gy,0),0)';a.style.transition='background .3s,color .3s,transform .5s cubic-bezier(.16,1,.3,1)'});
    $$('.btn').forEach(function(a){a.style.transition='background .35s,color .35s,border-color .35s,transform .5s cubic-bezier(.16,1,.3,1)'});
  }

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
  $$('[data-picker]').forEach(function(pk){
    var out=pk.querySelector('.pick-out');
    var base=pk.getAttribute('data-contact')||'contact/';
    $$('.chip',pk).forEach(function(ch){
      ch.addEventListener('click',function(){
        $$('.chip',pk).forEach(function(c){c.setAttribute('aria-pressed','false')});
        ch.setAttribute('aria-pressed','true');
        var k=ch.getAttribute('data-topic'),t=TOPICS[k];
        var bodyTxt='Hello Roberts Markland, I would like a free consultation about '+t.sms+'.';
        out.querySelector('.sel').textContent=t.label+'. Choose how you would like to reach us.';
        out.querySelector('.go-sms').href='sms:'+TEXT+'?&body='+encodeURIComponent(bodyTxt);
        out.querySelector('.go-msg').href=base+'?topic='+k+'#form';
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
