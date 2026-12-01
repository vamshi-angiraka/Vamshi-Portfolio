/* ============================================================
   VAMSHI ANGIRAKA — PORTFOLIO ENGINE
   Zero-dependency 3D neural-field renderer + interaction layer
   ============================================================ */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     0) CONFIG BINDINGS — fill contact details, social links, repo
        links and resume link from js/config.js
     --------------------------------------------------------- */
  var CFG = window.SITE_CONFIG || {};
  function cfgGet(path) {
    return String(path).split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, CFG);
  }
  document.querySelectorAll('[data-bind]').forEach(function (el) {
    var v = cfgGet(el.getAttribute('data-bind'));
    if (v) el.textContent = v;
  });
  document.querySelectorAll('[data-href]').forEach(function (el) {
    var v = cfgGet(el.getAttribute('data-href'));
    if (v) {
      el.setAttribute('href', (el.getAttribute('data-href-prefix') || '') + v);
      var dl = el.getAttribute('data-download');
      if (dl) el.setAttribute('download', cfgGet(dl) || '');
    } else {
      el.hidden = true; // nothing configured → hide instead of shipping a dead link
    }
  });

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------------------------------------------------------
     1) CHAMPAGNE CONSTELLATION — premium orbital background
        gold dust · comet on a 3D ring · mouse parallax
     --------------------------------------------------------- */
  var canvas = document.getElementById('neural');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // ────────────────────────────────────────────────────────────
  //  PREMIUM BACKGROUND — "Champagne Constellation"
  //  A cinematic layer of slow-rising gold dust, a fine 3D orbital
  //  ring with glowing beads, a travelling comet with a fading
  //  trail, a counter-rotating inner arc and a twinkling star lattice.
  //  Mouse-reactive parallax · reduced-motion safe · theme agnostic.
  // ────────────────────────────────────────────────────────────
  var DUST = [], STARS = [], RING_NODES = [];
  var i, k;
  for (i = 0; i < 130; i++) DUST.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.9 + 0.5, speed: 0.5 + Math.random() * 1.1, phase: Math.random() * Math.PI * 2, sway: 0.4 + Math.random() * 0.9 });
  for (i = 0; i < 110; i++) STARS.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.25 + 0.35, phase: Math.random() * Math.PI * 2 });
  var RING_N = 72;
  for (k = 0; k < RING_N; k++) RING_NODES.push({ a: (k / RING_N) * Math.PI * 2, size: 0.85 + Math.random() * 1.6 });

  var ringSpin = 0, cometAngle = Math.PI * 0.75, cometTrail = [], tGlobal = 0;
  var mouseX = 0, mouseY = 0, targetRotX = 0, targetRotY = 0;
  window.addEventListener('mousemove', function (e) {
    mouseX = (e.clientX / W - 0.5) * 2;
    mouseY = (e.clientY / H - 0.5) * 2;
  }, { passive: true });

  function projectOrbital(theta, radius, cx, cy, cosX, sinX, cosY, sinY) {
    var x3 = Math.cos(theta) * radius, z3 = Math.sin(theta) * radius, y3 = 0;
    var y = y3 * cosX - z3 * sinX, z = y3 * sinX + z3 * cosX;
    var x = x3 * cosY + z * sinY, z2 = -x3 * sinY + z * cosY;
    var scale = 3.4 / (3.4 + (z2 / radius) * 1.55);
    return { x: cx + x * scale, y: cy + y * scale, z: z2 / radius, scale: scale };
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    var cx = W * 0.5, cy = H * 0.46;
    var R = Math.min(W, H) * 0.335;

    targetRotY += (mouseX * 0.42 - targetRotY) * 0.035;
    targetRotX += (mouseY * 0.2 - targetRotX) * 0.035;
    var ax = -0.46 + targetRotX, ay = ringSpin * 0.12 + targetRotY;
    var cosX = Math.cos(ax), sinX = Math.sin(ax), cosY = Math.cos(ay), sinY = Math.sin(ay);

    // —— star lattice (twinkle) ——
    for (var s2 = 0; s2 < STARS.length; s2++) {
      var st = STARS[s2];
      var tw = 0.16 + 0.32 * (0.5 + 0.5 * Math.sin(tGlobal * 0.8 + st.phase));
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#E5D3AF';
      ctx.fillRect(st.x * W, st.y * H, st.r, st.r);
    }
    ctx.globalAlpha = 1;

    // —— orbital ring hairline ——
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(197,164,109,0.34)';
    ctx.beginPath();
    for (var p2 = 0; p2 <= 96; p2++) {
      var th = (p2 / 96) * Math.PI * 2;
      var q = projectOrbital(th, R, cx, cy, cosX, sinX, cosY, sinY);
      if (p2 === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    }
    ctx.closePath();
    ctx.stroke();

    // —— counter-rotating inner arcs (depth) ——
    var rIn = R * 0.64;
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = 'rgba(229,211,175,0.2)';
    ctx.beginPath();
    ctx.arc(cx, cy, rIn, tGlobal * 0.16, tGlobal * 0.16 + Math.PI * 1.32);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(197,164,109,0.14)';
    ctx.beginPath();
    ctx.arc(cx, cy, rIn * 0.66, -tGlobal * 0.11 + Math.PI * 0.4, -tGlobal * 0.11 + Math.PI * 1.25);
    ctx.stroke();

    // —— glowing beads on the ring ——
    for (var n2 = 0; n2 < RING_NODES.length; n2++) {
      var bn = RING_NODES[n2];
      var qb = projectOrbital(bn.a + ringSpin, R, cx, cy, cosX, sinX, cosY, sinY);
      var depth = Math.min(1, Math.max(0.05, (qb.scale - 0.8) / 0.38));
      var glow = ctx.createRadialGradient(qb.x, qb.y, 0, qb.x, qb.y, bn.size * 5.2);
      glow.addColorStop(0, 'rgba(245,240,230,' + (0.9 * depth).toFixed(3) + ')');
      glow.addColorStop(0.35, 'rgba(197,164,109,' + (0.5 * depth).toFixed(3) + ')');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(qb.x, qb.y, bn.size * 5.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // —— comet travelling the ring with a fading trail ——
    cometTrail.unshift(cometAngle);
    if (cometTrail.length > 30) cometTrail.pop();
    for (var t2 = cometTrail.length - 1; t2 >= 0; t2--) {
      var fade = 1 - t2 / cometTrail.length;
      var qc = projectOrbital(cometTrail[t2] + ringSpin, R, cx, cy, cosX, sinX, cosY, sinY);
      var cr = 0.8 + fade * 2.6;
      var cg = ctx.createRadialGradient(qc.x, qc.y, 0, qc.x, qc.y, cr * 4.6);
      cg.addColorStop(0, 'rgba(245,240,230,' + (0.95 * fade).toFixed(3) + ')');
      cg.addColorStop(0.35, 'rgba(229,211,175,' + (0.55 * fade).toFixed(3) + ')');
      cg.addColorStop(1, 'transparent');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(qc.x, qc.y, cr * 4.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // —— slow-rising champagne dust motes ——
    for (var d2 = 0; d2 < DUST.length; d2++) {
      var m = DUST[d2];
      m.y -= m.speed * 0.00045;
      if (m.y < -0.04) { m.y = 1.04; m.x = Math.random(); }
      var sway = Math.sin(tGlobal * 0.5 + m.phase) * 0.016 * m.sway;
      var dx = (m.x + sway) * W, dy = m.y * H;
      var pulse = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(tGlobal * 1.15 + m.phase * 2.3));
      var mg = ctx.createRadialGradient(dx, dy, 0, dx, dy, m.r * 3.6);
      mg.addColorStop(0, 'rgba(245,240,230,' + pulse.toFixed(3) + ')');
      mg.addColorStop(0.45, 'rgba(197,164,109,' + (pulse * 0.6).toFixed(3) + ')');
      mg.addColorStop(1, 'transparent');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(dx, dy, m.r * 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReduced) {
      tGlobal += 0.016;
      ringSpin += 0.0022;
      cometAngle += 0.0125;
    }
    if (!prefersReduced) requestAnimationFrame(frame);
  }
  if (prefersReduced) { frame(); } else { requestAnimationFrame(frame); }

  /* ---------------------------------------------------------
     2) TYPED ROLE ROTATOR
     --------------------------------------------------------- */
  var typedEl = document.getElementById('typed');
  var phrases = ['Full-Stack Developer | Aspiring AI & Machine Learning Engineer', 'Full-Stack Developer', 'AI & Machine Learning Engineer', 'Building TrustShare & Campus Circle'];
  if (typedEl && !prefersReduced) {
    var pi = 0, ci = phrases[0].length, deleting = false;
    typedEl.textContent = phrases[0];
    function typeTick() {
      var full = phrases[pi];
      if (!deleting) {
        ci++;
        typedEl.textContent = full.slice(0, ci);
        if (ci >= full.length) { deleting = true; return setTimeout(typeTick, 1900); }
        return setTimeout(typeTick, 42);
      }
      ci--;
      typedEl.textContent = full.slice(0, ci);
      if (ci <= 0) { deleting = false; pi = (pi + 1) % phrases.length; return setTimeout(typeTick, 320); }
      setTimeout(typeTick, 17);
    }
    setTimeout(typeTick, 1600);
  }

  /* ---------------------------------------------------------
     3) SCROLL REVEALS
     --------------------------------------------------------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); revealIO.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { revealIO.observe(el); });

  /* ---------------------------------------------------------
     4) ANIMATED COUNTERS
     --------------------------------------------------------- */
  var counterIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target; counterIO.unobserve(el);
      var target = parseFloat(el.getAttribute('data-target') || '0');
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var dur = 1700, start = null;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var ease = 1 - Math.pow(2, -9 * p);
        var val = target * (p === 1 ? 1 : ease);
        el.textContent = val.toFixed(decimals);
        if (p < 1) requestAnimationFrame(tick); else el.textContent = target.toFixed(decimals);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.counter').forEach(function (el) { counterIO.observe(el); });

  /* ---------------------------------------------------------
     5) ANIMATED SKILL BARS
     --------------------------------------------------------- */
  var barIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.style.width = entry.target.getAttribute('data-level') + '%'; barIO.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.bar-fill').forEach(function (el) { barIO.observe(el); });

  /* ---------------------------------------------------------
     6) 3D TILT (portrait + cards) — rAF-throttled
     --------------------------------------------------------- */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      var max = parseFloat(el.getAttribute('data-tilt-max') || '10');
      var raf = null, rx = 0, ry = 0;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        ry = ((e.clientX - r.left) / r.width - 0.5) * 2 * max;
        rx = -((e.clientY - r.top) / r.height - 0.5) * 2 * max;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          el.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
          raf = null;
        });
      });
      el.addEventListener('mouseleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        el.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });
  }

  /* ---------------------------------------------------------
     7) SPOTLIGHT CARDS — cursor-tracking radial highlight
     --------------------------------------------------------- */
  document.querySelectorAll('.spot').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });

  /* ---------------------------------------------------------
     8) CUSTOM CURSOR
     --------------------------------------------------------- */
  var dot = document.getElementById('cursor-dot'), ring = document.getElementById('cursor-ring');
  if (finePointer && dot && ring) {
    var mx = -100, my = -100, rx2 = -100, ry2 = -100;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; }, { passive: true });
    (function ringLoop() {
      rx2 += (mx - rx2) * 0.16; ry2 += (my - ry2) * 0.16;
      ring.style.left = rx2 + 'px'; ring.style.top = ry2 + 'px';
      requestAnimationFrame(ringLoop);
    })();
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest('a,button,.chip,[data-tilt],input,textarea,select')) ring.classList.add('grow');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest('a,button,.chip,[data-tilt],input,textarea,select')) ring.classList.remove('grow');
    });
  } else if (dot && ring) { dot.style.display = 'none'; ring.style.display = 'none'; }

  /* ---------------------------------------------------------
     9) NAV STATE · BACK-TO-TOP
     --------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var backtop = document.getElementById('backtop');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (backtop) backtop.classList.toggle('show', y > 420);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     10) MOBILE MENU
     --------------------------------------------------------- */
  var burger = document.getElementById('hamburger');
  var menu = document.getElementById('mobile-menu');
  function toggleMenu(force) {
    var open = typeof force === 'boolean' ? force : !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    burger.classList.toggle('active', open);
    burger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { toggleMenu(); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleMenu(false); });
  }

  /* ---------------------------------------------------------
     11) MAGNETIC BUTTONS
     --------------------------------------------------------- */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + x * 0.22 + 'px,' + y * 0.28 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = 'translate(0,0)'; });
    });
  }

  /* ---------------------------------------------------------
     12) TERMINAL — typed lines on first reveal
     --------------------------------------------------------- */
  var termOut = document.getElementById('term-output');
  var termCaret = document.getElementById('term-caret');
  var termLines = [
    { t: '$ who am i', c: 'ln-cmd' },
    { t: 'Vamshi Angiraka — Full-Stack Developer | AI & ML', c: 'ln-out' },
    { t: '$ cat focus.txt', c: 'ln-cmd' },
    { t: 'Secure full-stack apps · ML systems · real-world impact', c: 'ln-out' },
    { t: '$ cat stack.json', c: 'ln-cmd' },
    { t: '{ "web": ["React", "Next.js", "FastAPI"],', c: 'ln-out' },
    { t: '  "ml": ["YOLO", "Scikit-learn"], "status": "open_to_work" }', c: 'ln-out' },
    { t: '$ ./motto --print', c: 'ln-cmd' },
    { t: 'Ship models. Read reality. Learn forever.', c: 'ln-key' }
  ];
  var termDone = false;
  function typeTerminal() {
    if (termDone || !termOut) return;
    termDone = true;
    var li = 0;
    function nextLine() {
      if (li >= termLines.length) { if (termCaret) termCaret.style.display = 'inline'; return; }
      var line = termLines[li], idx = 0;
      var span = document.createElement('span');
      span.className = line.c;
      termOut.parentNode.insertBefore(span, termCaret);
      var nl = document.createTextNode('\n');
      span.parentNode.insertBefore(nl, termCaret);
      if (prefersReduced) { span.textContent = line.t; li++; return nextLine(); }
      var iv = setInterval(function () {
        idx += 1;
        span.textContent = line.t.slice(0, idx);
        if (idx >= line.t.length) { clearInterval(iv); li++; setTimeout(nextLine, 90); }
      }, 8);
    }
    nextLine();
  }
  var termIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { typeTerminal(); termIO.disconnect(); }
    });
  }, { threshold: 0.3 });
  var terminalEl = document.getElementById('terminal');
  if (terminalEl) termIO.observe(terminalEl);

  /* ---------------------------------------------------------
     13) CONTACT FORM — validates, sends via the provider chosen
         in js/config.js, and reports real success / failure.
     --------------------------------------------------------- */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3800);
  }

  var form = document.getElementById('contact-form');
  if (form) {
    var statusEl = document.getElementById('form-status');
    var submitBtn = form.querySelector('button[type="submit"]');
    var sending = false;
    var attempted = false;
    var EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,}$/;

    function setStatus(msg, kind) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = 'form-status' + (kind ? ' ' + kind : '');
    }
    function setStatusWithMailLink(prefix) {
      if (!statusEl) return;
      statusEl.className = 'form-status error';
      statusEl.textContent = prefix + ' ';
      if (CFG.email) {
        var a = document.createElement('a');
        a.href = 'mailto:' + CFG.email;
        a.textContent = 'Email me directly instead.';
        statusEl.appendChild(a);
      }
    }
    function mark(field, bad) {
      if (!field) return;
      field.classList.toggle('invalid', !!bad);
      if (bad) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
    }
    function setBusy(on) {
      sending = on;
      if (submitBtn) { submitBtn.disabled = on; submitBtn.classList.toggle('is-loading', on); }
    }
    function readFormData() {
      var f = form.elements;
      return {
        name: (f['name'].value || '').trim(),
        email: (f['email'].value || '').trim(),
        subject: (f['subject'].value || '').trim(),
        message: (f['message'].value || '').trim()
      };
    }

    function validate(d, focusInvalid) {
      var f = form.elements;
      var errors = [];
      var badName = !d.name;
      var badEmail = !d.email || !EMAIL_RE.test(d.email);
      var badMsg = !d.message;
      mark(f['name'], badName); mark(f['email'], badEmail); mark(f['message'], badMsg);
      if (badName) errors.push('your name');
      if (badEmail) errors.push(!d.email ? 'your email address' : 'a valid email address');
      if (badMsg) errors.push('a message');
      if (errors.length) {
        if (focusInvalid) {
          var first = badName ? f['name'] : (badEmail ? f['email'] : f['message']);
          if (first && first.focus) first.focus();
        }
        return 'Please enter ' + errors.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.';
      }
      return '';
    }

    form.addEventListener('input', function (e) {
      if (attempted) {
        var problem = validate(readFormData(), false);
        setStatus(problem, problem ? 'error' : '');
      } else {
        mark(e.target, false);
      }
    });

    function postJSON(url, body, extraHeaders) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
      var headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
      for (var k in (extraHeaders || {})) headers[k] = extraHeaders[k];
      return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined })
        .then(function (res) {
          return res.text().then(function (txt) {
            var json = {};
            try { json = txt ? JSON.parse(txt) : {}; } catch (e) { /* non-JSON reply */ }
            var failed = !res.ok || json.success === false || json.success === 'false' || json.ok === false;
            if (failed) {
              var errObj = json.error && typeof json.error === 'object' ? json.error.message : json.error;
              var msg = json.message || errObj ||
                (json.errors && json.errors[0] && json.errors[0].message) || json.detail || ('Request failed (' + res.status + ')');
              throw new Error(typeof msg === 'string' ? msg : 'Request failed (' + res.status + ')');
            }
            return json;
          });
        })
        .then(function (j) { if (timer) clearTimeout(timer); return j; },
              function (err) { if (timer) clearTimeout(timer); throw err; });
    }

    function openMailClient(d) {
      var rawSubject = d.subject || ('Portfolio enquiry from ' + d.name);
      var subject = encodeURIComponent(rawSubject);
      var body = encodeURIComponent(
        'Name: ' + d.name + '\n' +
        'Email: ' + d.email + '\n\n' +
        'Message:\n' + d.message
      );
      window.location.href = 'mailto:' + CFG.email + '?subject=' + subject + '&body=' + body;
    }

    function deliver(d) {
      var c = CFG.contact || {};
      var baseSubject = d.subject || ('Portfolio enquiry from ' + d.name);
      var subject = (c.subjectPrefix ? c.subjectPrefix + ' ' : '') + baseSubject;
      var provider = c.provider;
      if (provider === 'formsubmit') {
        var target = c.formsubmitEndpoint || CFG.email;
        if (!target) return Promise.reject(new Error('Contact email is not configured yet.'));
        if (window.location.protocol === 'file:') {
          openMailClient(d);
          return new Promise(function (resolve) {
            setTimeout(function () { resolve('mailto'); }, 800);
          });
        }
        var endpoint = /^https?:\/\//i.test(target)
          ? target
          : 'https://formsubmit.co/ajax/' + encodeURIComponent(target);
        return postJSON(endpoint, {
          name: d.name,
          email: d.email,
          _replyto: d.email,
          _subject: subject,
          message: d.message,
          _template: 'table',
          _captcha: 'false'
        }).then(function () { return 'sent'; });
      }
      if (provider === 'web3forms' && c.web3formsAccessKey) {
        return postJSON('https://api.web3forms.com/submit', {
          access_key: c.web3formsAccessKey, name: d.name, email: d.email,
          subject: subject, message: d.message, from_name: d.name + ' (portfolio)'
        }).then(function () { return 'sent'; });
      }
      if (provider === 'formspree' && c.formspreeEndpoint) {
        return postJSON(c.formspreeEndpoint, {
          name: d.name, email: d.email, _replyto: d.email, _subject: subject, message: d.message
        }).then(function () { return 'sent'; });
      }
      if (provider === 'custom' && c.customEndpoint) {
        return postJSON(c.customEndpoint, { name: d.name, email: d.email, subject: subject, message: d.message })
          .then(function () { return 'sent'; });
      }
      // mailto: matches Footer.tsx — opens the visitor's mail client pre-filled
      if (!CFG.email) return Promise.reject(new Error('Contact form is not configured yet.'));
      openMailClient(d);
      return new Promise(function (resolve) {
        setTimeout(function () { resolve('mailto'); }, 800);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      attempted = true;
      var f = form.elements;
      // Honeypot: bots fill the hidden field. Pretend success, send nothing.
      var hp = f['_gotcha'] || f['company'];
      if (hp && hp.value) { form.reset(); attempted = false; setStatus('Thanks! Your message has been sent.', 'success'); return; }

      var data = readFormData();
      var problem = validate(data, true);
      if (problem) { setStatus(problem, 'error'); showToast(problem); return; }

      setBusy(true);
      setStatus('Sending…', 'pending');
      deliver(data).then(function (mode) {
        form.reset();
        attempted = false;
        if (mode === 'sent') {
          setStatus('Thanks, ' + data.name.split(' ')[0] + '! Your message has been sent. I’ll reply soon.', 'success');
          showToast('Message sent ✓');
        } else {
          setStatus('Your mail client has opened! Your email is pre-filled and ready to send — just click Send in your mail app (or email ' + CFG.email + ').', 'success');
          showToast('Your mail client has opened!');
        }
      }).catch(function (err) {
        var timedOut = err && err.name === 'AbortError';
        var offline = err && err.name === 'TypeError';
        var why = timedOut ? 'The request timed out.' : (offline ? 'Couldn’t reach the server.' : ((err && err.message) || 'Something went wrong.'));
        setStatusWithMailLink('Message not sent. ' + why);
        showToast('Message not sent');
      }).then(function () { setBusy(false); });
    });
  }


  /* ---------------------------------------------------------
     13b) THEME TOGGLE (embedded resume in anchors)
     --------------------------------------------------------- */
  var toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var isLight = document.documentElement.getAttribute('data-theme') === 'light';
      var next = isLight ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('va-theme', next); } catch (e) { /* private mode */ }
    });
  }

  /* ---------------------------------------------------------
     14) FOOTER YEAR + CONSOLE EASTER EGG
     --------------------------------------------------------- */
  var yearEl = document.getElementById('foot-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  try {
    console.log('%c VA ', 'background:linear-gradient(120deg,#E5D3AF,#C5A46D);color:#080808;font-weight:bold;border-radius:4px;padding:2px 6px', 'Portfolio engineered by ' + CFG.name + (CFG.socials && CFG.socials.github ? ' — ' + CFG.socials.github.replace(/^https?:\/\//,'') : ''));
  } catch (e) { /* no-op */ }
})();

/* ---- skills constellation ---- */
(()=>{const data={
Frontend:'React · Next.js · JavaScript · TypeScript · HTML · CSS',
Programming:'C · Python · JavaScript · TypeScript',
Backend:'FastAPI',Database:'PostgreSQL · SQL · MongoDB',
'AI & ML':'Pandas · NumPy · Matplotlib · Seaborn · Scikit-learn',
Tools:'Git · Jupyter · Kaggle · Excel',
Analytics:'Power BI · Tableau · Matplotlib · Seaborn',
'Core Concepts':'Machine Learning · Data Analytics · EDA · Data Cleaning · Data Visualization · Statistics · Data Structures'};
const info=document.querySelector('.const-info');document.querySelectorAll('.const-node').forEach(n=>{
function activate(){document.querySelectorAll('.const-node').forEach(x=>x.classList.remove('active'));n.classList.add('active');info.innerHTML='<strong>'+n.dataset.domain+'</strong><span>'+data[n.dataset.domain]+'</span>'}
n.addEventListener('click',activate);n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}})
});
})();

