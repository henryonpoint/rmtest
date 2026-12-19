(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEXT_NUM = '+17138437021';

  // header state
  var hdr = document.querySelector('.hdr');
  function onScroll(){
    if(hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 8);
    var dock = document.querySelector('.dock');
    if(dock){
      var trigger = document.querySelector('[data-dock-after]');
      var y = trigger ? trigger.getBoundingClientRect().bottom : 300;
      var nearEnd = (window.innerHeight + window.scrollY) >= document.body.scrollHeight - 40;
      var finalSec = document.querySelector('.final');
      var inFinal = false;
      if(finalSec){var r = finalSec.getBoundingClientRect(); inFinal = r.top < window.innerHeight*0.6 && r.bottom > window.innerHeight*0.4;}
      var mobile = window.matchMedia('(max-width: 760px)').matches;
      dock.classList.toggle('show', mobile ? !inFinal : (y < 0 && !inFinal && !nearEnd));
    }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  onScroll();

  // mobile menu
  var mb = document.querySelector('.menu-btn'), dr = document.getElementById('drawer');
  if(mb && dr){
    mb.addEventListener('click', function(){
      var open = dr.classList.toggle('open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      mb.textContent = open ? 'Close' : 'Menu';
    });
  }

  // reveal on scroll
  var rvs = document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -8% 0px'});
    rvs.forEach(function(el){ io.observe(el); });
  } else { rvs.forEach(function(el){ el.classList.add('in'); }); }

  // the moment: light words as the reader scrolls
  var mt = document.querySelector('.moment-text');
  if(mt){
    var words = [];
    (function split(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType === 3){
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(part){
            if(!part) return;
            if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); }
            else { var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); words.push(s); }
          });
          node.replaceChild(frag, n);
        } else if(n.nodeType === 1){ split(n); }
      });
    })(mt);
    if(reduce){ words.forEach(function(w){ w.classList.add('on'); }); }
    else {
      var light = function(){
        var r = mt.getBoundingClientRect(), vh = window.innerHeight;
        var p = (vh*0.82 - r.top) / (r.height + vh*0.3);
        p = Math.max(0, Math.min(1, p));
        var n = Math.round(p * words.length);
        words.forEach(function(w,i){ w.classList.toggle('on', i < n); });
      };
      window.addEventListener('scroll', light, {passive:true}); light();
    }
  }

  // conversation starter: prefill a text message
  var starter = document.querySelector('[data-starter]');
  if(starter){
    var txt = starter.querySelector('[data-text-link]');
    var update = function(){
      var c = starter.querySelector('input[name=what]:checked');
      var body = c ? c.getAttribute('data-msg') : 'Hi, I need to talk to a lawyer about what happened to me.';
      txt.setAttribute('href', 'sms:' + TEXT_NUM + '?&body=' + encodeURIComponent(body));
      var msgLink = starter.querySelector('[data-msg-link]');
      if(msgLink && c){ msgLink.setAttribute('href', msgLink.getAttribute('data-base') + '?about=' + encodeURIComponent(c.value)); }
    };
    starter.addEventListener('change', update); update();
  }

  // results: show all
  var more = document.querySelector('[data-more]');
  if(more){
    more.addEventListener('click', function(){
      var l = document.getElementById(more.getAttribute('aria-controls'));
      var all = l.classList.toggle('all');
      more.setAttribute('aria-expanded', all ? 'true' : 'false');
      more.textContent = all ? 'Show fewer results' : more.getAttribute('data-label');
    });
  }

  // contact form
  var form = document.getElementById('msg-form');
  if(form){
    var params = new URLSearchParams(location.search);
    var about = params.get('about');
    if(about){
      var radio = form.querySelector('input[name=what][value="' + about.replace(/"/g,'') + '"]');
      if(radio) radio.checked = true;
    }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = true, first = null;
      form.querySelectorAll('[data-req]').forEach(function(f){
        var input = f.querySelector('input,textarea');
        var v = input.value.trim();
        var bad = !v || (input.type === 'tel' && v.replace(/\D/g,'').length < 10);
        f.classList.toggle('bad', bad);
        input.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if(bad){ ok = false; if(!first) first = input; }
      });
      if(!ok){ first.focus(); return; }
      var name = form.querySelector('#f-name').value.trim().split(' ')[0];
      var done = document.getElementById('done');
      document.getElementById('done-name').textContent = name ? ', ' + name : '';
      form.hidden = true;
      done.classList.add('show');
      done.setAttribute('tabindex','-1');
      done.focus();
    });
    var again = document.getElementById('again');
    if(again) again.addEventListener('click', function(){
      form.reset(); form.hidden = false; document.getElementById('done').classList.remove('show'); form.querySelector('input').focus();
    });
  }

  var y = document.querySelectorAll('[data-year]');
  y.forEach(function(el){ el.textContent = new Date().getFullYear(); });
})();
