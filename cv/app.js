// Glenferdinza · CV
// "Save as PDF" opens the print dialog; the print stylesheet lays the page out as an A4 sheet.
(function () {
  'use strict';
  var btn = document.getElementById('save-pdf');
  if (btn) btn.addEventListener('click', function () { window.print(); });

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
