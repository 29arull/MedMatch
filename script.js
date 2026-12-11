/* MedMatch shared behavior. Loaded on every page.
   Each block checks whether its elements exist, so this file is safe to
   include anywhere. */

/* Where form submissions go. One Formspree form takes all three, and the
   _subject line on each payload is how we tell them apart in the inbox.
   To move to a different form, change this one string. */
var FORMSPREE = 'https://formspree.io/f/mzegeaka';

/* Posts a plain object and resolves only if Formspree accepted it.
   doctors.js uses this too, so it hangs off window on purpose. */
window.medmatchSend = function (payload) {
  return fetch(FORMSPREE, {
    method: 'POST',
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(function (res) {
    if (!res.ok) throw new Error('Formspree returned ' + res.status);
    return res;
  });
};

(function () {
  'use strict';

  /* Mark that JS is running. CSS uses .js to decide whether to hide
     elements before they animate in, so nothing is ever stuck invisible
     for someone with JS off. */
  document.documentElement.classList.add('js');

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav gets a border once you scroll ---------- */

  var nav = document.querySelector('.nav');

  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- reveal sections as they come into view ---------- */

  var reveals = document.querySelectorAll('.reveal');

  if (reveals.length && 'IntersectionObserver' in window && !reduced) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

    reveals.forEach(function (el) { revealer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- hero: the matching network ----------
     Dots drift slowly. Every so often two of them connect, hold, then
     let go. It is the product in one picture, and it sits far enough
     back that it never fights the headline. */

  var net = document.getElementById('net');

  if (net && net.getContext) {
    var ctx = net.getContext('2d');
    var hero = net.parentElement;
    var nodes = [];
    var links = [];
    var W = 0, H = 0, dpr = 1;
    var running = false;
    var last = 0;
    var spawnIn = 400;

    function sizeCanvas() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.offsetWidth;
      H = hero.offsetHeight;
      net.width = Math.round(W * dpr);
      net.height = Math.round(H * dpr);
      net.style.width = W + 'px';
      net.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      nodes = [];
      var count = W < 760 ? 14 : 24;
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.12,
          vy: (Math.random() - 0.5) * 0.12,
          r: 1.8 + Math.random() * 1.6,
          busy: 0
        });
      }
    }

    function spawnLink() {
      if (nodes.length < 2) return;

      var tries = 24;
      while (tries--) {
        var a = nodes[(Math.random() * nodes.length) | 0];
        var b = nodes[(Math.random() * nodes.length) | 0];
        if (a === b || a.busy || b.busy) continue;

        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130 || d > 420) continue;

        a.busy = b.busy = 1;
        links.push({ a: a, b: b, t: 0 });
        return;
      }
    }

    function draw(dt) {
      ctx.clearRect(0, 0, W, H);

      /* drift, bouncing gently off the edges */
      nodes.forEach(function (n) {
        n.x += n.vx * dt * 0.06;
        n.y += n.vy * dt * 0.06;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      });

      /* links: grow for 700ms, hold for 1400, fade for 700 */
      for (var i = links.length - 1; i >= 0; i--) {
        var l = links[i];
        l.t += dt;

        var grow = Math.min(1, l.t / 700);
        var alpha = l.t < 2100 ? 1 : Math.max(0, 1 - (l.t - 2100) / 700);

        if (l.t > 2800) {
          l.a.busy = l.b.busy = 0;
          links.splice(i, 1);
          continue;
        }

        var ease = 1 - Math.pow(1 - grow, 3);
        var x2 = l.a.x + (l.b.x - l.a.x) * ease;
        var y2 = l.a.y + (l.b.y - l.a.y) * ease;

        ctx.strokeStyle = 'rgba(46, 82, 168, ' + (0.26 * alpha).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(l.a.x, l.a.y);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        /* the dot travelling along the line while it forms */
        if (grow < 1) {
          ctx.fillStyle = 'rgba(46, 82, 168, ' + (0.5 * alpha).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(x2, y2, 2.6, 0, 6.2832);
          ctx.fill();
        } else {
          /* halo on both ends once they are connected */
          [l.a, l.b].forEach(function (n) {
            ctx.strokeStyle = 'rgba(46, 82, 168, ' + (0.3 * alpha).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r + 5, 0, 6.2832);
            ctx.stroke();
          });
        }
      }

      /* the dots themselves */
      nodes.forEach(function (n) {
        ctx.fillStyle = n.busy ? 'rgba(46, 82, 168, .55)' : 'rgba(46, 82, 168, .26)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, 6.2832);
        ctx.fill();
      });
    }

    function loop(now) {
      if (!running) return;
      var dt = Math.min(48, now - (last || now));
      last = now;

      spawnIn -= dt;
      if (spawnIn <= 0 && links.length < 5) {
        spawnLink();
        spawnIn = 600 + Math.random() * 700;
      }

      draw(dt);
      requestAnimationFrame(loop);
    }

    sizeCanvas();
    seed();

    if (reduced) {
      /* one still frame, a few connections already made */
      for (var k = 0; k < 4; k++) spawnLink();
      links.forEach(function (l) { l.t = 1200; });
      draw(0);
    } else {
      var heroWatch = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !running) {
            running = true; last = 0;
            requestAnimationFrame(loop);
          } else if (!e.isIntersecting) {
            running = false;
          }
        });
      }, { threshold: 0 });

      heroWatch.observe(hero);
    }

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        sizeCanvas();
        seed();
        links = [];
      }, 180);
    }, { passive: true });
  }

  /* ---------- statement section: words light up as you scroll ---------- */

  var sayText = document.getElementById('sayText');
  var sayWords = [];

  if (sayText) {
    var keys = (sayText.dataset.key || '').split(',');

    sayWords = sayText.textContent.trim().split(/\s+/).map(function (word) {
      var span = document.createElement('span');
      span.className = 'w';
      /* a couple of words carry the point, so they land in accent */
      if (keys.some(function (k) { return k && word.toLowerCase().indexOf(k) === 0; })) {
        span.className += ' key';
      }
      span.textContent = word;
      return span;
    });

    sayText.textContent = '';
    sayWords.forEach(function (span, i) {
      sayText.appendChild(span);
      if (i < sayWords.length - 1) sayText.appendChild(document.createTextNode(' '));
    });
  }

  /* ---------- light that follows the cursor across cards ---------- */

  if (!reduced && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.card, .doc, .hero-card, .price, .chart');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    document.addEventListener('pointerout', function (e) {
      var card = e.target.closest && e.target.closest('.card, .doc, .hero-card, .price, .chart');
      if (card) card.style.removeProperty('--my');
    }, { passive: true });
  }

  /* ---------- scroll driven effects, all in one rAF loop ----------
     One listener, one frame of work. Doing these in separate scroll
     handlers makes the page stutter. */

  var progressFill = document.getElementById('progressFill');
  var blobs = document.querySelectorAll('.blob');
  var steps = document.querySelectorAll('.pstep');
  var panels = document.querySelectorAll('#howPanels .panel');
  var howFill = document.getElementById('howFill');
  var howNum = document.getElementById('howNum');
  var activeStep = -1;
  var queued = false;

  function frame() {
    queued = false;
    var y = window.scrollY;

    /* reading progress across the top */
    if (progressFill) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progressFill.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    }

    /* background shapes drift at different speeds */
    if (!reduced && y < window.innerHeight * 1.5) {
      blobs.forEach(function (b) {
        b.style.transform = 'translateY(' + (y * Number(b.dataset.depth || 0)).toFixed(1) + 'px)';
      });
    }

    /* statement section: light the words up as it scrolls past */
    if (sayWords.length) {
      var say = document.getElementById('say');
      var sr = say.getBoundingClientRect();
      var span = say.offsetHeight - window.innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, -sr.top / span)) : 0;
      var lit = Math.round(p * 1.35 * sayWords.length);

      sayWords.forEach(function (w, i) { w.classList.toggle('lit', i < lit); });
    }

    /* which step of "how it works" is in the reading zone */
    if (steps.length) {
      var line = window.innerHeight * 0.52;
      var next = 0;

      steps.forEach(function (s, i) {
        if (s.getBoundingClientRect().top <= line) next = i;
      });

      if (next !== activeStep) {
        activeStep = next;
        steps.forEach(function (s, i) { s.classList.toggle('on', i === next); });
        panels.forEach(function (p, i) { p.classList.toggle('on', i === next); });
        if (howFill) howFill.style.width = ((next + 1) / steps.length * 100) + '%';
        if (howNum) howNum.textContent = next + 1;
      }
    }
  }

  function onScrollFrame() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }

  if (progressFill || steps.length || blobs.length || sayWords.length) {
    window.addEventListener('scroll', onScrollFrame, { passive: true });
    window.addEventListener('resize', onScrollFrame, { passive: true });
    frame();
  }

  /* ---------- count the stat numbers up ---------- */

  var counters = document.querySelectorAll('[data-count]');

  if (counters.length && 'IntersectionObserver' in window && !reduced) {
    var counter = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        var el = entry.target;
        var target = Number(el.dataset.count);
        var start = performance.now();
        var ms = 900;

        var step = function (now) {
          var t = Math.min(1, (now - start) / ms);
          /* ease out so it slows as it lands */
          el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
          if (t < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
        counter.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { el.textContent = '0'; counter.observe(el); });
  }

  /* ---------- the two capture forms ----------
     Both the pilot signup and the doctor recruiting form work the same
     way: a toggle on top picks who you are, that shows and hides the
     fields that only apply to one of them, and the submit handler keeps
     the entry in this browser. One set of code runs both. */

  /* each toggle names the form it drives with data-for */
  document.querySelectorAll('.toggle[data-for]').forEach(function (group) {
    var target = document.getElementById(group.dataset.for);
    if (!target) return;

    var groupTabs = group.querySelectorAll('.tab');

    function setRole(role) {
      groupTabs.forEach(function (tab) {
        var on = tab.dataset.role === role;
        tab.classList.toggle('active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
      });

      target.querySelectorAll('[data-only]').forEach(function (field) {
        field.classList.toggle('hidden', field.dataset.only !== role);
      });

      var hidden = target.querySelector('input[name="role"]');
      if (hidden) hidden.value = role;
    }

    groupTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { setRole(tab.dataset.role); });
    });

    /* remember it so the submit handler can put the form back afterwards */
    target._setRole = setRole;
  });

  document.querySelectorAll('form.capture').forEach(function (form) {
    var note = form.querySelector('.form-note');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = form.name.value.trim();
      var email = form.email.value.trim();

      if (!name || !email || email.indexOf('@') < 1) {
        note.textContent = 'Add your name and a real email and we will take it from there.';
        note.classList.add('err');
        return;
      }

      note.classList.remove('err');

      var roleField = form.querySelector('input[name="role"]');
      var role = roleField ? roleField.value : 'student';

      var row = { role: role, at: new Date().toISOString() };
      new FormData(form).forEach(function (v, k) {
        if (typeof v === 'string' && v.trim()) row[k] = v.trim();
      });
      row._subject = form.dataset.subject || 'MedMatch form';

      /* Keep a copy in this browser as well. If the network is down at a
         demo we would rather have the entry here than nowhere. */
      try {
        var key = form.dataset.store || 'medmatch_entries';
        var saved = JSON.parse(localStorage.getItem(key) || '[]');
        saved.push(row);
        localStorage.setItem(key, JSON.stringify(saved));
      } catch (err) { /* private browsing or storage blocked, carry on */ }

      var btn = form.querySelector('button[type="submit"]');
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending'; }
      note.textContent = '';

      window.medmatchSend(row).then(function () {
        note.textContent = form.dataset['msg' + role.charAt(0).toUpperCase() + role.slice(1)]
          || 'Got it. We will be in touch.';
        form.reset();
        if (form._setRole) form._setRole(role);
      }).catch(function () {
        note.textContent = 'That did not send. Check your connection and try again, your details are not lost.';
        note.classList.add('err');
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  });

  /* ---------- landing page: grow the survey bars on scroll ---------- */

  var chart = document.querySelector('.chart');

  if (chart && 'IntersectionObserver' in window && !reduced) {
    var fills = chart.querySelectorAll('.bf');
    var widths = [];

    fills.forEach(function (fill) {
      widths.push(fill.style.width);
      fill.style.width = '0%';
      fill.style.transition = 'width .9s cubic-bezier(.22,.8,.3,1)';
    });

    var bars = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        fills.forEach(function (fill, i) {
          setTimeout(function () { fill.style.width = widths[i]; }, i * 90);
        });
        bars.disconnect();
      });
    }, { threshold: 0.3 });

    bars.observe(chart);
  }
})();
