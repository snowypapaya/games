/* Orte im Freien: Farm und Dorf (als Daten + Aufbau-Code).
   Neue Orte: hier einen Eintrag in KG.Areas ergänzen (Größe, Boden, build). */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T;
  var Areas = KG.Areas = KG.Areas || {};

  function ringBase(x, y, W, H) { return (x < 2 || x >= W - 2 || y < 2 || y >= H - 2) ? 'F' : 'g'; }
  function fillRect(w, c, x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) w.setG(x, y, c); }

  // Blumen und Gras auf freie Grasflächen streuen (nur Schmuck)
  function scatter(w, seed, tries, maxCount, skip) {
    var r = KG.rng(seed), flowers = ['flowerY', 'flowerW', 'flowerP', 'flowerB', 'flowerO'], n = 0, x, y;
    for (var i = 0; i < tries && n < maxCount; i++) {
      x = 2 + ((r() * (w.W - 4)) | 0); y = 2 + ((r() * (w.H - 4)) | 0);
      var big = r() < 0.32, kind = big ? flowers[(r() * flowers.length) | 0] : (r() < 0.5 ? 'tuft0' : 'tuft1');
      var ox = 2 + r() * 12, oy = 6 + r() * 9;
      if (w.ground[y][x] !== 'g' || w.occupied[y * w.W + x] || w.solid[y * w.W + x]) continue;
      if (skip && skip(x, y)) continue;
      w.decor.push({ kind: kind, x: x * T + ox, y: y * T + oy }); n++;
    }
  }
  KG.scatter = scatter;

  KG.FRUIT_TREES = [[13, 9, 'apfel'], [27, 7, 'birne'], [11, 20, 'apfel'], [26, 21, 'orange'], [17, 24, 'birne'], [34, 25, 'apfel'], [9, 26, 'orange'], [22, 20, 'apfel']];

  // ============================================================ FARM
  Areas.farm = {
    W: 42, H: 30, bg: '#243d24',
    base: function (x, y, W, H) { return (x >= 3 && x <= 5) ? 'w' : ringBase(x, y, W, H); },
    build: function (w, state) {
      var x, y, W = w.W;
      // Weg von der Stalltür nach unten, nach rechts zum Garten, nach links zum Steg
      fillRect(w, 'p', 20, 12, 21, 15);
      fillRect(w, 'p', 6, 14, 30, 15);
      fillRect(w, 'p', 20, 16, 21, 29);                  // Weg ins Dorf (nach unten)
      fillRect(w, 'k', 4, 14, 5, 15);                    // Steg ins Wasser
      w.spawn = { x: 21 * T, y: 13 * T + 4, dir: 'down' };

      // Stall (8 x 6 Kacheln), Tür unten bei x=20,21
      var S = { tx: 17, ty: 6, w: 8, h: 6 };
      w.add({ kind: 'stall', x: (S.tx + 4) * T, y: (S.ty + S.h) * T });
      for (y = S.ty; y < S.ty + S.h; y++) for (x = S.tx; x < S.tx + S.w; x++) w.block(x, y);
      // Tür: hineingehen (Bett steht drinnen)
      for (x = 20; x <= 21; x++) { w.solid[11 * W + x] = false; delete w.occupied[11 * W + x]; }
      w.addExit(20, 11, 21, 11, 'stall', undefined, undefined, 'up');
      w.stall = S;

      // Zaun um den Futtergarten (Tor bei x=29, y=14 und 15)
      var fence = {};
      for (x = 29; x <= 38; x++) { fence[10 * W + x] = true; fence[21 * W + x] = true; }
      for (y = 10; y <= 21; y++) { fence[y * W + 29] = true; fence[y * W + 38] = true; }
      delete fence[14 * W + 29]; delete fence[15 * W + 29];
      Object.keys(fence).forEach(function (k) {
        k = +k; var fx = k % W, fy = (k - fx) / W, m = 0;
        if (fence[(fy - 1) * W + fx]) m |= 1; if (fence[fy * W + fx + 1]) m |= 2;
        if (fence[(fy + 1) * W + fx]) m |= 4; if (fence[fy * W + fx - 1]) m |= 8;
        w.add({ kind: 'fence', mask: m, x: fx * T + 8, y: (fy + 1) * T });
        w.block(fx, fy);
      });

      // Beete
      w.PLOT_ROWS.forEach(function (row, ri) {
        for (var c = 0; c < w.PLOTS_PER_ROW; c++) {
          var px = w.PLOT_X0 + c, idx = w.plots.length;
          w.plots.push({ tx: px, ty: row.y, row: ri, col: c, crop: row.crop });
          w.plotIndex[row.y * W + px] = idx; w.mark(px, row.y);
        }
        w.add({ kind: 'sign', sign: row.crop, x: 37 * T + 8, y: (row.y + 1) * T });
        w.block(37, row.y); w.setInter(37, row.y, { type: 'sign', id: row.crop });
      });
      // Schilder an Stall und Garten, Wegweiser zum Dorf
      w.add({ kind: 'sign', sign: 'stall', x: 19 * T + 8, y: 13 * T }); w.block(19, 12); w.setInter(19, 12, { type: 'sign', id: 'stall' });
      w.add({ kind: 'sign', sign: 'garten', x: 28 * T + 8, y: 14 * T }); w.block(28, 13); w.setInter(28, 13, { type: 'sign', id: 'garten' });
      w.add({ kind: 'deco', spr: 'wegweiserDown', x: 22 * T + 8, y: 18 * T }); w.block(22, 17); w.setInter(22, 17, { type: 'sign', id: 'wegweiserDorf' });

      // Fruchtbäume (id = Reihenfolge, wird im Spielstand gemerkt)
      KG.FRUIT_TREES.forEach(function (t, i) {
        var o = w.add({ kind: 'tree', fruit: t[2], tree: i, tx: t[0], ty: t[1], x: t[0] * T + 8, y: (t[1] + 1) * T });
        w.trees.push(o); w.block(t[0], t[1]); w.setInter(t[0], t[1], { type: 'tree', id: i });
      });

      // Büsche, Steine, Heuballen, Fass
      [[15, 11, 'bush'], [16, 17, 'bushBerry'], [24, 17, 'bush'], [8, 19, 'bushBlue'], [28, 6, 'bush'], [31, 8, 'bushBerry'],
       [13, 11, 'bush'], [38, 24, 'bush'], [18, 22, 'bushBerry'], [30, 24, 'bushBlue'], [8, 8, 'bush'], [24, 26, 'bush'],
       [14, 23, 'bush'], [36, 6, 'bushBerry'], [7, 12, 'bush'], [33, 22, 'bush']].forEach(function (b) {
        if (w.occupied[b[1] * W + b[0]]) return;
        w.add({ kind: 'bush', spr: b[2], x: b[0] * T + 8, y: (b[1] + 1) * T }); w.block(b[0], b[1]);
      });
      [[18, 17, 'stone'], [27, 13, 'stone'], [10, 18, 'stone'], [7, 22, 'rock'], [35, 8, 'rock'], [23, 24, 'stone'],
       [31, 24, 'stone'], [12, 6, 'stone'], [27, 18, 'stone'], [15, 24, 'stone'], [38, 14, 'stone']].forEach(function (b) {
        if (w.occupied[b[1] * W + b[0]]) return;
        w.add({ kind: 'stone', spr: b[2], x: b[0] * T + 8, y: (b[1] + 1) * T }); w.block(b[0], b[1]);
      });
      w.add({ kind: 'hay', x: 25 * T + 8, y: 12 * T }); w.block(25, 11);
      w.add({ kind: 'hay', x: 26 * T + 8, y: 12 * T }); w.block(26, 11);
      w.add({ kind: 'barrel', x: 16 * T + 8, y: 12 * T }); w.block(16, 11);

      // Freunde, Fundstücke, Familie (je nach Spielstand)
      // Pfad zum Sumpf (erst offen, wenn Mama davon erzählt hat)
      if (state.flags.sumpfOpen) {
        fillRect(w, 'p', 7, 16, 8, 29);
        // Pfad freiräumen: Büsche und Steine, die zufällig darauf stehen, werden entfernt
        function onPath(o) { var tx = Math.floor(o.x / T), ty = Math.floor((o.y - 1) / T); return tx >= 7 && tx <= 8 && ty >= 16 && ty <= 29; }
        w.objs = w.objs.filter(function (o) { return !(o.kind !== 'sign' && o.kind !== 'deco' && onPath(o)); });
        w.decor = w.decor.filter(function (o) { return !onPath(o); });
        for (y = 16; y <= 28; y++) for (x = 7; x <= 8; x++) { w.solid[y * W + x] = false; delete w.occupied[y * W + x]; }
        w.add({ kind: 'deco', spr: 'wegweiserSumpf', x: 9 * T + 8, y: 18 * T }); w.block(9, 17); w.setInter(9, 17, { type: 'sign', id: 'wegweiserSumpf' });
        w.addExit(7, 29, 8, 29, 'sumpf', 13 * T + 8, 17 * T, 'up');
      }
      if (KG.Social) KG.Social.addObjects(w, 'farm', state);

      // Wald am Rand: Bäume auf jeder zweiten Waldkachel
      for (y = 0; y < w.H; y++) for (x = 0; x < w.W; x++) {
        if (w.ground[y][x] === 'F' && (x + y) % 2 === 0) w.add({ kind: 'forest', x: x * T + 8, y: (y + 1) * T });
      }
      // Weg ins Dorf nach unten
      w.addExit(20, 29, 21, 29, 'dorf', 21 * T, 3 * T + 8, 'down');

      scatter(w, 2024, 700, 170, function (x, y) {
        return x < 6 || (x >= 17 && x <= 24 && y >= 6 && y <= 12) || (x >= 29 && x <= 38 && y >= 10 && y <= 21);
      });
    }
  };

  // ============================================================ DORF
  Areas.dorf = {
    W: 44, H: 32, bg: '#243d24',
    base: ringBase,
    build: function (w, state) {
      var x, y, W = w.W, open;
      fillRect(w, 'p', 20, 0, 21, 11);          // Weg von der Farm
      fillRect(w, 'c', 14, 12, 29, 20);         // Dorfplatz
      fillRect(w, 'p', 9, 11, 10, 13); fillRect(w, 'p', 9, 13, 13, 14);       // Weg zur Schule
      fillRect(w, 'p', 34, 11, 35, 13); fillRect(w, 'p', 30, 13, 35, 14);     // Weg zum Museum
      if (state.flags.ladenOpen) { fillRect(w, 'p', 14, 21, 15, 28); fillRect(w, 'p', 9, 27, 15, 28); }     // Weg zum Kartenladen (erst da, wenn der Laden aufgemacht hat)
      fillRect(w, 'p', 30, 15, 38, 16); fillRect(w, 'p', 36, 17, 37, 20);     // Weg zum alten Baum
      w.spawn = { x: 21 * T, y: 3 * T + 8, dir: 'down' };
      if (state.flags.steinbruchOpen) fillRect(w, 'p', 40, 22, 43, 23);       // Weg zum Steinbruch (öffnet, wenn Opa zu Hause ist)

      // Gebäude (7 Kacheln breit, 6 hoch), Tür in der Mitte unten
      function building(tx, ty, spr, roomId, ret, closedText, cond) {
        w.add({ kind: 'building', spr: spr, x: (tx + 3.5) * T, y: (ty + 6) * T });
        for (var yy = ty; yy < ty + 6; yy++) for (var xx = tx; xx < tx + 7; xx++) w.block(xx, yy);
        var dx = tx + 3, dy = ty + 5, isOpen = KG.Areas[roomId] && (!cond || cond(state));
        if (isOpen) {
          w.solid[dy * W + dx] = false; delete w.occupied[dy * W + dx];
          w.addExit(dx, dy, dx, dy, roomId, undefined, undefined, 'up');
        } else {
          w.setInter(dx, dy, { type: 'text', lines: closedText });
        }
        return isOpen;
      }
      building(6, 5, 'bldSchule', 'schule', null, ['Die Schule ist noch zu.', 'Sie öffnet bald!']);
      var museumOpen = building(31, 5, 'bldMuseum', 'museum', null, ['Das Museum ist noch zu.', 'Herr Igel wartet auf Freunde.', 'Hilf einem Kind im Dorf!'], function (s) { return KG.Family.museumOpen(s); });
      if (!museumOpen) w.add({ kind: 'deco', spr: 'schildBald', x: 34 * T + 8, y: 11 * T });
      if (state.flags.ladenOpen) building(6, 21, 'bldLaden', 'laden', null, ['Der Kartenladen ist noch zu.', 'Er öffnet bald!']);   // der Laden kommt erst, wenn Piet Münzen verdient hat

      // Brunnen, Marktstand, Laternen, Bänke
      w.add({ kind: 'deco', spr: 'brunnen', x: 22 * T, y: 17 * T });
      [[21, 15], [22, 15], [21, 16], [22, 16]].forEach(function (p) { w.block(p[0], p[1]); });
      w.setInter(21, 16, { type: 'text', lines: ['Ein schöner Brunnen.', 'Das Wasser ist ganz klar.'] });
      w.setInter(22, 16, { type: 'text', lines: ['Ein schöner Brunnen.', 'Das Wasser ist ganz klar.'] });
      w.add({ kind: 'deco', spr: 'marktstand', x: 27 * T, y: 20 * T });
      var markt = KG.Markt && KG.Markt.isDay(state);
      for (x = 25; x <= 28; x++) {
        w.block(x, 18); w.block(x, 19);
        w.setInter(x, 19, markt ? { type: 'npc', id: 'maus' } : { type: 'text', lines: KG.Markt.closedText(state) });
      }
      if (markt) { w.add({ kind: 'npc', npc: 'maus', x: 26 * T + 8, y: 21 * T, phase: 2 }); w.block(26, 20); w.setInter(26, 20, { type: 'npc', id: 'maus' }); }
      [[14, 12], [29, 12], [14, 20], [29, 20], [20, 11], [22, 11]].forEach(function (p, i) {
        if (i >= 4) return;
        w.add({ kind: 'deco', spr: 'lampe', x: p[0] * T + 8, y: (p[1] + 1) * T }); w.block(p[0], p[1]);
      });
      [[17, 13], [25, 13], [17, 19]].forEach(function (p) {
        w.add({ kind: 'deco', spr: 'bank', x: p[0] * T + 16, y: (p[1] + 1) * T }); w.block(p[0], p[1]); w.block(p[0] + 1, p[1]);
      });
      w.add({ kind: 'deco', spr: 'kiste', x: 24 * T + 8, y: 20 * T }); w.block(24, 19);
      w.add({ kind: 'barrel', x: 30 * T + 8, y: 19 * T }); w.block(30, 18);

      // Wegweiser zurück zur Farm
      w.add({ kind: 'deco', spr: 'wegweiserUp', x: 22 * T + 8, y: 4 * T }); w.block(22, 3);
      w.setInter(22, 3, { type: 'sign', id: 'wegweiserFarm' });

      // Alter Baum mit Bank (Mama sitzt später hier)
      w.add({ kind: 'deco', spr: 'alterBaum', x: 39 * T, y: 19 * T }); w.block(38, 18); w.block(39, 18);
      w.setInter(38, 18, { type: 'text', lines: ['Ein sehr alter Baum.', 'Er ist schön schattig.'] });
      w.setInter(39, 18, { type: 'text', lines: ['Ein sehr alter Baum.', 'Er ist schön schattig.'] });
      w.add({ kind: 'deco', spr: 'bank', x: 35 * T, y: 20 * T }); w.block(34, 19); w.block(35, 19);

      // Bäume und Büsche zum Verzieren
      [[4, 6], [4, 12], [4, 18], [3, 24], [17, 6], [27, 6], [41 - 1, 7], [40, 13], [40, 24], [31, 27], [24, 28], [37, 27], [18, 29 - 1], [4, 29 - 3], [28, 24]].forEach(function (p) {
        if (w.occupied[p[1] * W + p[0]] || w.ground[p[1]][p[0]] !== 'g') return;
        w.add({ kind: 'tree2', x: p[0] * T + 8, y: (p[1] + 1) * T }); w.block(p[0], p[1]);
      });
      [[13, 8], [15, 9], [28, 9], [30, 9], [12, 23], [13, 25], [24, 24], [26, 25], [32, 22], [38, 22], [16, 23], [40, 19]].forEach(function (b, i) {
        if (w.occupied[b[1] * W + b[0]] || w.ground[b[1]][b[0]] !== 'g') return;
        w.add({ kind: 'bush', spr: ['bush', 'bushBerry', 'bushBlue'][i % 3], x: b[0] * T + 8, y: (b[1] + 1) * T }); w.block(b[0], b[1]);
      });

      if (KG.Social) KG.Social.addObjects(w, 'dorf', state);

      // Waldrand mit Bäumen
      for (y = 0; y < w.H; y++) for (x = 0; x < w.W; x++) {
        if (w.ground[y][x] === 'F' && (x + y) % 2 === 0) w.add({ kind: 'forest', x: x * T + 8, y: (y + 1) * T });
      }
      w.addExit(20, 0, 21, 0, 'farm', 21 * T, 27 * T + 8, 'up');
      if (state.flags.steinbruchOpen) w.addExit(43, 22, 43, 23, 'steinbruch', 3 * T, 11 * T, 'right');

      scatter(w, 4242, 900, 200, function (x, y) { return false; });
      // Blumen-Ecken um den Platz
      scatter(w, 77, 600, 60, function (x, y) { return !((x >= 11 && x <= 32 && y >= 9 && y <= 23)); });
    }
  };
})();
