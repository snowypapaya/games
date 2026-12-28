/* Grafik für Etappe 3: Schule, Kartenladen (Räume), Lehrerin und Händlerin, Karten-Bilder, Pokal, Uhr. */
(function () {
  'use strict';
  var KG = window.KG, P = KG.P, Pix = KG.Pix, tri = KG.tri, text = KG.Pixfont.text, tw = KG.Pixfont.width;

  // ---- Raum-Möbel ------------------------------------------------------------------------------
  function tafel() {   // Tafel an der Wand, 4 Kacheln breit
    var p = new Pix(68, 36), i;
    p.rect(1, 1, 66, 30, P.woodDark); p.rect(1, 1, 66, 2, P.wood);
    p.rect(4, 4, 60, 24, '#2e4a3a'); p.rect(4, 4, 60, 1, '#3d6048');
    text(p, 8, 8, '1+2=3', '#e8e0d0'); text(p, 8, 16, 'KAPI', '#e8e0d0');
    p.ell(50, 17, 7, 5, '#c8c0b0'); p.ell(56, 15, 3.4, 3.2, '#c8c0b0'); p.rect(46, 20, 2, 4, '#c8c0b0'); p.rect(51, 20, 2, 4, '#c8c0b0');
    p.rect(8, 28, 10, 2, P.woodLight); p.rect(48, 29, 6, 2, '#e8e0d0');
    p.outline(P.line); return KG.mk(p, 34, 33);
  }
  function fenster() {
    var p = new Pix(20, 26);
    p.rect(1, 1, 18, 22, P.woodDark); p.rect(3, 3, 14, 18, P.water); p.rect(9, 3, 2, 18, P.woodDark); p.rect(3, 11, 14, 2, P.woodDark);
    p.rect(4, 4, 4, 1, P.waterLight); p.rect(12, 14, 4, 1, P.waterLight); p.rect(0, 22, 20, 3, P.woodLight);
    p.outline(P.line); return KG.mk(p, 10, 25);
  }
  function regal(books) {    // Bücherregal, 2 Kacheln breit
    var p = new Pix(36, 36), cols = ['#8a4a38', '#4a7a96', '#c8aa4a', '#4a6a3a', '#d4889a', '#7a5a3a'], i, x, r = KG.rng(books || 3);
    p.rect(1, 1, 34, 32, P.woodDark); p.rect(3, 3, 30, 12, '#3a2a1a'); p.rect(3, 18, 30, 12, '#3a2a1a');
    [[3, 3], [3, 18]].forEach(function (a) {
      for (x = a[0]; x < 31;) { var w = 2 + ((r() * 3) | 0), h = 7 + ((r() * 5) | 0); p.rect(x, a[1] + 12 - h, w, h, cols[(r() * cols.length) | 0]); x += w; if (x > 30) break; }
    });
    p.rect(1, 15, 34, 2, P.wood); p.rect(1, 31, 34, 2, P.wood);
    p.outline(P.line); return KG.mk(p, 18, 34);
  }
  function pult() {
    var p = new Pix(22, 22);
    p.rect(2, 3, 18, 9, P.woodLight); p.rect(2, 3, 18, 1, P.sandLight); p.rect(2, 11, 18, 2, P.woodDark);
    p.rect(3, 13, 2, 7, P.woodDark); p.rect(17, 13, 2, 7, P.woodDark); p.rect(4, 5, 6, 4, '#e8e0d0'); p.rect(12, 6, 2, 3, P.red);
    p.rect(3, 16, 16, 2, P.wood);
    p.outline(P.line); return KG.mk(p, 11, 21);
  }
  function pflanze() {
    var p = new Pix(18, 24);
    p.rect(4, 15, 10, 8, P.roof); p.rect(3, 14, 12, 2, P.roofLight); p.rect(4, 21, 10, 2, P.roofDark);
    p.ell(9, 9, 6, 6, P.forest1); p.ell(5, 7, 3, 4, P.forest2); p.ell(13, 6, 3, 4, P.forest2); p.ell(9, 4, 3, 4, P.forest3); p.rect(8, 10, 2, 5, P.forest0);
    p.outline(P.line); return KG.mk(p, 9, 23);
  }
  function teppich(w, h, c1, c2) {
    var p = new Pix(w, h);
    p.rect(0, 0, w, h, c1); p.rect(2, 2, w - 4, h - 4, c2); p.rect(4, 4, w - 8, h - 8, c1);
    for (var y = 6; y < h - 6; y += 6) for (var x = 6; x < w - 6; x += 6) p.rect(x, y, 2, 2, c2);
    return KG.mk(p, w >> 1, h >> 1);
  }
  function theke() {    // Ladentheke, 6 Kacheln breit
    var p = new Pix(100, 34), x;
    p.rect(2, 4, 96, 8, P.woodLight); p.rect(2, 4, 96, 1, P.sandLight); p.rect(2, 11, 96, 1, P.woodDark);
    p.rect(4, 12, 92, 18, P.wood); for (x = 4; x < 96; x += 12) { p.rect(x, 14, 10, 14, P.woodDark); p.rect(x + 1, 15, 8, 12, P.wood); p.rect(x + 1, 15, 8, 1, P.woodLight); }
    p.rect(2, 30, 96, 2, P.woodDeep);
    // Karten und Päckchen auf der Theke
    [[10, '#d8493a'], [18, '#e8c84a'], [26, '#4a7a96']].forEach(function (a) { p.rect(a[0], 0, 6, 5, a[1]); p.rect(a[0], 0, 6, 1, '#ffffff'); p.rect(a[0] + 2, 2, 2, 2, P.woodDeep); });
    p.rect(74, 1, 10, 4, '#e8e0d0'); p.rect(76, 2, 6, 1, P.red);
    p.outline(P.line); return KG.mk(p, 50, 32);
  }
  function kartenregal() {   // Wandregal mit Kartenpäckchen, 3 Kacheln breit
    var p = new Pix(52, 36), x, cols = ['#d8493a', '#e8c84a', '#4a7a96', '#4a6a3a', '#d4889a'];
    p.rect(1, 1, 50, 32, P.woodDark); p.rect(3, 3, 46, 12, '#3a2a1a'); p.rect(3, 18, 46, 12, '#3a2a1a');
    [3, 18].forEach(function (y, ri) { for (x = 5; x < 46; x += 9) { var c = cols[((x / 9) | 0) % 5 + ri * 2 % 5]; p.rect(x, y + 3, 7, 10, c); p.rect(x, y + 3, 7, 1, '#ffffff'); p.rect(x + 2, y + 6, 3, 3, P.woodDeep); p.set(x + 3, y + 7, P.yellow); } });
    p.rect(1, 15, 50, 2, P.wood); p.rect(1, 31, 50, 2, P.wood);
    p.outline(P.line); return KG.mk(p, 26, 34);
  }
  function staender() {   // Kartenständer
    var p = new Pix(18, 30);
    p.rect(8, 14, 2, 14, P.woodDark); p.rect(4, 27, 10, 2, P.woodDark);
    [[2, 2, '#d8493a'], [9, 3, '#e8c84a'], [4, 9, '#4a7a96'], [10, 10, '#4a6a3a']].forEach(function (a) { p.rect(a[0], a[1], 6, 8, a[2]); p.rect(a[0], a[1], 6, 1, '#ffffff'); p.rect(a[0] + 2, a[1] + 3, 2, 2, P.woodDeep); });
    p.outline(P.line); return KG.mk(p, 9, 29);
  }

  // ---- Lehrerin Eule, Händlerin Dachs ------------------------------------------------------------
  function eule() {
    var p = new Pix(28, 32), b = '#8a6a48', bd = '#6a4e32', cr = '#e0d0b0', dk = '#2a1c10';
    p.rect(8, 27, 4, 3, '#c8a040'); p.rect(15, 27, 4, 3, '#c8a040');
    p.ell(14, 20, 8.5, 8, b); p.ell(14, 22, 5.5, 5.5, cr);
    for (var y = 19; y < 27; y += 3) { p.set(11, y, bd); p.set(14, y + 1, bd); p.set(17, y, bd); }
    p.ell(5, 20, 2.5, 6, bd); p.ell(23, 20, 2.5, 6, bd);
    tri(p, 5, 9, 6, 1, 11, 7, b); tri(p, 23, 9, 22, 1, 17, 7, b);
    p.ell(14, 11, 9, 7.5, b);
    p.ell(9.5, 11, 4.4, 4.4, cr); p.ell(18.5, 11, 4.4, 4.4, cr);
    p.rect(8, 10, 3, 3, dk); p.rect(17, 10, 3, 3, dk); p.set(8, 10, P.white); p.set(17, 10, P.white);
    [[9.5, 11], [18.5, 11]].forEach(function (c) {   // Brille
      for (var a = 0; a < 16; a++) { var an = a / 16 * Math.PI * 2; p.set(c[0] + Math.cos(an) * 5, c[1] + Math.sin(an) * 5, P.line); }
    });
    p.rect(13, 11, 2, 1, P.line);
    tri(p, 12, 13, 16, 13, 14, 17, '#e8c84a');
    p.outline(P.line); return KG.mk(p, 14, 30);
  }
  function dachs() {
    var p = new Pix(28, 32), g = '#8a8a80', gd = '#6e6e66', w = '#ece4d0', dk = '#2a2a26';
    p.rect(8, 27, 4, 3, dk); p.rect(15, 27, 4, 3, dk);
    p.ell(14, 21, 8.5, 7.5, g); p.ell(14, 23, 6, 6, '#8a4a38'); p.rect(9, 17, 10, 2, '#8a4a38'); p.rect(12, 21, 4, 4, '#a05c46');   // Schürze
    p.ell(6, 10, 2.4, 2.4, dk); p.ell(22, 10, 2.4, 2.4, dk); p.set(6, 10, w); p.set(22, 10, w);
    p.ell(14, 12, 8.5, 7.5, g);
    p.rect(9, 5, 3, 13, dk); p.rect(16, 5, 3, 13, dk);                       // Streifen
    p.ell(14, 12, 3.4, 6.5, w); p.ell(14, 15, 4.5, 3.6, w);
    p.rect(8, 10, 2, 2, P.eye); p.rect(18, 10, 2, 2, P.eye); p.set(8, 10, P.white); p.set(18, 10, P.white);
    p.rect(13, 14, 2, 2, dk);
    p.outline(P.line); return KG.mk(p, 14, 30);
  }
  function papagei() {
    var p = new Pix(28, 32), gr = '#5a9a50', gd = '#3d6e38', rd = '#d8493a', yl = '#e8c84a', bl = '#4a7a96', dk = '#2a1c10';
    tri(p, 10, 22, 18, 22, 14, 31, bl); tri(p, 9, 22, 12, 22, 8, 30, rd);
    p.ell(14, 19, 8, 8, gr); p.ell(14, 21, 5, 5.5, yl);
    p.ell(5.5, 19, 3, 6.5, bl); p.ell(22.5, 19, 3, 6.5, bl);
    p.rect(9, 28, 3, 2, '#c8a040'); p.rect(16, 28, 3, 2, '#c8a040');
    tri(p, 9, 6, 12, 0, 13, 6, rd); tri(p, 13, 6, 15, -1, 17, 6, rd); tri(p, 15, 7, 19, 1, 19, 8, rd);
    p.ell(14, 11, 7, 7, gr); p.ell(14, 8, 6, 3, rd);
    p.ell(10.5, 11, 3, 3, P.white); p.ell(17.5, 11, 3, 3, P.white); p.rect(10, 10, 2, 2, dk); p.rect(17, 10, 2, 2, dk);
    tri(p, 11, 13, 17, 13, 14, 20, yl); p.rect(12, 14, 4, 1, '#a88a20');
    p.outline(P.line); return KG.mk(p, 14, 30);
  }

  // ---- Kapibara-Büste für die Karten (Fell, Trikot, Zubehör) -----------------------------------
  function capyBust(o) {
    var p = new Pix(28, 30), f = o.fur, line = P.line;
    p.ell(14, 23, 11.5, 8, f.d); p.ell(14, 22.4, 11, 7.2, f.b);
    if (o.jersey) {
      p.ell(14, 24, 9.8, 6.4, o.jersey); p.rect(9, 17, 10, 2, o.jersey);
      if (o.jersey2) { p.rect(4, 24, 20, 1, o.jersey2); p.rect(5, 27, 18, 1, o.jersey2); }
      p.rect(11, 17, 6, 1, P.white); p.set(14, 18, P.white);
      p.rect(13, 21, 2, 2, o.jersey2 || P.white);
    }
    p.ell(14, 12, 8.8, 7.8, f.d); p.ell(14, 11.4, 8.5, 7.2, f.b); p.ell(14, 7.4, 5.5, 1.8, f.l);
    p.ell(6.6, 5.6, 2.3, 2.3, f.d); p.ell(21.4, 5.6, 2.3, 2.3, f.d); p.set(6, 5, f.l); p.set(21, 5, f.l);
    p.ell(14, 14.4, 6, 3.8, f.l); p.rect(11, 12, 6, 2, P.nose); p.set(12, 12, '#6a4a30'); p.set(15, 12, '#6a4a30'); p.rect(13, 16, 2, 1, P.nose);
    p.rect(7, 8, 2, 2, P.eye); p.rect(19, 8, 2, 2, P.eye); p.set(7, 8, P.white); p.set(19, 8, P.white);
    if (o.glasses) {
      [[8, 9], [20, 9]].forEach(function (c) {
        for (var a = 0; a < 18; a++) { var an = a / 18 * Math.PI * 2; p.set(c[0] + Math.cos(an) * 3.6, c[1] + Math.sin(an) * 3.6, '#1a120a'); }
      });
      p.rect(11, 9, 6, 1, '#1a120a');
    }
    if (o.band) { p.rect(7, 5, 14, 2, o.band); p.rect(6, 6, 16, 1, o.band); p.rect(21, 7, 3, 3, o.band); }
    if (o.ribbon) { p.rect(16, 3, 5, 3, o.ribbon); p.rect(18, 2, 5, 2, o.ribbon); p.rect(17, 4, 2, 2, '#a85a6a'); }
    if (o.gloves) {
      [[0, 21], [22, 21]].forEach(function (g) { p.ell(g[0] + 3, g[1] + 3, 3.6, 4, o.gloves); p.rect(g[0], g[1] + 5, 7, 1, '#a88a20'); p.set(g[0] + 2, g[1] + 1, P.white); });
    }
    if (o.captain) { p.rect(2, 19, 5, 3, o.captain); p.rect(2, 19, 5, 1, '#fff6c8'); p.set(4, 21, line); }
    p.outline(line); return p.toCanvas();
  }

  function pokal() {
    var p = new Pix(28, 32), g = '#e8c84a', gd = '#b8861a', gl = '#fff6c8';
    p.rect(9, 27, 10, 3, gd); p.rect(7, 29, 14, 2, '#6b4a2a'); p.rect(12, 21, 4, 7, g);
    p.ell(14, 11, 9, 10, g); p.rect(5, 2, 18, 9, g);
    p.ell(14, 11, 9, 10, g); p.rect(6, 3, 16, 3, gl); p.rect(9, 6, 2, 9, gl);
    p.ell(4, 9, 3, 4, g); p.ell(24, 9, 3, 4, g); p.ell(4, 9, 1.2, 2.4, '#14200f'); p.ell(24, 9, 1.2, 2.4, '#14200f');
    p.rect(11, 8, 6, 5, gd); p.set(14, 9, gl);
    p.outline(P.line); return p.toCanvas();
  }

  // ---- Uhr für die Uhrzeit-Aufgaben ----------------------------------------------------------------
  function clock(h, m) {
    // Große, klare Uhr: dicker Rahmen, Ziffern 1 bis 12, kurzer dicker Stundenzeiger (dunkelblau), langer Minutenzeiger (rot)
    var S = 192, c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d'), cx = S / 2, cy = S / 2, i;
    g.fillStyle = '#1c1208'; g.beginPath(); g.arc(cx, cy, 95, 0, 7); g.fill();
    g.fillStyle = '#8a6238'; g.beginPath(); g.arc(cx, cy, 91, 0, 7); g.fill();
    g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(cx, cy, 86, 0, 7); g.fill();
    g.lineCap = 'round'; g.strokeStyle = '#1c1208';
    for (i = 0; i < 60; i++) {
      var a = i * Math.PI / 30, big = i % 5 === 0, r1 = big ? 77 : 80, r2 = 85;
      g.lineWidth = big ? 4 : 2;
      g.beginPath(); g.moveTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); g.lineTo(cx + Math.sin(a) * r2, cy - Math.cos(a) * r2); g.stroke();
    }
    g.fillStyle = '#1c1208'; g.font = 'bold 25px "Trebuchet MS", Verdana, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (i = 1; i <= 12; i++) { var b = i * Math.PI / 6; g.fillText(String(i), cx + Math.sin(b) * 60, cy - Math.cos(b) * 60 + 1); }
    var ma = m * 6 * Math.PI / 180, ha = ((h % 12) * 30 + m * 0.5) * Math.PI / 180;
    function hand(ang, len, col, w) {
      g.strokeStyle = '#fffbe8'; g.lineWidth = w + 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ang) * len, cy - Math.cos(ang) * len); g.stroke();
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ang) * len, cy - Math.cos(ang) * len); g.stroke();
    }
    hand(ha, 32, '#1d3f8a', 11);   // Stunde: kurz und dick, blau
    hand(ma, 50, '#d8301f', 5);    // Minute: lang und dünn, rot
    g.fillStyle = '#1c1208'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
    return c.toDataURL();
  }

  // ---- Tageszeit-Uhr für oben im Bild: Zeiger zeigt die Uhrzeit, farbiger Rand zeigt Tag, Abend und Nacht ----
  // clock 0..1 -> Uhrzeit: 0 = 7:00, 0.5 = 17:00 (Abend beginnt), 0.9 = 21:00 (ganz dunkel), 1 = 22:00
  function dayMinutes(c) {
    var hrs = c <= 0.5 ? 7 + c / 0.5 * 10 : c <= 0.9 ? 17 + (c - 0.5) / 0.4 * 4 : 21 + (c - 0.9) / 0.1;
    return Math.round(hrs * 12) * 5;   // auf 5 Minuten gerundet
  }
  function dayClock(c) {
    var S = 96, cv = document.createElement('canvas'); cv.width = cv.height = S;
    var g = cv.getContext('2d'), cx = S / 2, cy = S / 2, i, mins = dayMinutes(c), h = Math.floor(mins / 60), m = mins % 60;
    function ang(hour) { return (hour % 12) / 12 * Math.PI * 2 - Math.PI / 2; }
    g.fillStyle = '#1c1208'; g.beginPath(); g.arc(cx, cy, 47, 0, 7); g.fill();
    // Rand: Tag (7 bis 17 Uhr) gelb, Abend (17 bis 19) orange, Nacht (19 bis 7) dunkelblau
    [[7, 17, '#f2d24a'], [17, 19, '#e8803a'], [19, 31, '#34406e']].forEach(function (a) {
      g.strokeStyle = a[2]; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, 41, ang(a[0]), ang(a[0]) + (a[1] - a[0]) / 12 * Math.PI * 2); g.stroke();
    });
    g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(cx, cy, 36, 0, 7); g.fill();
    g.strokeStyle = '#1c1208'; g.lineCap = 'round';
    for (i = 0; i < 12; i++) { var a = i * Math.PI / 6; g.lineWidth = i % 3 === 0 ? 3 : 1.5; g.beginPath(); g.moveTo(cx + Math.sin(a) * 28, cy - Math.cos(a) * 28); g.lineTo(cx + Math.sin(a) * 34, cy - Math.cos(a) * 34); g.stroke(); }
    var ma = m * 6 * Math.PI / 180, ha = ((h % 12) * 30 + m * 0.5) * Math.PI / 180;
    g.strokeStyle = '#1d3f8a'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * 17, cy - Math.cos(ha) * 17); g.stroke();
    g.strokeStyle = '#d8301f'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * 26, cy - Math.cos(ma) * 26); g.stroke();
    g.fillStyle = '#1c1208'; g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill();
    return cv.toDataURL();
  }

  function init() {
    var spr = KG.spr;
    spr.tafel = tafel(); spr.fenster = fenster(); spr.regal = regal(3); spr.regal2 = regal(9); spr.pult = pult(); spr.pflanze = pflanze();
    spr.teppichSchule = teppich(36, 100, '#8a4a38', '#a05c46'); spr.teppichLaden = teppich(64, 40, '#4a6a3a', '#5d7f48');
    spr.theke = theke(); spr.kartenregal = kartenregal(); spr.staender = staender();
    spr.npc.eule = eule(); spr.npc.dachs = dachs(); spr.npc.papagei = papagei();
    spr.icons.eule = spr.npc.eule.c.toDataURL(); spr.icons.dachs = spr.npc.dachs.c.toDataURL();
    spr.pokal = pokal();
    KG.Text.addSpeaker('eule', { name: 'Frau Eule', cls: 'sp-npc', icon: 'eule' });
    KG.Text.addSpeaker('dachs', { name: 'Frau Dachs', cls: 'sp-npc', icon: 'dachs' });
  }
  KG.Gfx3 = { init: init, capyBust: capyBust, clock: clock, dayClock: dayClock, dayMinutes: dayMinutes, pokal: pokal };
})();
