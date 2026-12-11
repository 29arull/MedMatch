/* MedMatch doctor browse page.
   The DOCTORS array below is made up sample data for our demo. Replace it
   with the real roster once we have signed physicians. Keep the same keys
   and everything on this page keeps working. */

var DOCTORS = [
  { id: 1,  name: 'Dr. J. J. Jonah',    specialty: 'Cardiology',        practice: 'Private practice',  city: 'Santa Clara',   minAge: 16, hours: 4, days: 2,  spots: 2, when: 'Weekends',        blurb: 'Clinic mornings and echo reads. Happy to walk through what a cath lab day looks like.' },
  { id: 2,  name: 'Dr. J. Alberts',    specialty: 'Pediatrics',        practice: 'Community clinic',  city: 'San Jose',      minAge: 15, hours: 6, days: 4,  spots: 3, when: 'Weekday afternoons', blurb: 'Busy well child clinic. You will see a lot of patients in a short time.' },
  { id: 3,  name: 'Dr. K. Li',      specialty: 'Family Medicine',   practice: 'Group practice',    city: 'Sunnyvale',     minAge: 14, hours: 4, days: 1,  spots: 1, when: 'Saturdays',        blurb: 'Good first shadow if you have never been in a clinic before. Low pressure.' },
  { id: 4,  name: 'Dr. H. Alberts', specialty: 'Dermatology',       practice: 'Private practice',  city: 'Palo Alto',     minAge: 16, hours: 3, days: 6,  spots: 1, when: 'Friday mornings',  blurb: 'Procedure heavy. Biopsies and excisions most sessions.' },
  { id: 5,  name: 'Dr. Q. Song',     specialty: 'Internal Medicine', practice: 'Hospital affiliated', city: 'Mountain View', minAge: 17, hours: 8, days: 9, spots: 2, when: 'Weekday mornings', blurb: 'Full rounding day. Long, but the closest thing to what residency actually is.' },
  { id: 6,  name: 'Dr. A. Logesh',   specialty: 'Orthopedics',       practice: 'Group practice',    city: 'San Jose',       minAge: 16, hours: 5, days: 3,  spots: 2, when: 'Weekends',         blurb: 'Sports injury clinic. A lot of imaging review and casting.' },
  { id: 7,  name: 'Dr. M. Ali',      specialty: 'Neurology',         practice: 'Hospital affiliated', city: 'Fremont',    minAge: 17, hours: 6, days: 12, spots: 1, when: 'Thursdays',        blurb: 'Outpatient neuro. Expect long patient histories and careful exams.' },
  { id: 8,  name: 'Dr. D. Mann',    specialty: 'Pediatrics',        practice: 'Private practice',  city: 'Cupertino',     minAge: 14, hours: 4, days: 5,  spots: 3, when: 'Weekday afternoons', blurb: 'Small practice, so you are never one of five students in the room.' },
  { id: 9,  name: 'Dr. R. DeGoma',   specialty: 'Emergency Medicine', practice: 'Private practice', city: 'Redwood City', minAge: 18, hours: 6, days: 8, spots: 0, when: 'Weekend evenings', blurb: 'Observation only and strictly 18 plus. Fills up fast every term.' },
  { id: 10, name: 'Dr. O. MacDonald',  specialty: 'Family Medicine',   practice: 'Community clinic',  city: 'Milpitas',      minAge: 15, hours: 5, days: 2,  spots: 4, when: 'Saturdays',        blurb: 'Serves a mostly uninsured population. You will see what access actually means.' },
  { id: 11, name: 'Dr. Y. Yang',      specialty: 'Cardiology',        practice: 'Hospital affiliated', city: 'Newark',   minAge: 17, hours: 6, days: 14, spots: 1, when: 'Weekday mornings', blurb: 'Heart failure clinic plus time with the echo techs if the schedule allows.' },
  { id: 12, name: 'Dr. A. M. Emory',  specialty: 'OB/GYN',       practice: 'Group practice',    city: 'Campbell',      minAge: 15, hours: 3, days: 4,  spots: 2, when: 'Friday afternoons', blurb: 'OB/GYN who explains as she goes.' }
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

  /* ---------- small helpers ---------- */

  function initials(name) {
    var bare = name.replace('Dr. ', '').split(' ');
    return (bare[0].charAt(0) + bare[bare.length - 1].charAt(0)).toUpperCase();
  }

  function availability(days) {
    if (days <= 3) return 'In about ' + days + (days === 1 ? ' day' : ' days');
    if (days <= 7) return 'About a week out';
    return 'About ' + Math.round(days / 7) + ' weeks out';
  }

  function fee(d) {
    /* longer sessions sit higher in the 20 to 50 range */
    return Math.min(50, Math.max(20, 15 + d.hours * 5));
  }

  function statusOf(d) {
    if (d.spots === 0) return { cls: 'wait', text: 'Waitlist only' };
    if (d.spots === 1) return { cls: 'few', text: '1 spot left' };
    return { cls: 'open', text: 'Accepting students' };
  }

  /* Which weekdays this doctor actually hosts on, read out of their
     availability text. Sunday is 0. */
  function hostDays(when) {
    var w = when.toLowerCase();
    if (w.indexOf('saturday') > -1) return [6];
    if (w.indexOf('friday') > -1) return [5];
    if (w.indexOf('thursday') > -1) return [4];
    if (w.indexOf('weekend') > -1) return [0, 6];
    if (w.indexOf('weekday') > -1) return [1, 2, 3, 4, 5];
    return [1, 2, 3, 4, 5, 6];
  }

  function startTime(when) {
    var w = when.toLowerCase();
    if (w.indexOf('afternoon') > -1) return '1:00 PM';
    if (w.indexOf('evening') > -1) return '5:00 PM';
    return '9:00 AM';
  }

  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* Four real dates this doctor could take, starting from their next
     opening and landing only on days they actually host. */
  function sessionDates(d) {
    var ok = hostDays(d.when);
    var cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    cursor.setDate(cursor.getDate() + d.days);

    var out = [];
    var guard = 0;

    while (out.length < 4 && guard < 120) {
      if (ok.indexOf(cursor.getDay()) > -1) {
        out.push(new Date(cursor));
        cursor.setDate(cursor.getDate() + 6);
      }
      cursor.setDate(cursor.getDate() + 1);
      guard++;
    }

    return out;
  }

  function fmtDate(dt) {
    return DAY[dt.getDay()] + ', ' + MON[dt.getMonth()] + ' ' + dt.getDate();
  }

  /* How many doctors would take a student of this age */
  function openToAge(age) {
    return DOCTORS.filter(function (d) { return d.minAge <= age && d.spots > 0; }).length;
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
    chipsEl.querySelectorAll('.chip').forEach(function (c, i) { c.classList.toggle('on', i === 0); });
    render();
  });

  /* =====================================================================
     THE REQUEST FLOW
     Three steps: pick a session, tell us about you, confirm. Each step
     only lets you past once it has what it needs.
     ===================================================================== */

  var overlay = document.getElementById('overlay');
  var modal = document.getElementById('modal');
  var modalDoc = document.getElementById('modalDoc');
  var stepbar = document.getElementById('stepbar');
  var slotsEl = document.getElementById('slots');
  var whenHint = document.getElementById('whenHint');
  var eligEl = document.getElementById('elig');
  var reviewEl = document.getElementById('review');
  var refEl = document.getElementById('ref');
  var doneMsg = document.getElementById('doneMsg');
  var modalTitle = document.getElementById('modalTitle');

  var current = null;
  var chosen = null;
  var step = 1;
  var lastFocus = null;

  function goStep(n) {
    step = n;

    modal.querySelectorAll('.step').forEach(function (s) {
      s.hidden = Number(s.dataset.step) !== n;
    });

    stepbar.querySelectorAll('li').forEach(function (li, i) {
      li.classList.toggle('on', i === n - 1);
      li.classList.toggle('done', i < n - 1);
    });

    stepbar.hidden = n > 3;

    modalTitle.textContent = n === 4
      ? 'Request sent'
      : (current && current.spots === 0 ? 'Join the waitlist' : 'Request a match');

    modal.scrollTop = 0;
  }

  function openModal(d) {
    current = d;
    chosen = null;
    lastFocus = document.activeElement;

    modalDoc.innerHTML =
      '<div class="avatar">' + initials(d.name) + '</div>' +
      '<div><h3>' + d.name + '</h3>' +
      '<p class="muted">' + d.specialty + ' · ' + d.city + ' · ' + d.hours + ' hour session</p></div>' +
      '<span class="modal-fee">$' + fee(d) + '</span>';

    /* step 1: the sessions they could actually take */
    whenHint.textContent = d.name + ' hosts on ' + d.when.toLowerCase() +
      '. Sessions run ' + d.hours + ' hours, starting at ' + startTime(d.when) + '.';

    slotsEl.innerHTML = '';
    sessionDates(d).forEach(function (dt, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot';
      b.innerHTML = '<strong>' + fmtDate(dt) + '</strong>' +
                    '<span>' + startTime(d.when) + ' · ' + d.hours + ' hrs</span>' +
                    (i === 0 ? '<em>Soonest</em>' : '');
      b.addEventListener('click', function () {
        slotsEl.querySelectorAll('.slot').forEach(function (s) { s.classList.remove('on'); });
        b.classList.add('on');
        chosen = fmtDate(dt);
        document.getElementById('slotNote').textContent = '';
      });
      slotsEl.appendChild(b);
    });

    document.getElementById('slotNote').textContent = '';
    document.getElementById('request').reset();
    eligEl.hidden = true;

    goStep(1);
    overlay.hidden = false;

    requestAnimationFrame(function () {
      overlay.classList.add('open');
      slotsEl.querySelector('.slot').focus();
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

  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  /* step 1 continue */
  document.getElementById('toStep2').addEventListener('click', function () {
    if (!chosen) {
      document.getElementById('slotNote').textContent = 'Pick a date to continue.';
      return;
    }
    goStep(2);
    document.getElementById('rName').focus();
  });

  /* live age check as soon as they pick one */
  var ageSel = document.getElementById('rAge');

  ageSel.addEventListener('change', function () {
    var age = Number(ageSel.value);
    if (!age || !current) { eligEl.hidden = true; return; }

    eligEl.hidden = false;

    if (age >= current.minAge) {
      eligEl.className = 'elig ok';
      eligEl.textContent = 'You meet the minimum age of ' + current.minAge + ' for this placement.';
    } else {
      var n = openToAge(age);
      eligEl.className = 'elig no';
      eligEl.textContent = current.name + ' requires ' + current.minAge + ' or older. ' +
        (n > 0
          ? n + ' other ' + (n === 1 ? 'doctor takes' : 'doctors take') + ' students your age. Close this and filter by your age to see them.'
          : 'Nobody on the current roster takes students your age yet.');
    }
  });

  /* step 2 continue, builds the review */
  document.getElementById('toStep3').addEventListener('click', function () {
    var name = document.getElementById('rName').value.trim();
    var email = document.getElementById('rEmail').value.trim();
    var age = Number(ageSel.value);
    var note = document.getElementById('rNote');

    if (!name || !email || email.indexOf('@') < 1) {
      note.textContent = 'We need your name and a real email to pass along.';
      note.classList.add('err');
      return;
    }

    if (!age) {
      note.textContent = 'Pick your age so we can check the minimum.';
      note.classList.add('err');
      return;
    }

    if (age < current.minAge) {
      note.textContent = 'This placement has an age minimum you do not meet yet.';
      note.classList.add('err');
      return;
    }

    note.textContent = '';
    note.classList.remove('err');

    reviewEl.innerHTML =
      row('Doctor', current.name) +
      row('Specialty', current.specialty) +
      row('Where', current.practice + ', ' + current.city) +
      row('Session', chosen + ' at ' + startTime(current.when)) +
      row('Length', current.hours + ' hours') +
      row('Student', name + ', age ' + age) +
      row('Age minimum', 'Met', 'yes') +
      row('Forms to sign', 'Liability waiver, parent consent') +
      row('Match fee', '$' + fee(current));

    goStep(3);
  });

  function row(k, v, cls) {
    return '<div class="rev-row"><span>' + k + '</span><strong' +
      (cls ? ' class="' + cls + '"' : '') + '>' + v + '</strong></div>';
  }

  /* back buttons */
  modal.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { goStep(Number(b.dataset.back)); });
  });

  /* step 3 confirm */
  document.getElementById('confirm').addEventListener('click', function () {
    var name = document.getElementById('rName').value.trim();
    var email = document.getElementById('rEmail').value.trim();

    /* a reference people can quote back at us */
    var code = 'MM-';
    for (var i = 0; i < 4; i++) code += 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random() * 32) | 0];

    var row = {
      _subject: 'MedMatch match request · ' + current.name,
      reference: code,
      doctor: current.name,
      specialty: current.specialty,
      session: chosen,
      name: name,
      email: email,
      age: ageSel.value,
      grade: document.getElementById('rGrade').value,
      why: document.getElementById('rWhy').value.trim(),
      fee: fee(current),
      at: new Date().toISOString()
    };

    /* Keep a local copy too, so a dead network at a demo does not lose it. */
    try {
      var saved = JSON.parse(localStorage.getItem('medmatch_requests') || '[]');
      saved.push(row);
      localStorage.setItem('medmatch_requests', JSON.stringify(saved));
    } catch (err) { /* storage blocked, fine */ }

    var btn = this;
    var label = btn.textContent;
    var err = document.getElementById('confirmNote');
    btn.disabled = true;
    btn.textContent = 'Sending';
    err.textContent = '';

    window.medmatchSend(row).then(function () {
      refEl.textContent = code;

      doneMsg.textContent = current.spots === 0
        ? 'You are on the waitlist for ' + current.name + '. We will email you the moment a spot opens.'
        : 'We have sent this to ' + current.name + '. They usually reply within ' +
          current.days + (current.days === 1 ? ' day' : ' days') + '.';

      goStep(4);
    }).catch(function () {
      err.textContent = 'That did not send. Check your connection and try again, nothing was lost.';
    }).then(function () {
      btn.disabled = false;
      btn.textContent = label;
    });
  });

  render();
})();
