/* Steinbruch (Herr Murmel, Rechen-Felsen) und Kristallhöhle (Farb-Rätsel).
   Beides sind freiwillig (★): Sina kommt auch ohne sie weiter. Rubin liegt im Steinbruch, der Diamant in der Höhle.
   Der Steinbruch öffnet über Nacht, wenn Opa zu Hause ist. Die Höhle öffnet Herr Murmel. */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T, Areas = KG.Areas = KG.Areas || {};
  KG.Npc = KG.Npc || {};

  function G() { return KG.Game; }
  function S() { return KG.Game.state; }
  function gems(s) { s = s || S(); if (!s.gems) s.gems = {}; return s.gems; }
  function say(lines, done) { G().say(lines.map(function (t) { return ['murmel', t]; }), done); }

  var FELSEN = [[8, 5], [12, 15], [18, 7], [22, 16], [27, 12], [16, 18]];
  var DEKO_FELS = [[4, 4], [5, 16], [10, 19], [28, 5], [29, 18], [20, 13], [14, 4], [3, 19]];
  var HOEHLE_TX = 24;   // Eingang der Höhle im Steinbruch (Kachel x, zwei breit)

  KG.Stein = {
    felsN: function (s) { var n = 0; FELSEN.forEach(function (f, i) { if (s.flags['fels' + i]) n++; }); return n; },
    felsTotal: FELSEN.length
  };

  // ============================================================ STEINBRUCH
  Areas.steinbruch = {
    W: 32, H: 22, bg: '#243d24',
    base: function (x, y, W, H) {
      if (x < 2 || x >= W - 2 || y < 2 || y >= H - 2) return 'F';
      return (KG.hash(x, y) % 7 < 5) ? 'm' : 'g';
    },
    entry: { x: 3 * T, y: 11 * T, dir: 'right' },
    build: function (w, state) {
      var x, y, W = w.W, fl = state.flags;
      for (x = 0; x <= 16; x++) { w.setG(x, 10, 'p'); w.setG(x, 11, 'p'); }
      if (fl.hoehleOpen) for (y = 4; y <= 11; y++) { w.setG(HOEHLE_TX, y, 'p'); w.setG(HOEHLE_TX + 1, y, 'p'); }
      DEKO_FELS.forEach(function (d) { w.add({ kind: 'stone', spr: 'rock', x: d[0] * T + 8, y: (d[1] + 1) * T }); w.block(d[0], d[1]); });
      FELSEN.forEach(function (f, i) {
        if (fl['fels' + i]) return;
        w.add({ kind: 'stone', spr: 'rock', x: f[0] * T + 8, y: (f[1] + 1) * T }); w.block(f[0], f[1]);
        w.setInter(f[0], f[1], { type: 'fels', id: i });
      });
      // Herr Murmel
      w.add({ kind: 'npc', npc: 'murmel', x: 6 * T + 8, y: 9 * T, phase: 1 }); w.block(6, 8); w.setInter(6, 8, { type: 'npc', id: 'murmel' });
      // Höhle
      if (fl.hoehleOpen) {
        w.add({ kind: 'deco', spr: 'hoehleEingang', x: (HOEHLE_TX + 1) * T, y: 4 * T });
        for (y = 1; y <= 2; y++) for (x = HOEHLE_TX - 1; x <= HOEHLE_TX + 2; x++) w.block(x, y);
        w.block(HOEHLE_TX - 1, 3); w.block(HOEHLE_TX + 2, 3);
        w.addExit(HOEHLE_TX, 3, HOEHLE_TX + 1, 3, 'hoehle', 8 * T, 10 * T + 4, 'up');
      }
      [[6, 12, 'bush'], [13, 8, 'bushBerry'], [26, 17, 'bush'], [9, 13, 'bushBlue'], [20, 4, 'bush']].forEach(function (b) {
        if (w.occupied[b[1] * W + b[0]]) return; w.add({ kind: 'bush', spr: b[2], x: b[0] * T + 8, y: (b[1] + 1) * T }); w.block(b[0], b[1]);
      });
      for (y = 0; y < w.H; y++) for (x = 0; x < w.W; x++) if (w.ground[y][x] === 'F' && (x + y) % 2 === 0) w.add({ kind: 'forest', x: x * T + 8, y: (y + 1) * T });
      w.addExit(0, 10, 0, 11, 'dorf', 41 * T, 23 * T, 'left');
      KG.scatter(w, 808, 500, 50, function () { return false; });
    }
  };

  // ============================================================ KRISTALLHÖHLE
  var SEQ = ['topas', 'saphir', 'smaragd'], CRY_X = { topas: 4, saphir: 7, smaragd: 10 }, seq = [];
  Areas.hoehle = {
    W: 16, H: 12, bg: '#10101c',
    base: function (x, y, W, H) {
      if (x === 0 || x === W - 1) return 'B';
      if (y === H - 1) return (x === 7 || x === 8) ? 'o' : 'B';
      if (y <= 1) return 'W';
      return 'm';
    },
    entry: { x: 8 * T, y: 10 * T + 4, dir: 'up' },
    build: function (w, state) {
      var fl = state.flags;
      w.add({ kind: 'deco', spr: 'tafel', x: 7 * T + 8, y: 2 * T }); w.block(7, 2);
      w.setInter(7, 2, { type: 'text', lines: ['Lies die Tafel:', 'Zuerst die Sonne.', 'Dann das Wasser.', 'Dann das Blatt.', 'Berühre die Kristalle der Reihe nach.'] });
      Object.keys(CRY_X).forEach(function (id) {
        var tx = CRY_X[id];
        w.add({ kind: 'deco', spr: 'sockel', x: tx * T + 8, y: 6 * T }); w.block(tx, 5);
        w.add({ kind: 'deco', spr: 'gem_' + id, x: tx * T + 8, y: 6 * T - 2 });
        w.setInter(tx, 5, { type: 'kristall', id: id });
      });
      w.add({ kind: 'deco', spr: 'pflanze', x: 1 * T + 8, y: 10 * T }); w.block(1, 9);
      w.add({ kind: 'deco', spr: 'pflanze', x: 14 * T + 8, y: 10 * T }); w.block(14, 9);
      if (fl.hoehleGeloest && !gems(state).diamant) { /* der Diamant liegt als Fundstück bereit (siehe KG.PICKUPS) */ }
      if (KG.Social) KG.Social.addObjects(w, 'hoehle', state);
      w.addExit(7, 11, 8, 11, 'steinbruch', (HOEHLE_TX + 1) * T, 5 * T, 'down');
    }
  };
  KG.PICKUPS.gem_diamant = {
    area: 'hoehle', tx: 7, ty: 8, name: 'Diamant',
    visible: function (s) { return !!s.flags.hoehleGeloest && !(s.gems && s.gems.diamant); },
    pick: ['Hinter den Kristallen liegt etwas!', 'Ein Diamant! Klar wie Eis.', 'Der kommt ins Museum.'],
    onPick: function () { gems().diamant = true; G().saveNow(); G().updateHud(); }
  };
  KG.Handlers = KG.Handlers || {};
  KG.Handlers.kristall = function (t) {
    var s = S(), id = t.it.id, g = KG.GEMS.filter(function (x) { return x.id === id; })[0];
    if (KG.Audio) KG.Audio.play('tick');
    seq.push(id);
    if (seq[seq.length - 1] !== SEQ[seq.length - 1]) { seq = []; return G().schildi(['Bling! Der Kristall flackert.', 'Das war nicht die richtige Reihenfolge.', 'Lies die Tafel und fang noch mal an.']); }
    if (seq.length < SEQ.length) return G().toast(g.name + ' leuchtet! ' + seq.length + ' von ' + SEQ.length);
    seq = [];
    if (s.flags.hoehleGeloest) return G().schildi(['Alle Kristalle leuchten schön.']);
    s.flags.hoehleGeloest = true; G().saveNow(); G().refresh(); if (KG.Audio) KG.Audio.play('happy');
    G().schildi(['Alle drei Kristalle leuchten!', 'Hinten in der Höhle glitzert etwas.', 'Schau mal nach!']);
  };

  // ============================================================ FELSEN UND HERR MURMEL
  KG.Handlers.fels = function (t) {
    var s = S(), i = t.it.id, F = KG.Fragen;
    var q = F.plain(F.stufe(s));
    KG.Text.ask('schildi', 'Der Fels bricht bei: ' + q.q, q.opts, function (k) {
      if (k !== q.right) { if (KG.Audio) KG.Audio.play('wrong'); return G().schildi(['Der Fels hält noch.', q.hint ? 'Tipp: ' + q.hint : 'Probier es noch mal!']); }
      if (KG.Audio) KG.Audio.play('right');
      s.flags['fels' + i] = true; G().refresh();
      var n = KG.Stein.felsN(s), lines = ['Krach! Der Fels bricht auseinander.'];
      if (n >= 3 && !gems(s).rubin) {
        gems(s).rubin = true; lines.push('Drinnen glitzert es rot!', 'Ein Rubin! Rot wie eine Erdbeere.', 'Der kommt ins Museum.');
      } else { G().addCoins(1, false); lines.push('Zwischen den Brocken liegt eine Münze.', '+1 Münze'); }
      G().saveNow(); G().updateHud();
      G().schildi(lines);
    });
  };
  KG.Npc.murmel = function () {
    var s = S(), fl = s.flags;
    if (!fl.murmelMet) {
      fl.murmelMet = true; G().saveNow();
      return say(['Hallo Piet! Ich bin Herr Murmel.', 'Ich bin der Chef vom Steinbruch.', 'Die Felsen hier sind frech.', 'Sie brechen nur, wenn man rechnet.', 'Stell dich an einen Fels. Löse die Aufgabe.', 'Manchmal steckt ein Edelstein drin!']);
    }
    if (!fl.hoehleOpen && (gems(s).rubin || KG.Stein.felsN(s) >= 3)) {
      fl.hoehleOpen = true; G().saveNow(); G().forgetGround('steinbruch'); G().refresh();
      return say(['Du bist ein toller Steinklopfer!', 'Weißt du was? Oben im Steinbruch ist eine Höhle.', 'Dort leuchten Kristalle.', 'Vielleicht liegt dort noch ein Stein.', 'Der Weg ist jetzt frei!']);
    }
    if (fl.hoehleOpen) return say(['Die Kristallhöhle ist oben im Steinbruch.', 'Lies dort die Tafel.']);
    say(['Brich noch ein paar Felsen.', 'Du hast ' + KG.Stein.felsN(s) + ' von ' + KG.Stein.felsTotal + ' geschafft.']);
  };
})();
