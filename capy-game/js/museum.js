/* Museum (Herr Igel, Vitrinen, Edelsteine) und Sumpf (Opa, vier Fundstücke). */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T, UI = KG.UI, Areas = KG.Areas = KG.Areas || {};

  function G() { return KG.Game; }
  function S() { return KG.Game.state; }
  function gems() { var s = S(); if (!s.gems) s.gems = {}; return s.gems; }

  function roomBase(doorX) {
    return function (x, y, W, H) {
      if (x === 0 || x === W - 1) return 'B';
      if (y === H - 1) return (x === doorX || x === doorX + 1) ? 'o' : 'B';
      if (y <= 1) return 'W';
      return 'o';
    };
  }

  // ============================================================ MUSEUM
  var SLOTS = [['gem', 0, 2], ['gem', 1, 4], ['gem', 2, 6], ['pokal', 0, 8], ['gem', 3, 10], ['gem', 4, 12], ['gem', 5, 14]];
  Areas.museum = {
    W: 16, H: 11, bg: '#1a120a', base: roomBase(7),
    entry: { x: 8 * T, y: 9 * T + 12, dir: 'up' },
    build: function (w, state) {
      var have = state.gems || {};
      w.add({ kind: 'deco', spr: 'fenster', x: 5 * T, y: 2 * T }); w.add({ kind: 'deco', spr: 'fenster', x: 11 * T, y: 2 * T });
      SLOTS.forEach(function (sl) {
        var tx = sl[2], ty = 3, name, owned, sprName;
        if (sl[0] === 'gem') { var g = KG.GEMS[sl[1]]; name = g.name; owned = !!have[g.id]; sprName = 'gem_' + g.id; }
        else { name = 'Goldener Pokal'; owned = !!state.pokal; sprName = 'pokalMini'; }
        w.add({ kind: 'deco', spr: 'vitrine', x: tx * T + 8, y: (ty + 1) * T }); w.block(tx, ty);
        if (owned) w.add({ kind: 'deco', spr: sprName, x: tx * T + 8, y: (ty + 1) * T + 1 });
        else if (sl[0] === 'gem') w.add({ kind: 'deco', spr: 'gemGhost_' + KG.GEMS[sl[1]].id, x: tx * T + 8, y: (ty + 1) * T + 1 });   // blasser Stein: zeigt die Farbe auch ohne Kauf
        var desc = sl[0] === 'gem' ? KG.GEMS[sl[1]].desc : 'Für eine volle Kartenseite.';
        w.setInter(tx, ty, { type: 'text', lines: owned ? [name + '.', desc + '.', 'Schön ausgestellt!'] : [name + '.', desc + '.', 'Hier ist noch ein Platz frei.'] });
      });
      // Geschenke von Opa und den Freunden (zweite Reihe)
      var FTEXT = {
        perlen: ['Opa hat sie im Sumpf getaucht.', 'Opa bringt sie, wenn er zu Hause ist.'],
        bild: ['Fina hat es für das Museum gemalt.', 'Fina malt es, wenn ihr beste Freunde seid.'],
        muschel: ['Otto hat sie am Fluss gesammelt.', 'Otto schenkt sie, wenn ihr beste Freunde seid.'],
        medaille: ['Hanni hat sie beim Seilspringen gewonnen.', 'Hanni schenkt sie, wenn ihr beste Freunde seid.']
      };
      var FX = { perlen: 2, bild: 5, muschel: 11, medaille: 14 };
      KG.Family.funde(state).forEach(function (f) {
        var tx = FX[f.id];
        w.add({ kind: 'deco', spr: 'vitrine', x: tx * T + 8, y: 6 * T }); w.block(tx, 5);
        if (f.have) w.add({ kind: 'deco', spr: 'ex_' + f.id, x: tx * T + 8, y: 6 * T + 1 });
        w.setInter(tx, 5, { type: 'text', lines: f.have ? [f.name + '.', FTEXT[f.id][0], 'Schön ausgestellt!'] : ['Hier ist noch ein Platz frei.', 'Für: ' + f.name + '.', FTEXT[f.id][1]] });
      });
      w.add({ kind: 'npc', npc: 'igel', x: 8 * T + 8, y: 8 * T, phase: 1 }); w.block(8, 7); w.setInter(8, 7, { type: 'npc', id: 'igel' });
      w.add({ kind: 'deco', spr: 'pflanze', x: 1 * T + 8, y: 9 * T }); w.block(1, 8);
      w.add({ kind: 'deco', spr: 'pflanze', x: 14 * T + 8, y: 9 * T }); w.block(14, 8);
      if (KG.Family) KG.Family.addObjects(w, 'museum', state);
      w.addExit(7, 10, 8, 10, 'dorf', 34 * T + 8, 11 * T + 12, 'down');
    }
  };

  // Herr Igel: Edelsteine kaufen
  function shop() {
    var sel = 0, msg = '';
    var rows = [{ pokal: true }].concat(KG.GEMS.map(function (g) { return { gem: g }; }));
    function buy() {
      var r = rows[sel], s = S();
      if (r.pokal) { msg = s.pokal ? 'Der Pokal steht schon da!' : 'Den Pokal gibt es für eine volle Kartenseite.'; return; }
      if (gems()[r.gem.id]) { msg = 'Den hast du schon!'; return; }
      if (s.coins < r.gem.price) { msg = 'Dafür fehlen dir noch Münzen.'; return; }
      if (KG.Audio) KG.Audio.play('coin'); s.coins -= r.gem.price; gems()[r.gem.id] = true; G().updateHud(); G().saveNow();
      msg = r.gem.name + ' ist jetzt im Museum!';
    }
    UI.open({
      render: function (el) {
        var s = S(), st = KG.Family.stage(s);
        el.appendChild(UI.el('h1', null, 'Edelsteine'));
        el.appendChild(UI.el('p', 'buch-sub', 'Museum Stufe ' + st + '   -   Münzen: ' + s.coins));
        var list = UI.el('div', 'opts');
        rows.forEach(function (r, i) {
          var b = UI.el('button', 'opt gemrow' + (i === sel ? ' sel' : ''));
          b.type = 'button';
          var icon = r.pokal ? KG.spr.pokal.toDataURL() : KG.spr.icons['gem_' + r.gem.id];
          b.appendChild(UI.img(icon, 'gem-img'));
          var owned = r.pokal ? s.pokal : gems()[r.gem.id];
          b.appendChild(UI.el('span', 'gem-name', r.pokal ? 'Goldener Pokal' : r.gem.name));
          b.appendChild(UI.el('span', 'gem-price', owned ? 'ausgestellt' : (r.pokal ? 'Kartenseite' : r.gem.price + ' Münzen')));
          b.addEventListener('pointerdown', function (e) { e.preventDefault(); sel = i; buy(); UI.rerender(); });
          list.appendChild(b);
        });
        el.appendChild(list);
        el.appendChild(UI.el('p', 'q-fb', msg || 'Münzen verdienst du in der Schule.'));
        el.appendChild(UI.button('Fertig', 'zu', UI.close));
      },
      onNav: function (dx, dy) { var d = (dx + dy) > 0 ? 1 : -1; sel = (sel + d + rows.length) % rows.length; msg = ''; UI.rerender(); },
      onAction: function () { buy(); UI.rerender(); },
      onBack: function () { UI.close(); },
      onClose: function () {
        var s = S(); G().refresh(); G().saveNow();
        if (KG.Family.stage(s) >= 2 && !KG.Family.has('schwester') && !s.flags.sisterSeen) {
          s.flags.sisterSeen = true;
          G().say([['igel', 'Schau, Besuch ist gekommen!'], ['igel', 'Sie mag unser Museum.']]);
        }
      }
    });
  }
  KG.Npc.igel = function () {
    var s = S();
    if (!s.flags.igelMet) {
      s.flags.igelMet = true; G().saveNow();
      return KG.Text.say('igel', ['Willkommen im Museum!', 'Ich bin Herr Igel.', 'Das Museum ist noch leer.', 'Hilf mir, es zu füllen!', 'Edelsteine kaufst du bei mir.', 'Münzen gibt es in der Schule.', 'Freunde und Opa schenken Stücke.', 'Für eine volle Kartenseite gibt es einen Pokal.'], shop);
    }
    if (s.pokal && !s.flags.pokalPlaced) {
      s.flags.pokalPlaced = true; G().refresh();
      return KG.Text.say('igel', ['Der goldene Pokal!', 'Er bekommt den Ehrenplatz.'], shop);
    }
    if (s.coins < 3 && KG.Family.exhibits(s) < 3) return KG.Text.say('igel', ['Hallo Piet!', 'Für Edelsteine brauchst du Münzen.', 'In der Schule gibt es welche.'], shop);
    shop();
  };

  // ============================================================ SUMPF
  function pond(w, cx, cy, rx, ry) {
    for (var y = cy - ry; y <= cy + ry; y++) for (var x = cx - rx; x <= cx + rx; x++) {
      var dx = (x - cx) / (rx + 0.5), dy = (y - cy) / (ry + 0.5);
      if (dx * dx + dy * dy <= 1) w.setG(x, y, 's');   // 's' = Sumpfwasser, darin kann Piet schwimmen
    }
  }
  var PONDS = [[7, 6, 3, 2], [19, 6, 4, 2], [8, 12, 3, 2], [20, 12, 3, 2]];
  Areas.sumpf = {
    W: 28, H: 20, bg: '#243d24',
    base: function (x, y, W, H) {
      if (x < 2 || x >= W - 2 || y < 2 || y >= H - 2) return 'F';
      return (KG.hash(x, y) % 5 < 3) ? 'm' : 'g';
    },
    entry: { x: 13 * T + 8, y: 17 * T, dir: 'up' },
    build: function (w, state) {
      var x, y, r = KG.rng(99);
      PONDS.forEach(function (p) { pond(w, p[0], p[1], p[2], p[3]); });
      for (y = 9; y <= 19; y++) { w.setG(13, y, 'p'); w.setG(14, y, 'p'); }
      // Schilf am Teichrand, Seerosen auf dem Wasser (Schmuck)
      PONDS.forEach(function (p, k) {
        for (var i = 0; i < 4; i++) {
          var sx = p[0] + (i % 2 ? p[2] + 1 : -p[2] - 1), sy = p[1] + (i < 2 ? 0 : p[3] + 1) + (i % 2 ? 1 : 0);
          if (w.ground[sy] && w.ground[sy][sx] && w.ground[sy][sx] !== 's' && w.ground[sy][sx] !== 'F' && !w.occupied[sy * w.W + sx]) {
            w.add({ kind: 'deco', spr: 'schilf', x: sx * T + 8, y: (sy + 1) * T }); w.block(sx, sy);
          }
        }
        for (i = 0; i < 4; i++) {
          var lx = p[0] - p[2] + 1 + ((r() * (p[2] * 2 - 1)) | 0), ly = p[1] - 1 + ((r() * 3) | 0);
          if (w.ground[ly][lx] === 's') w.decor.push({ kind: 'seerose', x: lx * T + 8, y: ly * T + 8 });
        }
      });
      if (KG.Social) KG.Social.addObjects(w, 'sumpf', state);
      for (y = 0; y < w.H; y++) for (x = 0; x < w.W; x++) {
        if (w.ground[y][x] === 'F' && (x + y) % 2 === 0) w.add({ kind: 'forest', x: x * T + 8, y: (y + 1) * T });
      }
      w.addExit(13, 19, 14, 19, 'farm', 8 * T, 27 * T + 8, 'up');
      var ts = KG.Tauch.spot(state);
      if (!KG.Tauch.done(state) && w.ground[ts[1]][ts[0]] === 's') {
        w.add({ kind: 'pickup', pickup: 'glitzer', x: ts[0] * T + 8, y: (ts[1] + 1) * T - 2 }); w.setInter(ts[0], ts[1], { type: 'tauch' });
      }
      KG.scatter(w, 555, 500, 40, function () { return false; });
    }
  };

  // Drei Perlen für Opa (unter Wasser) und jeden Tag ein Glitzer-Fund beim Tauchen
  KG.OPA_PERLEN.forEach(function (id, i) {
    var sp = [[7, 6], [19, 7], [8, 12]][i];
    KG.PICKUPS[id] = { area: 'sumpf', tx: sp[0], ty: sp[1], name: 'Perle', visible: function (s) { return s.quests.opa === 'perlen' && !s.items[id]; }, pick: ['Eine Perle! So schön.'] };
  });
  var TAUCH = [[6, 6], [8, 7], [18, 5], [21, 7], [7, 12], [9, 13], [19, 11], [21, 13]];
  KG.Tauch = {
    spot: function (s) { return TAUCH[(s.day * 5) % TAUCH.length]; },
    done: function (s) { return !!s.flags['tauch' + s.day]; }
  };
  KG.Handlers = KG.Handlers || {};
  KG.Handlers.tauch = function () {
    var g = G(), s = S(), n = 1 + ((s.day * 7) % 3 === 0 ? 1 : 0);
if (KG.Audio) KG.Audio.play('splash'); s.flags['tauch' + s.day] = true; g.addCoins(n, false); g.saveNow(); g.refresh();
    g.schildi(['Es glitzert unter Wasser!', 'Eine Perle! +' + n + (n === 1 ? ' Münze' : ' Münzen')]);
  };

  // Die vier Fundstücke für Opa (sichtbar, sobald Opa gefragt hat)
  var OPA_SPOTS = { alge: [12, 5, 'Eine Alge! Schön grün.'], schilf: [6, 9, 'Ein Schilfrohr! Das ist für Opa.'], seerose: [16, 14, 'Eine Seerose! Wie schön.'], frosch: [13, 3, 'Ein Frosch! Quak!'] };
  KG.OPA_SPOT_LIST = OPA_SPOTS;
  Object.keys(OPA_SPOTS).forEach(function (id) {
    var o = OPA_SPOTS[id];
    KG.PICKUPS[id] = {
      area: 'sumpf', tx: o[0], ty: o[1], name: id,
      visible: function (s) { return s.quests.opa === 'run' && !s.items[id]; },
      pick: [o[2]]
    };
  });
})();
