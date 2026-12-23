/* Schatzkarte: füllt sich durch Entdecken. Kein festes Ziel, nur Hinweise zum Lesen.
   Ein Tipp-Kreuz kann man an- und ausschalten (Leertaste auf der Karten-Seite im Capy-Buch). */
(function () {
  'use strict';
  var KG = window.KG, UI = KG.UI;

  // Hinweise: der nächste noch nicht gefundene Familienteil zeigt auf einen Ort
  var HINTS = [
    { who: 'mama', place: 'dorf', lines: ['Im Dorf sitzt jemand', 'unter einem alten Baum.', 'Finde erst Freunde im Dorf!'] },
    { who: 'opa', place: 'sumpf', lines: ['Dort, wo das Wasser rauscht,', 'führt ein Pfad nach Süden,', 'dorthin, wo der Boden weich wird.'] },
    { who: 'schwester', place: 'museum', lines: ['Wo Glitzersteine leuchten,', 'wartet jemand auf dich.', 'Das Museum braucht 3 Schätze.'] }
  ];
  function nextHint(s) {
    for (var i = 0; i < HINTS.length; i++) if (s.familyFound.indexOf(HINTS[i].who) < 0) return HINTS[i];
    return null;
  }


  // ---------------------------------------------------------------- Karte zeichnen (200 x 130 Pixel)
  var W = 200, H = 130, Pix = KG.Pix, P = KG.P;
  // Wo liegt was auf der Karte (x, y, Breite, Höhe)
  var REG = {
    farm: [70, 8, 76, 46], sumpf: [10, 36, 52, 44], dorf: [66, 64, 100, 56],
    schule: [74, 72, 18, 15], museum: [142, 72, 18, 15], laden: [74, 98, 18, 15]
  };
  var NOTE = {
    farm: 'Zuhause: Stall, Fluss und Futtergarten.', sumpf: 'Der Sumpf: feucht, mit Schilf und Fröschen.', dorf: 'Das Dorf: hier wohnen deine Freunde.',
    schule: 'Die Schule: üben und Münzen verdienen.', museum: 'Das Museum: hier glitzern Edelsteine.', laden: 'Der Kartenladen: Päckchen mit Sammelkarten.'
  };
  function blit(dst, src, x0, y0) {
    for (var y = 0; y < src.h; y++) for (var x = 0; x < src.w; x++) { var c = src.d[y * src.w + x]; if (c) dst.set(x0 + x, y0 + y, c); }
  }
  function house(w, h, roof, wall) {
    var q = new Pix(w, h), rh = Math.floor(h * 0.45);
    q.rect(1, rh, w - 2, h - rh - 1, wall); q.rect(1, rh, w - 2, 1, P.woodDark);
    for (var i = 0; i < rh; i++) q.rect(i, rh - 1 - i, w - 2 * i, 1, i % 2 ? P.roofLight : roof);
    q.rect((w >> 1) - 1, h - 5, 3, 4, P.woodDeep); q.rect(2, rh + 2, 3, 3, P.water); q.rect(w - 5, rh + 2, 3, 3, P.water);
    q.outline(P.line); return q;
  }
  function tree(x, y, p) { p.ell(x, y, 2.5, 2.5, '#35502e'); p.set(x - 1, y - 1, '#5d7f48'); p.set(x, y + 3, P.woodDark); }
  function dashed(p, x0, y0, x1, y1, col) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), i;
    for (i = 0; i <= n; i += 1) if ((i >> 1) % 2 === 0) p.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col);
  }
  function fog(p, r, label) {
    var x = r[0], y = r[1], w = r[2], h = r[3], k, rg = KG.rng(r[0] * 7 + r[1]);
    p.rect(x, y, w, h, '#cdbb94');
    for (k = 0; k < 14; k++) p.ell(x + rg() * w, y + rg() * h, 6 + rg() * 5, 4 + rg() * 3, k % 2 ? '#e8e0d0' : '#ddd0b4');
    KG.Pixfont.text(p, x + (w >> 1) - 1, y + (h >> 1) - 2, '?', '#8a6a3a');
    if (label) KG.Pixfont.text(p, x + (w >> 1) - Math.floor(KG.Pixfont.width(label) / 2), y + (h >> 1) + 4, label, '#8a6a3a');
  }
  function where(s) {
    var pl = KG.Game.player, a = s.area, R;
    if (a === 'farm') { R = REG.farm; return [R[0] + pl.x / 672 * R[2], R[1] + pl.y / 480 * R[3]]; }
    if (a === 'dorf') { R = REG.dorf; return [R[0] + pl.x / 704 * R[2], R[1] + pl.y / 512 * R[3]]; }
    if (a === 'sumpf') { R = REG.sumpf; return [R[0] + pl.x / 448 * R[2], R[1] + pl.y / 320 * R[3]]; }
    R = REG[a]; return R ? [R[0] + R[2] / 2, R[1] + R[3] + 2] : [100, 60];
  }
  function drawMap(s, target) {
    var p = new Pix(W, H), x, y, rg = KG.rng(31), v = s.visited, R;
    p.rect(0, 0, W, H, '#d9c28f');
    for (x = 0; x < 260; x++) p.set(2 + ((rg() * (W - 4)) | 0), 2 + ((rg() * (H - 4)) | 0), rg() < 0.5 ? '#ceb47c' : '#e4d09f');
    p.rect(0, 0, W, 3, '#b8945a'); p.rect(0, H - 3, W, 3, '#b8945a'); p.rect(0, 0, 3, H, '#b8945a'); p.rect(W - 3, 0, 3, H, '#b8945a');
    p.rect(4, 4, W - 8, 1, '#a8844f'); p.rect(4, H - 5, W - 8, 1, '#a8844f'); p.rect(4, 4, 1, H - 8, '#a8844f'); p.rect(W - 5, 4, 1, H - 8, '#a8844f');
    var T0 = KG.Pixfont.text; T0(p, 8, 8, 'SCHATZKARTE', '#6b4a2a');

    // Land: Farm
    R = REG.farm; p.rect(R[0], R[1], R[2], R[3], '#7f9a5a'); p.rect(R[0], R[1], R[2], 1, '#6f8a4f');
    for (y = 12; y < 52; y += 4) p.rect(R[0] + 1, y, R[2] - 2, 1, '#74904f');
    p.rect(64, 8, 6, 52, '#4a7a96'); p.rect(65, 8, 1, 52, '#6a9ab2'); p.rect(67, 10, 1, 48, '#3d6a84');     // Fluss
    p.rect(62, 28, 9, 3, '#a67c4a');                                                                         // Steg
    blit(p, house(24, 20, P.roof, '#a67c4a'), 92, 12);                                                       // Stall
    if (s.familyFound.indexOf('mama') >= 0) blit(p, house(10, 12, P.roofDark, '#a67c4a'), 117, 20);
    p.rect(122, 32, 22, 17, '#c8aa7c'); [34, 38, 42, 46].forEach(function (yy, i) { p.rect(123, yy, 20, 2, ['#e0802a', '#8ab070', '#e0a020', '#d8493a'][i]); });
    p.rect(121, 31, 24, 1, P.woodDark); p.rect(121, 49, 24, 1, P.woodDark); p.rect(121, 31, 1, 19, P.woodDark); p.rect(144, 31, 1, 19, P.woodDark);
    tree(80, 18, p); tree(84, 44, p); tree(108, 46, p); tree(132, 14, p); tree(76, 36, p);
    // Land: Dorf
    R = REG.dorf; p.rect(R[0], R[1], R[2], R[3], '#86a064'); p.rect(R[0], R[1], R[2], 1, '#6f8a4f');
    p.rect(96, 76, 40, 36, '#b8a888'); p.rect(97, 77, 38, 34, '#c8b898');
    p.ell(116, 92, 5, 4, P.stoneDark); p.ell(116, 92, 3.5, 2.8, P.water); p.set(116, 91, P.waterLight);
    p.rect(122, 100, 10, 6, '#d8493a'); p.rect(122, 100, 10, 2, '#fff6e0'); p.rect(123, 106, 1, 3, P.woodDark); p.rect(131, 106, 1, 3, P.woodDark);
    tree(150, 100, p); tree(160, 84, p); tree(150, 76, p); tree(88, 118, p); tree(140, 114, p);
    // Land: Sumpf
    R = REG.sumpf; p.rect(R[0], R[1], R[2], R[3], '#6f8a4f');
    for (x = 0; x < 30; x++) p.ell(R[0] + 3 + rg() * (R[2] - 6), R[1] + 3 + rg() * (R[3] - 6), 3 + rg() * 3, 2 + rg() * 2, '#7a7a4a');
    [[24, 48], [46, 46], [26, 66], [46, 66]].forEach(function (c) { p.ell(c[0], c[1], 7, 4.5, '#4a7a96'); p.ell(c[0] - 1, c[1] - 1, 3, 1.5, '#6a9ab2'); p.set(c[0] + 2, c[1], '#5aa05a'); });
    [[17, 56], [38, 40], [54, 56], [36, 72]].forEach(function (c) { p.rect(c[0], c[1], 1, 5, '#6a8a3a'); p.rect(c[0] + 2, c[1] + 1, 1, 4, '#6a8a3a'); p.rect(c[0] - 1, c[1] - 1, 2, 3, '#8a5a30'); });
    // Wege
    dashed(p, 108, 54, 108, 70, '#8a6a3a'); dashed(p, 108, 70, 100, 76, '#8a6a3a');
    dashed(p, 92, 80, 96, 80, '#8a6a3a'); dashed(p, 136, 80, 142, 80, '#8a6a3a'); dashed(p, 96, 106, 92, 106, '#8a6a3a');
    // Gebäude im Dorf (nur wenn das Dorf schon bekannt ist)
    blit(p, house(18, 15, P.roof, '#c8aa7c'), REG.schule[0], REG.schule[1]);
    blit(p, house(18, 15, '#4a6a8a', '#b8b8c0'), REG.museum[0], REG.museum[1]);
    blit(p, house(18, 15, '#4a6a3a', '#c8aa7c'), REG.laden[0], REG.laden[1]);
    // Nebel über Unbekanntem
    ['schule', 'museum', 'laden'].forEach(function (id) { if (!v[id]) fog(p, REG[id], ''); });
    if (!v.dorf) fog(p, [REG.dorf[0], REG.dorf[1], REG.dorf[2], REG.dorf[3]], 'DORF');
    if (!v.sumpf) fog(p, REG.sumpf, 'SUMPF');
    if (s.flags.sumpfOpen) dashed(p, 70, 44, 52, 48, '#8a3a1a');   // Pfad zum Sumpf bleibt über dem Nebel sichtbar
    // Namen
    function name(t, cx, y) { T0(p, cx - Math.floor(KG.Pixfont.width(t) / 2), y, t, '#4a3320'); }
    name('FARM', 110, 55 - 4); name('FLUSS', 67, 61);
    if (v.dorf) { name('DORF', 116, 114); if (v.schule) name('SCHULE', 83, 88); if (v.museum) name('MUSEUM', 151, 88); if (v.laden) name('LADEN', 83, 114); }
    if (v.sumpf) name('SUMPF', 36, 34);
    // Tipp-Kreuz
    if (target && s.flags.tippKreuz) {
      var tr = REG[target], cx = tr[0] + (tr[2] >> 1), cy = tr[1] + (tr[3] >> 1);
      for (var i = -4; i <= 4; i++) { p.set(cx + i, cy + i, '#d8302a'); p.set(cx + i, cy - i, '#d8302a'); p.set(cx + i + 1, cy + i, '#d8302a'); p.set(cx + i + 1, cy - i, '#d8302a'); }
    }
    // Kompass
    p.ell(184, 112, 8, 8, '#e4d09f'); p.ell(184, 112, 7, 7, '#d9c28f'); p.line(184, 105, 184, 119, '#6b4a2a'); p.line(177, 112, 191, 112, '#6b4a2a');
    p.rect(183, 104, 3, 3, '#d8493a'); T0(p, 183, 121, 'N', '#6b4a2a');
    // Piet
    var m = where(s), mx = Math.round(m[0]), my = Math.round(m[1]);
    p.ell(mx, my, 4, 4, '#fff6e0'); p.ell(mx, my, 3, 3, '#d8493a'); p.set(mx - 1, my - 1, '#f08a7a'); p.ell(mx, my, 1, 1, '#fff6e0');
    return p.toCanvas().toDataURL();
  }

  KG.Karte = {
    open: function () { KG.Buch.open('karte'); },
    page: {
      id: 'karte', name: 'Karte',
      action: function (s) { s.flags.tippKreuz = !s.flags.tippKreuz; },
      render: function (el, s) {
        var h = nextHint(s), wrap = UI.el('div', 'mapwrap');
        wrap.appendChild(UI.img(drawMap(s, h && h.place), 'mapimg'));
        var note = UI.el('div', 'hint-line mapnote', 'Tippe auf einen Ort.');
        Object.keys(REG).forEach(function (id) {
          var r = REG[id], hs = UI.el('div', 'hotspot');
          hs.style.left = (r[0] / W * 100) + '%'; hs.style.top = (r[1] / H * 100) + '%'; hs.style.width = (r[2] / W * 100) + '%'; hs.style.height = (r[3] / H * 100) + '%';
          hs.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); note.textContent = s.visited[id] ? NOTE[id] : (id === 'sumpf' && s.flags.sumpfOpen ? 'Der Pfad beginnt auf der Farm neben dem Fluss und führt nach unten.' : 'Dort warst du noch nicht.'); });
          wrap.appendChild(hs);
        });
        el.appendChild(wrap); el.appendChild(note);
        var box = UI.el('div', 'hintbox');
        if (h) h.lines.forEach(function (t) { box.appendChild(UI.el('div', 'hint-line', t)); });
        else box.appendChild(UI.el('div', 'hint-line', 'Bald gibt es mehr zu entdecken!'));
        el.appendChild(box);
        el.appendChild(UI.button('Tipp-Kreuz: ' + (s.flags.tippKreuz ? 'an' : 'aus') + '  (Leertaste)', 'opt', function () { s.flags.tippKreuz = !s.flags.tippKreuz; UI.rerender(); }));
      }
    }
  };
  KG.Buch.pages.push(KG.Karte.page);
})();
