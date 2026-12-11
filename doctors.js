/* MedMatch doctor browse page.
   The DOCTORS array below is made up sample data for our demo. Replace it
   with the real roster once we have signed physicians. Keep the same keys
   and everything on this page keeps working. */

var DOCTORS = [
  { id: 1,  name: 'Dr. R. Kapoor',    specialty: 'Cardiology',        practice: 'Private practice',  city: 'Santa Clara',   minAge: 16, hours: 4, days: 2,  spots: 2, when: 'Weekends',        blurb: 'Clinic mornings and echo reads. Happy to walk through what a cath lab day looks like.' },
  { id: 2,  name: 'Dr. M. Okafor',    specialty: 'Pediatrics',        practice: 'Community clinic',  city: 'San Jose',      minAge: 15, hours: 6, days: 4,  spots: 3, when: 'Weekday afternoons', blurb: 'Busy well child clinic. You will see a lot of patients in a short time.' },
  { id: 3,  name: 'Dr. L. Tran',      specialty: 'Family Medicine',   practice: 'Group practice',    city: 'Sunnyvale',     minAge: 14, hours: 4, days: 1,  spots: 1, when: 'Saturdays',        blurb: 'Good first shadow if you have never been in a clinic before. Low pressure.' },
  { id: 4,  name: 'Dr. S. Whitfield', specialty: 'Dermatology',       practice: 'Private practice',  city: 'Palo Alto',     minAge: 16, hours: 3, days: 6,  spots: 1, when: 'Friday mornings',  blurb: 'Procedure heavy. Biopsies and excisions most sessions.' },
  { id: 5,  name: 'Dr. A. Mehta',     specialty: 'Internal Medicine', practice: 'Hospital affiliated', city: 'Mountain View', minAge: 17, hours: 8, days: 9, spots: 2, when: 'Weekday mornings', blurb: 'Full rounding day. Long, but the closest thing to what residency actually is.' },
  { id: 6,  name: 'Dr. J. Alvarez',   specialty: 'Orthopedics',       practice: 'Group practice',    city: 'Fremont',       minAge: 16, hours: 5, days: 3,  spots: 2, when: 'Weekends',         blurb: 'Sports injury clinic. A lot of imaging review and casting.' },
  { id: 7,  name: 'Dr. P. Nair',      specialty: 'Neurology',         practice: 'Hospital affiliated', city: 'San Jose',    minAge: 17, hours: 6, days: 12, spots: 1, when: 'Thursdays',        blurb: 'Outpatient neuro. Expect long patient histories and careful exams.' },
  { id: 8,  name: 'Dr. H. Yamada',    specialty: 'Pediatrics',        practice: 'Private practice',  city: 'Cupertino',     minAge: 14, hours: 4, days: 5,  spots: 3, when: 'Weekday afternoons', blurb: 'Small practice, so you are never one of five students in the room.' },
  { id: 9,  name: 'Dr. C. Boateng',   specialty: 'Emergency Medicine', practice: 'Hospital affiliated', city: 'Redwood City', minAge: 18, hours: 6, days: 8, spots: 0, when: 'Weekend evenings', blurb: 'Observation only and strictly 18 plus. Fills up fast every term.' },
  { id: 10, name: 'Dr. E. Donnelly',  specialty: 'Family Medicine',   practice: 'Community clinic',  city: 'Milpitas',      minAge: 15, hours: 5, days: 2,  spots: 4, when: 'Saturdays',        blurb: 'Serves a mostly uninsured population. You will see what access actually means.' },
  { id: 11, name: 'Dr. N. Shah',      specialty: 'Cardiology',        practice: 'Hospital affiliated', city: 'Palo Alto',   minAge: 17, hours: 6, days: 14, spots: 1, when: 'Weekday mornings', blurb: 'Heart failure clinic plus time with the echo techs if the schedule allows.' },
  { id: 12, name: 'Dr. K. Oyelaran',  specialty: 'Dermatology',       practice: 'Group practice',    city: 'Campbell',      minAge: 15, hours: 3, days: 4,  spots: 2, when: 'Friday afternoons', blurb: 'General derm with a teaching bent. Explains as she goes.' }
];

