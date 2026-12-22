/* Glenferdinza · landing
   The cat is plain text in index.html. This file keeps the clock, the year and the app page clips. */
(function () {
  'use strict';

  // Local time in Yogyakarta
  var clock = document.getElementById('clock');
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
    var tick = function () { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 30000);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // App pages: the clips play once when they come into view, then stop on the last frame.
  // With reduced motion they wait for the button.
  var shots = document.querySelector('.app-shots');
  var clips = shots ? [].slice.call(shots.querySelectorAll('video')) : [];
  if (clips.length) {
    var again = shots.querySelector('.app-replay');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shown = function () { return clips.filter(function (v) { return v.offsetParent !== null; }); };
    var done = false, seen = false;
    var play = function () {
      shown().forEach(function (v) {
        if (v.ended) v.currentTime = 0;
        var p = v.play();
        if (p && p.catch) p.catch(function () { again.textContent = 'Play'; again.hidden = false; });
      });
    };
    shown().forEach(function (v) { v.preload = 'auto'; });
    clips.forEach(function (v) {
      v.addEventListener('ended', function () {
        if (shown().every(function (c) { return c.ended; })) { done = true; again.textContent = 'Replay'; again.hidden = false; }
      });
    });
    again.addEventListener('click', function () { again.hidden = true; done = false; play(); });
    if (still) {
      again.textContent = 'Play';
      again.hidden = false;
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var on = es[0].isIntersecting;
        if (on && !done && (!seen || again.hidden)) { seen = true; play(); }
        if (!on) shown().forEach(function (v) { if (!v.paused) v.pause(); });
      }, { threshold: 0.4 }).observe(shots);
    } else {
      play();
    }
  }
})();