/* ---- tech icons (vendored locally in assets/icons) ---- */
(()=>{const map={React:'react/react-original.svg', 'Next.js':'nextjs/nextjs-original.svg',JavaScript:'javascript/javascript-original.svg',TypeScript:'typescript/typescript-original.svg',Python:'python/python-original.svg',C:'c/c-original.svg',HTML:'html5/html5-original.svg',CSS:'css3/css3-original.svg',FastAPI:'fastapi/fastapi-original.svg',PostgreSQL:'postgresql/postgresql-original.svg',MongoDB:'mongodb/mongodb-original.svg',Git:'git/git-original.svg',Pandas:'pandas/pandas-original.svg',NumPy:'numpy/numpy-original.svg', 'Scikit-learn':'scikitlearn/scikitlearn-original.svg',Power:'',Jupyter:'jupyter/jupyter-original.svg'};
document.querySelectorAll('.tech-card .chip').forEach(c=>{let name=c.textContent.trim(),path=map[name];if(path){let im=document.createElement('img');im.src='assets/icons/'+path.split('/').pop();im.alt=name+' logo';im.loading='lazy';im.onerror=()=>im.remove();im.style.cssText='width:18px;height:18px;object-fit:contain;margin-right:6px;vertical-align:middle';c.prepend(im)}})})();