(function () {
  'use strict';

  var grid = document.getElementById('grid');
  if (!grid) return;

  var qEl = document.getElementById('q');
  var cityEl = document.getElementById('city');
  var ageEl = document.getElementById('age');
  var sortEl = document.getElementById('sort');
  var chipsEl = document.getElementById('chips');
  var countEl = document.getElementById('count');
  var clearEl = document.getElementById('clear');

  var state = { q: '', city: '', age: '', sort: 'soon', specialty: 'All' };

  /* ---------- build the filter controls from the data ---------- */

  function unique(key) {
    var seen = [];
    DOCTORS.forEach(function (d) { if (seen.indexOf(d[key]) < 0) seen.push(d[key]); });
    return seen.sort();
  }

  unique('city').forEach(function (c) {
    var o = document.createElement('option');
    o.value = c; o.textContent = c;
    cityEl.appendChild(o);
  });

  ['All'].concat(unique('specialty')).forEach(function (s) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (s === 'All' ? ' on' : '');
    b.textContent = s;
    b.addEventListener('click', function () {
      state.specialty = s;
      chipsEl.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
      b.classList.add('on');
      render();
    });
    chipsEl.appendChild(b);
  });

  /* ---------- helpers ---------- */

  function initials(name) {
    var last = name.replace('Dr. ', '').split(' ').pop();
    return (name.replace('Dr. ', '').charAt(0) + last.charAt(0)).toUpperCase();
  }

  function availability(days) {
    if (days <= 3) return 'In about ' + days + (days === 1 ? ' day' : ' days');
    if (days <= 7) return 'About a week out';
    return 'About ' + Math.round(days / 7) + ' weeks out';
  }

  function fee(d) {
    /* Longer sessions and harder to get specialties sit higher in the range. */
    return Math.min(50, Math.max(20, 15 + d.hours * 5));
  }

  function statusOf(d) {
    if (d.spots === 0) return { cls: 'wait', text: 'Waitlist only' };
    if (d.spots === 1) return { cls: 'few', text: '1 spot left' };
    return { cls: 'open', text: 'Accepting students' };
  }

  /* ---------- filter, sort, render ---------- */

  function visible() {
    var q = state.q.toLowerCase().trim();

    var list = DOCTORS.filter(function (d) {
      if (state.specialty !== 'All' && d.specialty !== state.specialty) return false;
      if (state.city && d.city !== state.city) return false;
      if (state.age && Number(state.age) < d.minAge) return false;
      if (q) {
        var hay = (d.name + ' ' + d.specialty + ' ' + d.city + ' ' + d.practice).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === 'age') return a.minAge - b.minAge || a.days - b.days;
      if (state.sort === 'hours') return b.hours - a.hours;
      if (state.sort === 'name') return a.name.localeCompare(b.name);
      return a.days - b.days;
    });

    return list;
  }

  function render() {
    var list = visible();
    grid.innerHTML = '';

    countEl.innerHTML = list.length === 0
      ? 'No doctors match those filters'
      : '<strong>' + list.length + '</strong> of ' + DOCTORS.length + ' doctors match';

    if (list.length === 0) {
      grid.innerHTML = '<div class="empty"><h3>Nothing matches yet</h3>' +
        '<p>Try widening the age or clearing the city. Our roster is small on purpose, ' +
        'every doctor is recruited by hand.</p></div>';
      return;
    }

    list.forEach(function (d, i) {
      var s = statusOf(d);
      var card = document.createElement('article');
      card.className = 'doc' + (d.spots === 0 ? ' full' : '');

      card.innerHTML =
        '<div class="doc-head">' +
          '<div class="avatar">' + initials(d.name) + '</div>' +
          '<div>' +
            '<h3>' + d.name + '</h3>' +
            '<p class="doc-spec">' + d.specialty + '</p>' +
            '<p class="doc-place">' + d.practice + ' · ' + d.city + '</p>' +
          '</div>' +
        '</div>' +
        '<span class="badge ' + s.cls + '">' + s.text + '</span>' +
        '<p class="doc-blurb">' + d.blurb + '</p>' +
        '<ul class="doc-meta">' +
          '<li><span>Minimum age</span><strong>' + d.minAge + '</strong></li>' +
          '<li><span>Session length</span><strong>' + d.hours + ' hours</strong></li>' +
          '<li><span>Usually available</span><strong>' + d.when + '</strong></li>' +
          '<li><span>Next opening</span><strong>' + availability(d.days) + '</strong></li>' +
          '<li><span>Match fee</span><strong>$' + fee(d) + '</strong></li>' +
        '</ul>';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.textContent = d.spots === 0 ? 'Join waitlist' : 'Request match';
      btn.addEventListener('click', function () { openModal(d); });
      card.appendChild(btn);

      /* cards fade up one after another as the list redraws */
      card.style.animation = 'rise .5s cubic-bezier(.22,.8,.3,1) both';
      card.style.animationDelay = Math.min(i * 45, 400) + 'ms';

      grid.appendChild(card);
    });
  }

  qEl.addEventListener('input', function () { state.q = qEl.value; render(); });
  cityEl.addEventListener('change', function () { state.city = cityEl.value; render(); });
  ageEl.addEventListener('change', function () { state.age = ageEl.value; render(); });
  sortEl.addEventListener('change', function () { state.sort = sortEl.value; render(); });

  clearEl.addEventListener('click', function () {
    state = { q: '', city: '', age: '', sort: 'soon', specialty: 'All' };
    qEl.value = ''; cityEl.value = ''; ageEl.value = ''; sortEl.value = 'soon';
    chipsEl.querySelectorAll('.chip').forEach(function (c, i) {
      c.classList.toggle('on', i === 0);
    });
    render();
  });

  /* ---------- request modal ---------- */

  var overlay = document.getElementById('overlay');
  var modalDoc = document.getElementById('modalDoc');
  var modalForm = document.getElementById('modalForm');
  var modalDone = document.getElementById('modalDone');
  var doneMsg = document.getElementById('doneMsg');
  var rFee = document.getElementById('rFee');
  var rNote = document.getElementById('rNote');
  var form = document.getElementById('request');
  var current = null;
  var lastFocus = null;

  function openModal(d) {
    current = d;
    lastFocus = document.activeElement;

    modalDoc.innerHTML =
      '<div class="avatar">' + initials(d.name) + '</div>' +
      '<div><h3>' + d.name + '</h3>' +
      '<p class="muted">' + d.specialty + ' · ' + d.city + ' · ' + d.hours + ' hours</p></div>';

    rFee.textContent = '$' + fee(d);
    rNote.textContent = '';
    rNote.classList.remove('err');

    modalForm.hidden = false;
    modalDone.hidden = true;
    overlay.hidden = false;

    /* let the browser paint once so the transition runs */
    requestAnimationFrame(function () {
      overlay.classList.add('open');
      document.getElementById('rName').focus();
    });

    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { overlay.hidden = true; }, 220);
    if (lastFocus) lastFocus.focus();
  }

  document.getElementById('close').addEventListener('click', closeModal);
  document.getElementById('done2').addEventListener('click', closeModal);

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = document.getElementById('rName').value.trim();
    var email = document.getElementById('rEmail').value.trim();

    if (!name || !email || email.indexOf('@') < 1) {
      rNote.textContent = 'We need your name and a real email to pass along.';
      rNote.classList.add('err');
      return;
    }

    /* Demo only. Saved in this browser so we can show the list during a
       pitch. Point this at a real backend before launch, same as the
       signup form on the landing page. */
    try {
      var saved = JSON.parse(localStorage.getItem('medmatch_requests') || '[]');
      saved.push({
        doctor: current.name,
        specialty: current.specialty,
        name: name,
        email: email,
        grade: document.getElementById('rGrade').value,
        why: document.getElementById('rWhy').value.trim(),
        fee: fee(current),
        at: new Date().toISOString()
      });
      localStorage.setItem('medmatch_requests', JSON.stringify(saved));
    } catch (err) { /* storage blocked, fine */ }

    doneMsg.textContent = current.spots === 0
      ? 'You are on the waitlist for ' + current.name + '. We will tell you the moment a spot opens.'
      : current.name + ' usually replies within ' + current.days +
        (current.days === 1 ? ' day' : ' days') + '. We will email you either way, and nothing is charged until the shadowing is done.';

    form.reset();
    modalForm.hidden = true;
    modalDone.hidden = false;
  });

  render();
})();
