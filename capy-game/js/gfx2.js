/* Grafik für Etappe 2: Dorf (Gebäude, Brunnen, Marktstand ...), Freunde, Fundstücke, Herzen.
   Wie in gfx.js: alles im Code gezeichnet, später durch Bilddateien ersetzbar. */
(function () {
  'use strict';
  var KG = window.KG, P = KG.P, Pix = KG.Pix;

  // ---- Mini-Schrift 3x5 für Schilder und Karten (nur Großbuchstaben, Zahlen, wenige Zeichen) ----
  var G5 = {
    A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
    D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
    G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
    J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
    M: ['#.#', '###', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
    P: ['##.', '#.#', '##.', '#..', '#..'], Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
    S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'],
    V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
    '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['##.', '..#', '.#.', '#..', '###'],
    '3': ['##.', '..#', '.#.', '..#', '##.'], '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '##.', '..#', '##.'],
    '6': ['.##', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'], '8': ['###', '#.#', '###', '#.#', '###'],
    '9': ['###', '#.#', '###', '..#', '##.'], '!': ['.#.', '.#.', '.#.', '...', '.#.'], '?': ['##.', '..#', '.#.', '...', '.#.'],
    ':': ['...', '.#.', '...', '.#.', '...'], '.': ['...', '...', '...', '...', '.#.'], '-': ['...', '...', '###', '...', '...'],
    ' ': ['...', '...', '...', '...', '...']
  };
  function textW(s) { return s.length * 4 - 1; }
  function text(p, x, y, s, c) {
    for (var i = 0; i < s.length; i++) {
      var g = G5[s[i].toUpperCase()] || G5[' '];
      for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (g[r][q] === '#') p.set(x + i * 4 + q, y + r, c);
    }
  }
  function tri(p, x0, y0, x1, y1, x2, y2, c) {
    var minx = Math.floor(Math.min(x0, x1, x2)), maxx = Math.ceil(Math.max(x0, x1, x2));
    var miny = Math.floor(Math.min(y0, y1, y2)), maxy = Math.ceil(Math.max(y0, y1, y2));
    var d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    for (var y = miny; y <= maxy; y++) for (var x = minx; x <= maxx; x++) {
      var px = x + 0.5, py = y + 0.5;
      var a = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / d, b = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / d, cc = 1 - a - b;
      if (a >= 0 && b >= 0 && cc >= 0) p.set(x, y, c);
    }
  }
  KG.Pixfont = { text: text, width: textW, glyphs: G5 };
  KG.tri = tri;

  // ---- Gebäude (7 Kacheln breit, 6 hoch; Tür = 1 Kachel in der Mitte unten) ----------------
  function building(kind) {
    var tw = 7, WP = tw * 16, p = new Pix(WP + 2, 98), ox = 1, oy = 1, x, y;
    function X(v) { return v + ox; } function Y(v) { return v + oy; }
    var C = {
      schule: { wall: '#c8b88a', line: '#a8986a', roof: P.roof, roofD: P.roofDark, roofL: P.roofLight, sign: 'SCHULE' },
      museum: { wall: '#a4a49a', line: '#8a8a80', roof: '#5e6a72', roofD: '#48535a', roofL: '#74828c', sign: 'MUSEUM' },
      laden: { wall: P.wood, line: P.woodDark, roof: P.roof, roofD: P.roofDark, roofL: P.roofLight, sign: 'KARTEN' }
    }[kind];
    // Wand
    p.rect(X(6), Y(40), WP - 12, 56, C.wall);
    if (kind === 'museum') {
      for (y = 44; y < 86; y += 8) { p.rect(X(6), Y(y), WP - 12, 1, C.line); for (x = 6 + ((y / 8) % 2) * 7; x < WP - 6; x += 14) p.rect(X(x), Y(y), 1, 8, C.line); }
    } else for (x = 6; x < WP - 6; x += 8) { p.rect(X(x), Y(40), 1, 56, C.line); if (kind === 'laden') p.rect(X(x + 3), Y(52), 1, 30, P.woodLight); }
    // Sockel
    p.rect(X(4), Y(86), WP - 8, 10, P.stone); p.rect(X(4), Y(86), WP - 8, 1, P.stoneLight); p.rect(X(4), Y(91), WP - 8, 1, P.stoneDark);
    for (x = 6; x < WP - 6; x += 12) { p.rect(X(x), Y(87), 1, 4, P.stoneDark); p.rect(X(x + 6), Y(92), 1, 4, P.stoneDark); }
    // Schornstein (Schule) hinter dem Dach
    if (kind === 'schule') { p.rect(X(82), Y(2), 10, 26, P.stone); p.rect(X(82), Y(2), 10, 2, P.stoneLight); p.rect(X(91), Y(4), 1, 24, P.stoneDark); }
    // Fenster
    [22, 90].forEach(function (cx) {
      p.rect(X(cx - 10), Y(56), 20, 18, P.woodDark);
      p.rect(X(cx - 8), Y(58), 16, 14, kind === 'laden' ? '#2e2a22' : P.water);
      if (kind === 'laden') {
        [[cx - 7, '#d8493a'], [cx - 1, '#e8c84a'], [cx + 4, '#8aa6d8']].forEach(function (a) { p.rect(X(a[0]), Y(60), 4, 7, a[1]); p.rect(X(a[0]), Y(60), 4, 1, '#ffffff'); p.rect(X(a[0] + 1), Y(63), 2, 2, P.woodDeep); });
        p.rect(X(cx - 8), Y(70), 16, 2, P.woodDeep);
      } else {
        p.rect(X(cx - 1), Y(58), 2, 14, P.woodDark); p.rect(X(cx - 8), Y(64), 16, 2, P.woodDark);
        p.rect(X(cx - 7), Y(59), 4, 1, P.waterLight); p.rect(X(cx + 2), Y(67), 4, 1, P.waterLight);
      }
      p.rect(X(cx - 11), Y(74), 22, 4, P.woodDeep); p.rect(X(cx - 11), Y(74), 22, 1, P.wood);
      [[1, P.yellow], [6, P.pink], [11, P.white], [16, P.blue]].forEach(function (a) { p.rect(X(cx - 11 + a[0]), Y(72), 2, 2, a[1]); p.set(X(cx - 11 + a[0]), Y(73), P.leaf); });
    });
    // Tür
    p.rect(X(46), Y(62), 20, 34, P.woodDark); p.ell(X(56), Y(68), 10, 7, P.woodDark);
    p.rect(X(48), Y(66), 16, 30, P.wood); p.ell(X(56), Y(68), 8, 6, P.wood);
    for (x = 52; x < 64; x += 4) p.rect(X(x), Y(62), 1, 34, P.woodDark);
    p.rect(X(50), Y(66), 1, 30, P.woodLight); p.rect(X(60), Y(80), 2, 2, P.hay);
    // Säulen (Museum)
    if (kind === 'museum') [[36, 'l'], [70, 'r']].forEach(function (a) {
      var cx = a[0];
      p.rect(X(cx), Y(54), 8, 38, '#c4c4ba'); p.rect(X(cx + 6), Y(54), 2, 38, '#a4a49a'); p.rect(X(cx), Y(54), 1, 38, '#dcdcd2');
      p.rect(X(cx - 2), Y(50), 12, 5, '#d0d0c6'); p.rect(X(cx - 2), Y(54), 12, 1, '#a4a49a'); p.rect(X(cx - 2), Y(90), 12, 3, '#d0d0c6');
    });
    // Dach
    for (y = 4; y <= 46; y++) {
      var t = (y - 4) / 42, x0 = Math.round(16 - 14 * t), x1 = Math.round(WP - 16 + 14 * t);
      p.rect(X(x0), Y(y), x1 - x0 + 1, 1, C.roof);
      if ((y - 4) % 6 === 5) p.rect(X(x0), Y(y), x1 - x0 + 1, 1, C.roofD);
      else { var row = Math.floor((y - 4) / 6); for (var sx = x0 + (row % 2) * 5; sx <= x1; sx += 10) p.rect(X(sx), Y(y), 1, 1, C.roofD); }
      if (y < 7) p.rect(X(x0), Y(y), x1 - x0 + 1, 1, C.roofL);
    }
    p.rect(X(0), Y(46), WP, 1, C.roofL); p.rect(X(0), Y(47), WP, 2, C.roofD);
    p.rect(X(6), Y(49), WP - 12, 3, P.woodDeep);
    // Schild
    var sw = textW(C.sign) + 6;
    if (kind === 'laden') {
      // gestreifte Markise
      for (x = 6; x < WP - 6; x += 8) {
        var col = ((x - 6) / 8) % 2 ? '#d8c8a0' : '#8a4a38';
        p.rect(X(x), Y(50), 8, 8, col); p.ell(X(x + 4), Y(58), 4, 3, col);
      }
      p.rect(X(6), Y(50), WP - 12, 1, '#6e382a');
      p.rect(X(56 - sw / 2), Y(22), sw, 11, P.woodLight); p.rect(X(56 - sw / 2), Y(32), sw, 1, P.woodDark); p.rect(X(56 - sw / 2), Y(22), sw, 1, P.sandLight);
      text(p, X(56 - sw / 2 + 3), Y(25), C.sign, P.woodDeep);
    } else {
      p.rect(X(56 - sw / 2), Y(52), sw, 9, P.woodLight); p.rect(X(56 - sw / 2), Y(60), sw, 1, P.woodDark); p.rect(X(56 - sw / 2), Y(52), sw, 1, P.sandLight);
      text(p, X(56 - sw / 2 + 3), Y(54), C.sign, P.woodDeep);
    }
    p.outline(P.line);
    return KG.mk(p, 57, 97);
  }

  function schildBald() {   // "BALD" Schild am Museumstür (solange zu)
    var p = new Pix(30, 16), s = 'BALD';
    p.rect(2, 2, 24, 9, P.woodLight); p.rect(2, 10, 24, 1, P.woodDark);
    text(p, 5, 4, s, P.woodDeep); p.rect(13, 0, 2, 2, P.woodDark);
    p.outline(P.line); return KG.mk(p, 14, 13);
  }

  function marktstand() {    // 4 x 3 Kacheln
    var p = new Pix(66, 50), x;
    p.rect(4, 22, 58, 22, P.wood); for (x = 8; x < 62; x += 8) p.rect(x, 22, 1, 22, P.woodDark);
    p.rect(4, 22, 58, 2, P.woodLight); p.rect(4, 42, 58, 2, P.woodDark);
    // Auslage
    p.rect(6, 17, 54, 6, P.woodDark);
    for (x = 8; x < 58; x += 6) {
      var k = (x / 6) % 3;
      if (k === 0) { p.ell(x + 2, 17, 3, 3, P.red); p.set(x + 1, 16, P.redLight); }
      else if (k === 1) { p.ell(x + 2, 17, 3, 3, P.cabbage); p.set(x + 1, 16, P.cabbageLight); }
      else { p.rect(x, 14, 2, 6, P.orange); p.rect(x + 3, 15, 2, 5, P.orange); p.set(x, 13, P.leaf); p.set(x + 3, 14, P.leaf); }
    }
    // Pfosten und Markise
    p.rect(3, 6, 3, 38, P.woodDark); p.rect(60, 6, 3, 38, P.woodDark);
    for (x = 2; x < 64; x += 8) { var c = ((x - 2) / 8) % 2 ? '#d8c8a0' : '#4a6a3a'; p.rect(x, 4, 8, 8, c); p.ell(x + 4, 12, 4, 3, c); }
    p.rect(2, 4, 62, 1, '#35502e');
    p.outline(P.line); return KG.mk(p, 33, 47);
  }

  function brunnen() {       // 2 x 2 Kacheln
    var p = new Pix(36, 44);
    p.ell(18, 33, 16, 9, P.stoneDark); p.ell(18, 32, 15, 8, P.stone); p.ell(18, 31, 12, 6, P.water);
    p.ell(14, 30, 4, 1.5, P.waterLight); p.rect(21, 33, 5, 1, P.waterDark);
    p.rect(4, 31, 28, 2, P.stoneLight);
    p.rect(5, 12, 3, 20, P.woodDark); p.rect(28, 12, 3, 20, P.woodDark);
    tri(p, 18, 1, 1, 13, 35, 13, P.roof); tri(p, 18, 3, 6, 12, 30, 12, P.roofLight);
    p.rect(2, 12, 32, 2, P.roofDark);
    p.rect(17, 13, 1, 10, P.sandDark);                      // Seil
    p.rect(15, 22, 5, 4, P.wood); p.rect(15, 22, 5, 1, P.woodLight); // Eimer
    p.outline(P.line); return KG.mk(p, 18, 40);
  }

  function alterBaum() {
    var p = new Pix(70, 76);
    p.rect(28, 40, 14, 34, P.woodDark); p.rect(28, 40, 4, 34, P.wood); p.rect(24, 68, 22, 6, P.woodDark); p.rect(24, 68, 5, 6, P.wood);
    p.rect(30, 52, 4, 6, P.woodDeep);
    p.ell(35, 28, 33, 26, '#243d24'); p.ell(34, 26, 31, 24, '#35502e');
    p.ell(24, 18, 17, 13, '#4a6a3a'); p.ell(46, 22, 15, 11, '#4a6a3a'); p.ell(20, 14, 8, 5, '#5d7f48'); p.ell(44, 16, 6, 4, '#5d7f48'); p.ell(35, 36, 12, 6, '#2a4528');
    [[14, 26], [30, 10], [52, 18], [40, 30], [58, 28], [22, 34], [48, 8]].forEach(function (a) { p.rect(a[0], a[1], 2, 2, P.pink); p.set(a[0], a[1], P.white); });
    p.outline(P.line); return KG.mk(p, 35, 73);
  }

  function wegweiser(dir) {
    var p = new Pix(26, 32);
    p.rect(11, 12, 4, 19, P.woodDark); p.rect(11, 12, 1, 19, P.wood);
    p.rect(1, 1, 24, 15, P.woodLight); p.rect(1, 1, 24, 1, P.sandLight); p.rect(1, 15, 24, 1, P.woodDark); p.rect(1, 1, 1, 15, P.wood);
    var label = dir === 'down' ? 'DORF' : 'FARM';
    text(p, 5, 10, label, P.woodDeep);
    if (dir === 'down') { p.rect(12, 3, 2, 3, P.woodDeep); tri(p, 9, 6, 17, 6, 13, 9, P.woodDeep); }
    else { p.rect(12, 6, 2, 3, P.woodDeep); tri(p, 9, 6, 17, 6, 13, 3, P.woodDeep); }
    p.outline(P.line); return KG.mk(p, 13, 31);
  }

  function lampe() {
    var p = new Pix(12, 32);
    p.rect(5, 10, 2, 21, '#4a3a2a'); p.rect(3, 29, 6, 2, '#4a3a2a'); p.rect(3, 2, 6, 8, '#6b4a2a'); p.rect(4, 3, 4, 6, P.yellow); p.rect(5, 4, 2, 2, '#fff6c8');
    p.rect(2, 1, 8, 2, '#4a3a2a');
    p.outline(P.line); return KG.mk(p, 6, 31);
  }
  function bank() {
    var p = new Pix(32, 18);
    p.rect(2, 4, 28, 4, P.woodLight); p.rect(2, 7, 28, 1, P.woodDark);
    p.rect(2, 9, 28, 3, P.wood); p.rect(2, 11, 28, 1, P.woodDark);
    p.rect(4, 12, 3, 5, P.woodDark); p.rect(25, 12, 3, 5, P.woodDark); p.rect(4, 0, 3, 5, P.woodDark); p.rect(25, 0, 3, 5, P.woodDark);
    p.outline(P.line); return KG.mk(p, 16, 17);
  }
  function kiste() {
    var p = new Pix(18, 17);
    p.rect(1, 3, 15, 12, P.wood); p.rect(1, 3, 15, 2, P.woodLight); p.rect(1, 8, 15, 1, P.woodDark); p.rect(1, 13, 15, 2, P.woodDark);
    p.rect(1, 3, 2, 12, P.woodDark); p.rect(14, 3, 2, 12, P.woodDark);
    p.ell(5, 3, 2.5, 2, P.red); p.ell(10, 3, 2.5, 2, P.orange); p.ell(13, 3, 2, 1.8, P.red);
    p.outline(P.line); return KG.mk(p, 9, 16);
  }

  // ---- Tiere (Freunde und Dorfbewohner), von vorn, 24 x 28 ---------------------------------
  function foxKid() {
    var p = new Pix(26, 30), o = '#d8803a', od = '#a85a22', cr = '#f0e0c0', dk = '#3a2616';
    p.ell(21, 21, 4, 5.5, o); p.ell(22, 25, 2, 2, cr);
    p.rect(8, 25, 4, 3, dk); p.rect(14, 25, 4, 3, dk);
    p.ell(13, 20, 6.5, 6.5, o); p.ell(13, 21, 3.5, 4.5, cr);
    p.ell(13, 17, 6, 2, '#4a6a3a');                          // Schal
    tri(p, 5, 9, 6, 0, 11, 6, o); tri(p, 21, 9, 20, 0, 15, 6, o); tri(p, 6, 6, 7, 2, 9, 6, dk); tri(p, 20, 6, 19, 2, 17, 6, dk);
    p.ell(13, 11, 8, 6.5, o); p.ell(6.5, 14, 2.5, 2.8, cr); p.ell(19.5, 14, 2.5, 2.8, cr); p.ell(13, 15, 4.5, 3.2, cr);
    p.rect(12, 13, 2, 2, dk); p.rect(8, 9, 2, 2, dk); p.rect(16, 9, 2, 2, dk); p.set(8, 9, P.white); p.set(16, 9, P.white);
    p.outline(P.line); return KG.mk(p, 13, 28);
  }
  function hareKid() {
    var p = new Pix(26, 32), b = '#c4b49a', bd = '#9a8a72', pk = '#d4a0a0', dk = '#3a2616', cr = '#ece0d0';
    p.ell(4, 22, 3, 3, cr);
    p.rect(8, 27, 4, 3, bd); p.rect(14, 27, 4, 3, bd);
    p.ell(13, 22, 6.5, 6, '#6a86b8'); p.ell(13, 22, 4, 4.5, cr);
    p.ell(8, 8, 2.4, 8, b); p.ell(18, 8, 2.4, 8, b); p.ell(8, 8, 1.2, 6, pk); p.ell(18, 8, 1.2, 6, pk);
    p.ell(13, 15, 7.5, 6, b); p.ell(13, 18, 4.5, 3, cr);
    p.rect(8, 13, 2, 2, dk); p.rect(16, 13, 2, 2, dk); p.set(8, 13, P.white); p.set(16, 13, P.white);
    p.rect(12, 16, 2, 2, pk); p.rect(6, 17, 2, 1, pk); p.rect(18, 17, 2, 1, pk);
    p.outline(P.line); return KG.mk(p, 13, 30);
  }
  function otterKid() {
    var p = new Pix(28, 30), b = '#7a5a3a', bd = '#5a3f26', cr = '#d8c4a0', dk = '#2a1c10';
    p.ell(22, 24, 5, 2.5, bd);
    p.rect(8, 25, 4, 3, bd); p.rect(14, 25, 4, 3, bd);
    p.ell(13, 20, 7, 6.5, b); p.ell(13, 21, 4, 4.5, cr);
    p.ell(13, 16.5, 6, 2, '#4a7a96');                        // Schal
    p.ell(6, 6, 2.2, 2.2, b); p.ell(20, 6, 2.2, 2.2, b);
    p.ell(13, 11, 8, 6.5, b); p.ell(13, 14.5, 5.5, 3.6, cr);
    p.rect(11, 12, 4, 2, dk); p.rect(8, 8, 2, 2, dk); p.rect(16, 8, 2, 2, dk); p.set(8, 8, P.white); p.set(16, 8, P.white);
    p.rect(5, 15, 3, 1, cr); p.rect(19, 15, 3, 1, cr); p.rect(4, 17, 3, 1, cr); p.rect(20, 17, 3, 1, cr);
    p.outline(P.line); return KG.mk(p, 14, 28);
  }

  // ---- Fundstücke ---------------------------------------------------------------------------
  function pickups() {
    var out = {}, p;
    p = new Pix(14, 14);   // Pinsel
    p.line(3, 11, 10, 3, P.woodDark); p.line(4, 11, 11, 3, P.wood); p.rect(10, 1, 3, 3, P.red); p.rect(2, 11, 3, 2, '#c8b88a');
    p.outline(P.line); out.pinsel = KG.mk(p, 7, 13);
    p = new Pix(16, 14);   // Springseil
    p.rect(1, 3, 3, 8, P.wood); p.rect(12, 3, 3, 8, P.wood); p.rect(1, 3, 3, 1, P.woodLight); p.rect(12, 3, 3, 1, P.woodLight);
    p.line(3, 11, 8, 13, P.red); p.line(8, 13, 13, 11, P.red); p.line(3, 11, 2, 12, P.red);
    p.outline(P.line); out.springseil = KG.mk(p, 8, 13);
    p = new Pix(14, 12);   // Muschel
    p.ell(7, 7, 5.5, 4.5, '#e8d0c0'); p.rect(2, 8, 10, 3, '#e8d0c0');
    p.line(7, 3, 7, 10, '#c0a090'); p.line(4, 4, 5, 10, '#c0a090'); p.line(10, 4, 9, 10, '#c0a090'); p.rect(3, 9, 8, 1, '#d4a0a0');
    p.outline(P.line); out.muschel = KG.mk(p, 7, 11);
    return out;
  }

  function smallHearts() {
    var rows = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
    var f = new Pix(9, 8).map(rows, { x: P.red }, 1, 1); f.set(2, 2, P.redLight); f.outline(P.line);
    var e = new Pix(9, 8).map(rows, { x: '#5a4a3a' }, 1, 1); e.outline('#2a1e12');
    return { full: KG.mk(f, 4, 7), empty: KG.mk(e, 4, 7) };
  }
  function heartIcon(empty) {
    var p = new Pix(11, 10), L = { x: empty ? '#6a5a4a' : P.red, h: P.redLight };
    p.map(['.xx...xx.', 'xhxx.xxxx', 'xxxxxxxxx', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '...xxx...', '....x....'], L, 1, 1);
    p.outline(P.line); return p.toCanvas().toDataURL();
  }
  function coin() {
    var p = new Pix(12, 12);
    p.ell(6, 6, 5, 5, '#c89a22'); p.ell(6, 6, 4, 4, '#e8c84a'); p.rect(5, 3, 2, 6, '#c89a22'); p.set(3, 4, '#fff6c8'); p.set(4, 3, '#fff6c8');
    p.outline(P.line); return p;
  }

  function silhouette() {   // dunkles Kapibara mit Fragezeichen (für noch nicht gefundene Familie)
    var p = new Pix(26, 30), c = '#3a2e22';
    p.rect(5, 24, 5, 4, c); p.rect(16, 24, 5, 4, c); p.ell(13, 19, 10.5, 7.5, c); p.ell(13, 12, 8, 7, c);
    p.ell(6.2, 6.6, 2.2, 2.2, c); p.ell(19.8, 6.6, 2.2, 2.2, c);
    text(p, 10, 9, '?', '#8a7a62'); text(p, 10, 9, '?', '#8a7a62');
    p.outline('#1a120a'); return p.toCanvas().toDataURL();
  }
  function init() {
    var spr = KG.spr;
    spr.bldSchule = building('schule'); spr.bldMuseum = building('museum'); spr.bldLaden = building('laden');
    spr.schildBald = schildBald();
    spr.marktstand = marktstand(); spr.brunnen = brunnen(); spr.alterBaum = alterBaum();
    spr.wegweiserDown = wegweiser('down'); spr.wegweiserUp = wegweiser('up');
    spr.lampe = lampe(); spr.bank = bank(); spr.kiste = kiste();
    spr.npc = { fina: foxKid(), hanni: hareKid(), otto: otterKid() };
    spr.pickup = pickups();
    spr.heartSm = smallHearts();
    spr.icons.heartEmpty = heartIcon(true);
    spr.icons.silhouette = silhouette();
    spr.icons.coin = coin().toCanvas().toDataURL();
    spr.icons.fina = spr.npc.fina.c.toDataURL(); spr.icons.hanni = spr.npc.hanni.c.toDataURL(); spr.icons.otto = spr.npc.otto.c.toDataURL();
  }
  KG.Gfx2 = { init: init, text: text, textW: textW, coinPix: coin };
})();
