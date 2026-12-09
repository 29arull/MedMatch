/* MedMatch landing page behavior.
   Two things happen here: the student/physician toggle on the signup form,
   and the form submit. */

(function () {
  'use strict';

  /* ---------- student / physician toggle ---------- */

  var tabs = document.querySelectorAll('.tab');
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
    tab.addEventListener('click', function () {
      setRole(tab.dataset.role);
    });
  });

  /* ---------- signup form ---------- */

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
         Formspree is the quickest option. Make a free form, then replace the
         block below with:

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
      } catch (err) {
        /* private browsing or storage blocked. Not a problem, carry on. */
      }

      var role = roleInput ? roleInput.value : 'student';
      note.textContent = role === 'doctor'
        ? 'Thanks. We will email you this week to set up a short call.'
        : 'You are on the list. We will reach out as soon as we have a doctor who fits.';

      form.reset();
      setRole(role);
    });
  }

  /* ---------- animate the bars when the chart scrolls into view ---------- */

  var chart = document.querySelector('.chart');

  if (chart && 'IntersectionObserver' in window) {
    var fills = chart.querySelectorAll('.bf');
    var widths = [];

    fills.forEach(function (fill) {
      widths.push(fill.style.width);
      fill.style.width = '0%';
      fill.style.transition = 'width .9s cubic-bezier(.22,.8,.3,1)';
    });

    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        fills.forEach(function (fill, i) {
          setTimeout(function () { fill.style.width = widths[i]; }, i * 90);
        });
        seen.disconnect();
      });
    }, { threshold: 0.3 });

    seen.observe(chart);
  }
})();
