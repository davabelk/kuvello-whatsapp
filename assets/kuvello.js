(function () {
  /* the live conversation: a different business and a different job each round, while it is on screen */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-demo]').forEach(function (demo) {
    var scenes = JSON.parse(demo.querySelector('.demo-data').textContent).scenes;
    var msgs = demo.querySelector('.msgs'), head = demo.querySelector('.chead');
    var nameEl = demo.querySelector('[data-bind="name"]'), iconEl = demo.querySelector('[data-bind="icon"]');
    var titleEl = demo.querySelector('[data-bind="title"]'), doneEl = demo.querySelector('[data-bind="done"]');
    var buttons = [].slice.call(demo.querySelectorAll('.types button'));
    var cur = 0, timers = [], visible = false;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; }
    function select(i) { cur = i; buttons.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); }
    function paintScene() {
      var s = scenes[cur];
      nameEl.textContent = s.name; iconEl.innerHTML = s.icon; titleEl.textContent = s.title;
      doneEl.querySelector('span').textContent = s.done;
    }
    function bubble(st) {
      var el = document.createElement('div');
      el.className = 'm ' + (st.who === 'c' ? 'out' : 'in') + (st.ok ? ' ok' : '');
      el.innerHTML = st.html + (st.lb ? '<span class="lb">' + st.lb + '</span>' : '') + '<span class="t">' + st.t + '</span>';
      return el;
    }
    function buttonsEl(list) { var d = document.createElement('div'); d.className = 'btns'; d.innerHTML = list.map(function (x) { return '<span>' + x + '</span>'; }).join(''); return d; }
    function add(el) {
      el.classList.add('enter'); msgs.appendChild(el);
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('enter'); }); });
      msgs.scrollTo({ top: msgs.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
    }
    function renderStatic() {
      paintScene(); msgs.innerHTML = '';
      scenes[cur].script.forEach(function (st) { msgs.appendChild(bubble(st)); if (st.btns) msgs.appendChild(buttonsEl(st.btns)); });
      msgs.scrollTop = 0; doneEl.classList.add('show');
    }
    function play() {
      stop();
      msgs.classList.add('fade'); head.classList.add('dim'); demo.classList.add('swap'); doneEl.classList.remove('show');
      later(function () {
        paintScene(); msgs.innerHTML = ''; msgs.scrollTop = 0;
        msgs.classList.remove('fade'); head.classList.remove('dim'); demo.classList.remove('swap');
        var t = 300;
        scenes[cur].script.forEach(function (st) {
          if (st.who === 'b') {
            var typing;
            t += 450; later(function () { typing = document.createElement('div'); typing.className = 'typing'; typing.setAttribute('aria-hidden', 'true'); typing.innerHTML = '<i></i><i></i><i></i>'; add(typing); }, t);
            t += 950; later(function () { if (typing) typing.remove(); add(bubble(st)); if (st.btns) add(buttonsEl(st.btns)); }, t);
          } else {
            t += 1050; later(function () { add(bubble(st)); }, t);
          }
        });
        t += 500; later(function () { doneEl.classList.add('show'); }, t);
        t += 3600; later(function () { select((cur + 1) % scenes.length); play(); }, t);
      }, 420);
    }
    buttons.forEach(function (b, k) {
      b.addEventListener('click', function () { stop(); select(k); if (reduce || !visible) { renderStatic(); } else { play(); } });
    });
    if (reduce) { renderStatic(); return; }
    function onVisible(v) { if (v === visible) return; visible = v; if (v) { later(play, 700); } else { stop(); } }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { onVisible(e.isIntersecting && demo.offsetParent !== null); }); }, { threshold: 0.3 }).observe(demo);
    } else { onVisible(true); }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { onVisible(false); return; }
      var r = demo.getBoundingClientRect();
      onVisible(demo.offsetParent !== null && r.bottom > 0 && r.top < window.innerHeight);
    });
  });
})();
