/* Glenferdinza · landing
   The cat is a mask: '#' cells are filled with characters of a line of code, 'O' are eyes,
   'v' the nose. Only the tail cells change between frames, so the body text never jumps.
   It redraws one small <pre> a few times a second and stops when it is off screen,
   when the tab is hidden, or when the visitor prefers reduced motion. */
(function () {
  'use strict';

  var BODY = [
    "       #                           #",
    "       ###                       ###",
    "      ######                   ######",
    "      ########               ########",
    "      ###############################",
    "     #################################",
    "     #################################",
    "     #################################",
    "    ######### OO ######### OO #########",
    "     #################################",
    "      ###############vv##############",
    "        ###########################",
    "             #################",
    "           #####################",
    "        ###########################",
    "       #############################",
    "      ###############################",
    "     #################################",
    "     #################################",
    "     #################################",
    "      ###############################",
    "       #############################",
    "         #########################",
    "           ########     ########"
  ];

  // Tail rows per frame (same size as BODY). Frame 0 is the resting pose.
  var TAILS = [
  [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "                                           ###",
      "                                            ###",
      "                                            ###",
      "                                            ###",
      "                                            ###",
      "                                            ###",
      "                                            ###",
      "                                           ####",
      "                                          ####",
      "                                     ########",
      "                                  #########",
      "                                   ###",
      ""
    ],
  [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "                                               ###",
      "                                                ##",
      "                                                ###",
      "                                                ###",
      "                                               ###",
      "                                               ###",
      "                                              ####",
      "                                            #####",
      "                                      #########",
      "                                  ###########",
      "                                   ####",
      ""
    ],
  [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "                                        ##",
      "                                        ###",
      "                                         ###",
      "                                         ###",
      "                                          ###",
      "                                          ###",
      "                                          ###",
      "                                          ###",
      "                                         ###",
      "                                        ####",
      "                                    #######",
      "                                  #######",
      "                                   ##",
      ""
    ]
  ];
  var WAG = [0, 1, 0, 2];

  var CODE = 'const cat=feed(portion);if(hungry){meow();}while(awake){purr();}return 0;';
  var TAIL_CODE = '~purr()=>{wag;}';
  var WIDTH = 52;

  function esc(ch) {
    return ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch;
  }

  function frame(tail, blink) {
    var k = 0, j = 0, rows = [];
    for (var r = 0; r < BODY.length; r++) {
      var line = '', plain = '', tailRow = TAILS[tail][r] || '';
      for (var c = 0; c < WIDTH; c++) {
        var m = BODY[r].charAt(c) || ' ';
        if (m === '#') {
          plain += esc(CODE.charAt(k++ % CODE.length));
        } else if (m === 'O') {
          line += plain + '<span class="e">' + (blink ? '-' : 'O') + '</span>'; plain = '';
        } else if (m === 'v') {
          line += plain + '<span class="n">w</span>'; plain = '';
        } else if (tailRow.charAt(c) === '#') {
          line += plain + '<span class="t">' + esc(TAIL_CODE.charAt(j++ % TAIL_CODE.length)) + '</span>'; plain = '';
        } else {
          plain += ' ';
        }
      }
      rows.push((line + plain).replace(/\s+$/, ''));
    }
    return rows.join('\n');
  }

  var cat = document.getElementById('cat');
  if (cat) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var step = 0, blink = false, onScreen = true, wagTimer = null, blinkTimer = null;

    var draw = function () { cat.innerHTML = frame(WAG[step % WAG.length], blink); };
    draw();

    var running = function () { return onScreen && !document.hidden; };

    var scheduleBlink = function () {
      clearTimeout(blinkTimer);
      blinkTimer = setTimeout(function () {
        if (running()) {
          blink = true; draw();
          setTimeout(function () {
            blink = false; draw();
            // Now and then a double blink
            if (Math.random() < 0.25) {
              setTimeout(function () { blink = true; draw(); setTimeout(function () { blink = false; draw(); }, 120); }, 180);
            }
          }, 130);
        }
        scheduleBlink();
      }, 2600 + Math.random() * 3400);
    };

    var start = function () {
      if (reduce || wagTimer) return;
      wagTimer = setInterval(function () { if (running()) { step++; draw(); } }, 420);
      scheduleBlink();
    };
    var stop = function () {
      clearInterval(wagTimer); clearTimeout(blinkTimer); wagTimer = null;
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(cat);
    } else {
      start();
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else if (onScreen) start();
    });
  }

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
})();
