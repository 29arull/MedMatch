/* MedMatch shared behavior. Loaded on every page.
   Each block checks whether its elements exist, so this file is safe to
   include anywhere. */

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

  if (progressFill || steps.length || blobs.length) {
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

  /* ---------- landing page: student / physician toggle ---------- */

  var tabs = document.querySelectorAll('.tab[data-role]');
  var roleInput = document.getElementById('role');

  function setRole(role) {
    tabs.forEach(function (tab) {
      var on = tab.dataset.role === role;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    document.querySelectorAll('[data-only]').forEach(function (field) {
      field.classList.toggle('hidden', field.dataset.only !== role);
    });

    if (roleInput) roleInput.value = role;
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { setRole(tab.dataset.role); });
  });

  /* ---------- landing page: signup form ---------- */

  var form = document.getElementById('signup');
  var note = document.getElementById('formNote');

  if (form) {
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

      /* TODO before we collect real signups: point this at a form backend.
         Formspree is the quickest. Make a free form, then replace the block
         below with:

           fetch('https://formspree.io/f/YOUR_ID', {
             method: 'POST',
             headers: { 'Accept': 'application/json' },
             body: new FormData(form)
           }).then(done).catch(failed);

         Until then nothing leaves the browser. Signups are kept in
         localStorage so we can check them during a demo by running
         JSON.parse(localStorage.getItem('medmatch_signups')) in the console. */

      try {
        var saved = JSON.parse(localStorage.getItem('medmatch_signups') || '[]');
        saved.push({
          role: roleInput ? roleInput.value : 'student',
          name: name,
          email: email,
          at: new Date().toISOString()
        });
        localStorage.setItem('medmatch_signups', JSON.stringify(saved));
      } catch (err) { /* private browsing or storage blocked, carry on */ }

      var role = roleInput ? roleInput.value : 'student';
      note.textContent = role === 'doctor'
        ? 'Thanks. We will email you this week to set up a short call.'
        : 'You are on the list. We will reach out as soon as we have a doctor who fits.';

      form.reset();
      setRole(role);
    });
  }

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
