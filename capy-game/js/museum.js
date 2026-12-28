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

  // Herr Igel: zeigt die Sammlung (Edelsteine werden gefunden, nicht gekauft)
  var GEM_WO = {
    topas: 'Im Sumpf, auf dem Boden.', amethyst: 'Im Sumpf, auf dem Boden.', saphir: 'Im Sumpf, auf dem Boden.',
    smaragd: 'Beim Tauchen im Sumpf. Oder auf dem Markt.', rubin: 'Im Steinbruch. Oder auf dem Markt.', diamant: 'In der Kristallhöhle. Oder auf dem Markt.'
  };
  function gemWo(s, id) {
    if (id === 'rubin' && !s.flags.steinbruchOpen) return 'Dafür musst du weiter suchen. Später!';
    if (id === 'diamant' && !s.flags.hoehleOpen) return 'Dafür musst du weiter suchen. Später!';
    return GEM_WO[id];
  }
  KG.GEM_WO = gemWo;
  function shop() {
    var sel = 0, msg = '';
    var rows = [{ pokal: true }].concat(KG.GEMS.map(function (g) { return { gem: g }; }));
    UI.open({
      render: function (el) {
        var s = S(), st = KG.Family.stage(s);
        el.appendChild(UI.el('h1', null, 'Unsere Sammlung'));
        el.appendChild(UI.el('p', 'buch-sub', 'Museum Stufe ' + st + '   -   Edelsteine: ' + gemsOwned(s) + ' von ' + KG.GEMS.length));
        var list = UI.el('div', 'opts');
        rows.forEach(function (r, i) {
          var b = UI.el('button', 'opt gemrow' + (i === sel ? ' sel' : ''));
          b.type = 'button';
          var icon = r.pokal ? KG.spr.pokal.toDataURL() : KG.spr.icons['gem_' + r.gem.id];
          b.appendChild(UI.img(icon, 'gem-img'));
          var owned = r.pokal ? s.pokal : gems()[r.gem.id];
          b.appendChild(UI.el('span', 'gem-name', r.pokal ? 'Goldener Pokal' : r.gem.name));
          b.appendChild(UI.el('span', 'gem-price', owned ? 'ausgestellt' : 'noch nicht gefunden'));
          b.addEventListener('pointerdown', function (e) { e.preventDefault(); sel = i; info(); UI.rerender(); });
          list.appendChild(b);
        });
        el.appendChild(list);
        el.appendChild(UI.el('p', 'q-fb', msg || 'Wähle einen Stein. Ich sage dir, wo man ihn findet.'));
        el.appendChild(UI.button('Fertig', 'zu', UI.close));
      },
      onNav: function (dx, dy) { var d = (dx + dy) > 0 ? 1 : -1; sel = (sel + d + rows.length) % rows.length; msg = ''; UI.rerender(); },
      onAction: function () { info(); UI.rerender(); },
      onBack: function () { UI.close(); },
      onClose: function () {
        var s = S(); G().refresh(); G().saveNow();
        if (KG.Family.stage(s) >= 2 && !KG.Family.has('schwester') && !s.flags.sisterSeen) {
          s.flags.sisterSeen = true;
          G().say([['igel', 'Schau, Besuch ist gekommen!'], ['igel', 'Sie mag unser Museum.']]);
        }
      }
    });
    function info() {
      var r = rows[sel], s = S();
      if (r.pokal) { msg = s.pokal ? 'Der Pokal steht schon da!' : 'Den Pokal gibt es für eine volle Kartenseite.'; return; }
      msg = gems()[r.gem.id] ? r.gem.name + ': ' + r.gem.desc + '. Schön ausgestellt!' : r.gem.name + ': ' + r.gem.desc + '. ' + gemWo(s, r.gem.id);
    }
  }
  function gemsOwned(s) { var n = 0; KG.GEMS.forEach(function (g) { if (s.gems && s.gems[g.id]) n++; }); return n; }
  KG.Npc.igel = function () {
    var s = S();
    if (!s.flags.igelMet) {
      s.flags.igelMet = true; G().saveNow();
      return KG.Text.say('igel', ['Willkommen im Museum!', 'Ich bin Herr Igel.', 'Das Museum ist noch leer.', 'Hilf mir, es zu füllen!', 'Edelsteine findest du draußen.', 'Im Sumpf glitzert es am Boden.', 'Freunde und Opa schenken Stücke.', 'Für eine volle Kartenseite gibt es einen Pokal.'], shop);
    }
    if (s.pokal && !s.flags.pokalPlaced) {
      s.flags.pokalPlaced = true; G().refresh();
      return KG.Text.say('igel', ['Der goldene Pokal!', 'Er bekommt den Ehrenplatz.'], shop);
    }
    if (KG.Family.exhibits(s) < 3 && gemsOwned(s) === 0) return KG.Text.say('igel', ['Hallo Piet!', 'Such Edelsteine im Sumpf.', 'Sie glitzern am Boden.'], shop);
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
      // Start-Schild für Opas Wegbeschreibung (Perlen): daneben auf dem Weg stehen, dann zählen
      if (!w.occupied[17 * w.W + 12] && w.ground[17][12] !== 's') {
        w.add({ kind: 'deco', spr: 'wegweiserSumpf', x: 12 * T + 8, y: 18 * T }); w.block(12, 17);
        w.setInter(12, 17, { type: 'text', lines: ['START!', 'Von hier zählen Opas Schritte.', 'Stell dich auf den Weg rechts neben das Schild.', 'Ein Schritt ist ein Feld.'] });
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
  // Die Perlen leuchten nicht. Opa beschreibt den Weg vom Start-Schild am Eingang: N Schritte nach oben, M zur Seite, dort tauchen.
  // Ein Schritt ist eine Kachel. Es zählt auch, wenn man ein bisschen daneben taucht (1 Kachel Spielraum).
  var START = [13, 17], PERLE_SPOT = { perle1: [7, 6], perle2: [19, 7], perle3: [8, 12] };
  function stepsText(n) { return n + (n === 1 ? ' Schritt' : ' Schritte'); }
  KG.Perlen = {
    START: START,
    active: function (s) { return s.quests.opa === 'perlen' && KG.OPA_PERLEN.some(function (id) { return !s.items[id]; }); },
    route: function (id) {
      var sp = PERLE_SPOT[id], up = START[1] - sp[1], side = sp[0] - START[0];
      return stepsText(up) + ' nach oben, dann ' + stepsText(Math.abs(side)) + ' nach ' + (side < 0 ? 'links' : 'rechts') + '. Dort tauchen.';
    },
    // Alle Wege, die noch fehlen (zum Nachlesen im Ziel und in der Aufgabenliste)
    routes: function (s) {
      var k = 0, out = [];
      KG.OPA_PERLEN.forEach(function (id) { k++; if (!s.items[id]) out.push('Perle ' + k + ': ' + KG.Perlen.route(id)); });
      return 'Start: Schild am Sumpf-Eingang. ' + out.join(' ');
    },
    dive: function (tx, ty) {
      var g = G(), s = S(), best = null, bestId = null, k = 0;
      KG.OPA_PERLEN.forEach(function (id) {
        if (s.items[id]) return;
        var sp = PERLE_SPOT[id], d = Math.max(Math.abs(tx - sp[0]), Math.abs(ty - sp[1]));
        if (best === null || d < best) { best = d; bestId = id; }
      });
      if (KG.Audio) KG.Audio.play('splash');
      if (best !== null && best <= 1) {
        s.items[bestId] = true; g.saveNow(); g.refresh();
        var n = KG.OPA_PERLEN.filter(function (id) { return s.items[id]; }).length;
        return g.schildi(['Du tauchst... Eine Perle!', 'Das ist Perle ' + (KG.OPA_PERLEN.indexOf(bestId) + 1) + '. Du hast ' + n + ' von 3.']);
      }
      if (best !== null && best <= 3) return g.schildi(['Du tauchst...', 'Es glitzert ein bisschen!', 'Du bist ganz nah. Probier ein Stück daneben.']);
      g.schildi(['Du tauchst...', 'Hier ist nur Wasser.', 'Lies Opas Weg noch mal. Taste T.']);
    }
  };
  var TAUCH = [[6, 6], [8, 7], [18, 5], [21, 7], [7, 12], [9, 13], [19, 11], [21, 13]];
  KG.Tauch = {
    spot: function (s) { return TAUCH[(s.day * 5) % TAUCH.length]; },
    done: function (s) { return !!s.flags['tauch' + s.day]; }
  };
  KG.Handlers = KG.Handlers || {};
  KG.Handlers.tauch = function () {
    var g = G(), s = S(), n = 1 + ((s.day * 7) % 3 === 0 ? 1 : 0);
    s.flags['tauch' + s.day] = true; s.flags.tauchN = (s.flags.tauchN || 0) + 1;
    if (s.flags.tauchN % 2 === 0 && !gems().smaragd) {   // jeder zweite Fund ist der Smaragd (solange er fehlt)
      if (KG.Audio) KG.Audio.play('splash'); gems().smaragd = true; g.saveNow(); g.refresh();
      return g.schildi(['Es glitzert unter Wasser!', 'Du tauchst... ein grüner Stein!', 'Ein Smaragd! Grün wie ein Blatt.', 'Der kommt ins Museum.']);
    }
    if (KG.Audio) KG.Audio.play('splash'); g.addCoins(n, false); g.saveNow(); g.refresh();
    g.schildi(['Es glitzert unter Wasser!', 'Eine Perle! +' + n + (n === 1 ? ' Münze' : ' Münzen')]);
  };

  // Edelsteine im Sumpf: Glitzerstellen am Boden. Pfote: Leertaste = ausgraben.
  var SUMPF_GEMS = { topas: [3, 16], amethyst: [23, 15], saphir: [24, 9] };
  Object.keys(SUMPF_GEMS).forEach(function (id) {
    var o = SUMPF_GEMS[id], g = KG.GEMS.filter(function (x) { return x.id === id; })[0];
    KG.PICKUPS['gem_' + id] = {
      area: 'sumpf', tx: o[0], ty: o[1], name: g.name,
      visible: function (s) { return !(s.gems && s.gems[id]); },
      pick: ['Du gräbst im Schlamm...', 'Ein Stein! Ein ' + g.name + '!', g.desc + '.', 'Der kommt ins Museum.'],
      onPick: function () { S().gems = S().gems || {}; S().gems[id] = true; G().saveNow(); G().updateHud(); }
    };
  });

  // Die vier Fundstücke für Opa (sichtbar, sobald Opa gefragt hat)
  var OPA_SPOTS = { alge: [12, 5, 'Eine Alge! Schön grün.'], schilf: [6, 9, 'Ein Schilfrohr! Das ist für Opa.'], seerose: [15, 13, 'Eine Seerose! Wie schön.'], frosch: [13, 3, 'Ein Frosch! Quak!'] };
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
