/* Räume im Dorf: Schule und Kartenladen (und später das Museum).
   Wände: 'W' (Rückwand, 2 Reihen), 'B' (Rand), Boden: 'o'. Türen sind Zonen am unteren Rand. */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T, Areas = KG.Areas = KG.Areas || {};

  // Raum-Grundform: Rückwand oben, Rand links/rechts/unten, Tür unten bei den Kacheln doorX..doorX+1
  function roomBase(doorX) {
    return function (x, y, W, H) {
      if (x === 0 || x === W - 1) return 'B';
      if (y === H - 1) return (x === doorX || x === doorX + 1) ? 'o' : 'B';
      if (y <= 1) return 'W';
      return 'o';
    };
  }
  function desk(w, x, y) { w.add({ kind: 'deco', spr: 'pult', x: x * T + 8, y: (y + 1) * T }); w.block(x, y); }
  function plant(w, x, y) { w.add({ kind: 'deco', spr: 'pflanze', x: x * T + 8, y: (y + 1) * T }); w.block(x, y); }

  // ============================================================ SCHULE
  Areas.schule = {
    W: 14, H: 11, bg: '#1a120a', base: roomBase(6),
    entry: { x: 7 * T, y: 9 * T + 12, dir: 'up' },
    build: function (w, state) {
      w.decor.push({ kind: 'teppichSchule', x: 7 * T, y: 7 * T });
      w.add({ kind: 'deco', spr: 'regal', x: 2 * T, y: 2 * T });
      w.add({ kind: 'deco', spr: 'fenster', x: 3 * T + 8, y: 2 * T });
      w.add({ kind: 'deco', spr: 'tafel', x: 7 * T, y: 2 * T });
      w.add({ kind: 'deco', spr: 'fenster', x: 10 * T + 8, y: 2 * T });
      w.add({ kind: 'deco', spr: 'regal2', x: 12 * T, y: 2 * T });
      [5, 7].forEach(function (y) { [2, 4, 9, 11].forEach(function (x) { desk(w, x, y); }); });
      plant(w, 1, 9); plant(w, 12, 9);
      // Lehrerin Frau Eule steht vor der Tafel
      w.add({ kind: 'npc', npc: 'eule', x: 7 * T + 8, y: 4 * T, phase: 1 });
      w.block(7, 3); w.setInter(7, 3, { type: 'npc', id: 'eule' });
      w.addExit(6, 10, 7, 10, 'dorf', 9 * T + 8, 11 * T + 12, 'down');
    }
  };

  // ============================================================ KARTENLADEN
  Areas.laden = {
    W: 12, H: 10, bg: '#1a120a', base: roomBase(5),
    entry: { x: 6 * T, y: 8 * T + 12, dir: 'up' },
    build: function (w, state) {
      var x;
      w.decor.push({ kind: 'teppichLaden', x: 6 * T, y: 7 * T });
      w.add({ kind: 'deco', spr: 'kartenregal', x: 2 * T + 8, y: 2 * T });
      w.add({ kind: 'deco', spr: 'fenster', x: 6 * T, y: 2 * T });
      w.add({ kind: 'deco', spr: 'kartenregal', x: 9 * T + 8, y: 2 * T });
      w.add({ kind: 'deco', spr: 'theke', x: 6 * T, y: 5 * T });
      for (x = 3; x <= 8; x++) { w.block(x, 4); w.setInter(x, 4, { type: 'npc', id: 'dachs' }); }
      w.add({ kind: 'npc', npc: 'dachs', x: 5 * T + 8, y: 4 * T - 4, phase: 2 });
      w.block(5, 3); w.setInter(5, 3, { type: 'npc', id: 'dachs' });
      w.add({ kind: 'deco', spr: 'staender', x: 2 * T + 8, y: 7 * T }); w.block(2, 6);
      w.add({ kind: 'deco', spr: 'staender', x: 9 * T + 8, y: 7 * T }); w.block(9, 6);
      plant(w, 1, 8); plant(w, 10, 8);
      // Hinter der Theke ist Frau Dachs' Platz: wer dort hinläuft, wird freundlich zurückgeschickt
      w.addZone(1, 2, 10, 3, function (pl) {
        pl.x = 5 * T + 8; pl.y = 6 * T; pl.dir = 'up'; pl.moving = false; KG.Input.releaseAll();
        KG.Text.say('dachs', ['Nein, nein, nein, nein!', 'Nicht hinter den Tresen!', 'Hier darf nur ich stehen.', 'Komm bitte wieder nach vorne.']);
      });
      w.addExit(5, 9, 6, 9, 'dorf', 9 * T + 8, 27 * T + 12, 'down');
    }
  };
})();
