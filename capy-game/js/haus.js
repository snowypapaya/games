/* Die kleinen Häuser der Familie (auf der Farm) und ihre Innenräume.
   Jedes neue Familienmitglied bekommt ein Haus: hier einen Eintrag in KG.HOUSES ergänzen
   (Kachel links oben tx, ty; das Haus ist 3 x 3 Kacheln groß, die Tür ist unten in der Mitte).
   Drinnen gibt es Plätze (Sockel), auf die Piet gefundene Dinge stellen kann.
   Später: ein Laden für Dekor - die Plätze und die Liste unten sind dafür schon da. */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T, UI = KG.UI, Areas = KG.Areas = KG.Areas || {};

  KG.HOUSES = {
    mama: { tx: 7, ty: 4 }, opa: { tx: 10, ty: 4 }, schwester: { tx: 13, ty: 4 }
    // später: oma, papa, bruder, onkel, tante, baby (freie Plätze links vom Stall)
  };
  // Plätze im Innenraum (Kacheln) und was man hinstellen darf (Fundstücke)
  var SLOTS = [[2, 3], [4, 3], [6, 3], [2, 5], [7, 5]];
  var DECO = { muschel: 'Muschel', pinsel: 'Pinsel', springseil: 'Springseil', frosch: 'Frosch', seerose: 'Seerose', schilf: 'Schilf', alge: 'Alge', schal: 'Schal', hut: 'Hut', brille: 'Brille', perle1: 'Perle', perle2: 'Perle', perle3: 'Perle', blumentopf: 'Blumentopf', laterne: 'Laterne', kissen: 'Kissen', vase: 'Vase', bilderrahmen: 'Bild' };
  KG.DECO = DECO;

  function G() { return KG.Game; }
  function S() { return KG.Game.state; }
  function deko(s) { if (!s.deko) s.deko = {}; return s.deko; }
  function placed(s, item) { var d = deko(s), found = false; Object.keys(d).forEach(function (h) { (d[h] || []).forEach(function (x) { if (x === item) found = true; }); }); return found; }

  function roomBase(doorX) {
    return function (x, y, W, H) {
      if (x === 0 || x === W - 1) return 'B';
      if (y === H - 1) return (x === doorX || x === doorX + 1) ? 'o' : 'B';
      if (y <= 1) return 'W';
      return 'o';
    };
  }

  Object.keys(KG.HOUSES).forEach(function (id) {
    var H = KG.HOUSES[id];
    Areas['haus_' + id] = {
      W: 10, H: 8, bg: '#1a120a', base: roomBase(4),
      entry: { x: 5 * T, y: 6 * T + 12, dir: 'up' },
      build: function (w, state) {
        var d = deko(state)[id] || [];
        w.decor.push({ kind: 'teppichLaden', x: 5 * T, y: 5 * T });
        w.add({ kind: 'deco', spr: 'fenster', x: 4 * T + 8, y: 2 * T });
        w.add({ kind: 'deco', spr: 'bett', x: 8 * T + 8, y: 4 * T }); w.block(8, 3); w.block(7, 3);
        w.add({ kind: 'deco', spr: 'pflanze', x: 1 * T + 8, y: 7 * T }); w.block(1, 6);
        SLOTS.forEach(function (sl, i) {
          w.add({ kind: 'deco', spr: 'sockel', x: sl[0] * T + 8, y: (sl[1] + 1) * T }); w.block(sl[0], sl[1]);
          if (d[i]) w.add({ kind: 'deco', spr: 'pickupDeko', item: d[i], x: sl[0] * T + 8, y: (sl[1] + 1) * T - 3 });
          w.setInter(sl[0], sl[1], { type: 'deko', house: id, slot: i });
        });
        w.addExit(4, 7, 5, 7, 'farm', (H.tx + 1) * T + 8, (H.ty + 3) * T + 8, 'down');
      }
    };
  });

  // Dein Stall von innen: Bett (hinlegen = schlafen), Fenster, Teppich. Viel Platz zum späteren Ausbauen.
  Areas.stall = {
    W: 12, H: 8, bg: '#1a120a', base: roomBase(5),
    entry: { x: 6 * T, y: 6 * T + 12, dir: 'up' },
    build: function (w, state) {
      w.decor.push({ kind: 'teppichLaden', x: 6 * T, y: 5 * T });
      w.add({ kind: 'deco', spr: 'fenster', x: 3 * T + 8, y: 2 * T });
      w.add({ kind: 'deco', spr: 'fenster', x: 8 * T + 8, y: 2 * T });
      w.add({ kind: 'deco', spr: 'bett', x: 10 * T + 8, y: 4 * T }); w.block(10, 3); w.block(9, 3);
      w.setInter(10, 3, { type: 'bett' }); w.setInter(9, 3, { type: 'bett' });
      w.add({ kind: 'deco', spr: 'pflanze', x: 1 * T + 8, y: 7 * T }); w.block(1, 6);
      w.add({ kind: 'deco', spr: 'pflanze', x: 10 * T + 8, y: 7 * T }); w.block(10, 6);
      w.addExit(5, 7, 6, 7, 'farm', 21 * T, 13 * T, 'down');
    }
  };

  // Fenster zum Hinstellen: gefundene Dinge auf einen Platz stellen oder wegnehmen
  KG.Handlers = KG.Handlers || {};
  KG.Handlers.deko = function (t) {
    var s = S(), id = t.it.house, slot = t.it.slot, sel = 0, msg = '';
    function items() { return Object.keys(DECO).filter(function (k) { return s.items[k] && !placed(s, k); }); }
    function cur() { return (deko(s)[id] || [])[slot] || null; }
    function rows() { var r = items().map(function (k) { return { put: k }; }); if (cur()) r.push({ take: cur() }); return r; }
    function act() {
      var r = rows()[sel]; if (!r) return;
      var d = deko(s); if (!d[id]) d[id] = [];
      if (KG.Audio) KG.Audio.play('pick');
      if (r.put) { d[id][slot] = r.put; msg = DECO[r.put] + ' steht jetzt hier!'; }
      else { d[id][slot] = null; msg = DECO[r.take] + ' ist wieder im Rucksack.'; }
      sel = 0; G().saveNow(); G().refresh(); UI.rerender();
    }
    UI.open({
      render: function (el) {
        el.appendChild(UI.el('h1', null, 'Was stellen wir hin?'));
        var list = UI.el('div', 'opts'), rs = rows();
        if (!rs.length) list.appendChild(UI.el('p', 'q-text', 'Du hast noch nichts zum Hinstellen. Sammle Schätze im Dorf und im Sumpf!'));
        rs.forEach(function (r, i) {
          var k = r.put || r.take, b = UI.el('button', 'opt gemrow' + (i === sel ? ' sel' : '')); b.type = 'button';
          b.appendChild(UI.img(KG.spr.pickup[k].c.toDataURL(), 'gem-img'));
          b.appendChild(UI.el('span', 'gem-name', (r.put ? 'Hinstellen: ' : 'Wegnehmen: ') + DECO[k]));
          b.addEventListener('pointerdown', function (e) { e.preventDefault(); sel = i; act(); });
          list.appendChild(b);
        });
        el.appendChild(list);
        el.appendChild(UI.el('p', 'q-fb', msg));
        el.appendChild(UI.button('Fertig', 'zu', UI.close));
      },
      onNav: function (dx, dy) { var n = rows().length; if (n) { sel = (sel + ((dx + dy) > 0 ? 1 : -1) + n) % n; UI.rerender(); } },
      onAction: function () { if (rows().length) act(); else UI.close(); },
      onBack: function () { UI.close(); }
    });
  };

  // ================================================================== Besuchs-Rätsel (Tür zum Haus)
  // Wer ins Haus will, muss ein Rätsel lösen. Neue Mitglieder: hier eine Aufgabe in TASKS ergänzen.
  var LETTERS = ['A', 'B', 'C'];

  // Fragenrunde: alle Fragen müssen stimmen (falsch = nochmal versuchen)
  function runQuiz(title, list, onWin) {
    var i = 0, sel = 0, msg = '', ok = false;
    function pick(k) {
      var q = list[i];
      if (k === q.right) { ok = true; msg = 'Richtig!'; if (KG.Audio) KG.Audio.play('right'); } else { msg = 'Nicht ganz. Versuch es noch mal!' + (q.hint ? ' Tipp: ' + q.hint : ''); if (KG.Audio) KG.Audio.play('wrong'); }
      UI.rerender();
    }
    function next() { ok = false; msg = ''; sel = 0; if (i + 1 < list.length) { i++; UI.rerender(); } else { UI.close(); onWin(); } }
    UI.open({
      render: function (el) {
        var q = list[i];
        el.appendChild(UI.el('h1', null, title + '  ' + (i + 1) + ' von ' + list.length));
        if (q.clock) el.appendChild(UI.img(KG.Gfx3.clock(q.clock.h, q.clock.m), 'clock-img'));
        if (q.pic) el.appendChild(UI.img(q.pic, 'q-pic'));
        el.appendChild(UI.el('p', 'q-text', q.q));
        var box = UI.el('div', 'opts');
        q.opts.forEach(function (o, k) { box.appendChild(UI.button(LETTERS[k] + ':  ' + o, 'opt' + (!ok && k === sel ? ' sel' : '') + (ok && k === q.right ? ' gut' : ''), function () { if (!ok) { sel = k; pick(k); } })); });
        el.appendChild(box);
        if (msg) el.appendChild(UI.el('p', 'q-fb', msg));
        if (ok) el.appendChild(UI.button(i + 1 < list.length ? 'Weiter' : 'Fertig', 'sel zu', next));
      },
      onNav: function (dx, dy) { if (ok) return; var n = list[i].opts.length; sel = (sel + ((dx + dy) > 0 ? 1 : -1) + n) % n; UI.rerender(); },
      onAction: function () { if (ok) next(); else pick(sel); },
      onBack: function () { UI.close(); }
    });
  }
  // Reihenfolge-Rätsel: die Schritte in die richtige Reihenfolge bringen
  function runOrder(title, steps, onWin) {
    var picked = [], sel = 0, msg = '', order = steps.map(function (t, i) { return i; });
    order.sort(function (a, b) { return ((a * 7 + 3) % 5) - ((b * 7 + 3) % 5); });   // feste, gemischte Anzeige
    function left() { return order.filter(function (k) { return picked.indexOf(k) < 0; }); }
    function pick(k) {
      if (k === picked.length) {
        picked.push(k); msg = 'Richtig!'; sel = 0; if (KG.Audio) KG.Audio.play('right');
        if (picked.length === steps.length) { UI.close(); onWin(); return; }
      } else { msg = 'Das kommt noch nicht dran. Was kommt zuerst?'; if (KG.Audio) KG.Audio.play('wrong'); }
      UI.rerender();
    }
    UI.open({
      render: function (el) {
        el.appendChild(UI.el('h1', null, title));
        el.appendChild(UI.el('p', 'q-text', picked.length ? picked.map(function (k, n) { return (n + 1) + '. ' + steps[k]; }).join('   ') : 'Was kommt als Erstes?'));
        var box = UI.el('div', 'opts');
        left().forEach(function (k, n) { box.appendChild(UI.button(steps[k], 'opt' + (n === sel ? ' sel' : ''), function () { pick(k); })); });
        el.appendChild(box);
        if (msg) el.appendChild(UI.el('p', 'q-fb', msg));
      },
      onNav: function (dx, dy) { var n = left().length; sel = (sel + ((dx + dy) > 0 ? 1 : -1) + n) % n; UI.rerender(); },
      onAction: function () { pick(left()[sel]); },
      onBack: function () { UI.close(); }
    });
  }

  var TASKS = {
    mama: { intro: ['Dann hilf mir beim Kochen!', 'Jedes Rezept hat eine Reihenfolge.'], run: function (win) {
      var R = [['Mamas Suppe', ['Wasser in den Topf', 'Möhren schneiden', 'Alles kochen', 'Suppe essen']],
        ['Mamas Brot', ['Mehl und Wasser mischen', 'Den Teig kneten', 'Den Teig backen', 'Das Brot essen']],
        ['Mamas Beet', ['Ein Loch graben', 'Den Samen hineinlegen', 'Mit Erde zudecken', 'Gießen', 'Die Pflanze wächst']],
        ['Mamas Kuchen', ['Äpfel waschen', 'Äpfel schneiden', 'Teig in die Form', 'Backen', 'Kuchen essen']]];
      var x = R[Math.floor(Math.random() * R.length)]; runOrder(x[0], x[1], win); } },
    opa: { intro: ['Dann rechne mit mir!', 'Ich zähle meine Seerosen und teile sie.'], run: function (win) {
      var F = KG.Fragen, st = F.stufe(S()); runQuiz('Opas Rätsel', F.make('bruch', st, 2).concat(F.make('sachaufgaben', st, 1)), win); } },
    schwester: { intro: ['Dann lies meine Uhren!', 'Ich sammle Uhren, weißt du?'], run: function (win) {
      var F = KG.Fragen, st = F.stufe(S()); runQuiz('Sinas Uhren', F.make('uhr', st, 2).concat(F.make('sachaufgaben', st, 1)), win); } }
  };

  KG.Haus = {
    isOpen: function (s, id) { return !!s.flags['haus_' + id]; },
    anyOpen: function (s) { return Object.keys(KG.HOUSES).some(function (id) { return s.flags['haus_' + id]; }); },
    // Mitglied angesprochen, Haus noch zu: Einladung mit Rätsel
    invite: function (id) {
      var s = S(), t = TASKS[id], nm = KG.FAMILY[id].name;
      function say(lines, done) { G().say(lines.map(function (x) { return [id, x]; }), done); }
      KG.Text.ask(id, 'Möchtest du mein Haus sehen?', ['Ja, gern', 'Später'], function (k) {
        if (k !== 0) return say(['Dann komm später vorbei!']);
        say(t.intro, function () {
          t.run(function () {
            s.flags['haus_' + id] = true; G().saveNow(); G().refresh();
            say(['Super gemacht!', 'Die Tür ist jetzt offen.', 'Komm herein!']);
          });
        });
      });
    },

    // Dorf: Dekorstand mit Bruno Biber. Er kommt, wenn jemand ein Haus geöffnet hat.
    addObjects: function (w, area, state) {
      if (area !== 'dorf') return;
      var open = KG.Haus.anyOpen(state), x;
      w.add({ kind: 'deco', spr: 'dekorstand', x: 32 * T, y: 23 * T });
      for (x = 30; x <= 33; x++) { w.block(x, 21); w.block(x, 22); w.setInter(x, 22, open ? { type: 'npc', id: 'biber' } : { type: 'text', lines: ['Der Dekorstand ist noch zu.', 'Vielleicht kommt bald jemand.'] }); }
      if (open) { w.add({ kind: 'npc', npc: 'biber', x: 35 * T + 8, y: 23 * T, phase: 3 }); w.block(35, 22); w.setInter(35, 22, { type: 'npc', id: 'biber' }); }
    }
  };

  // ================================================================== Bruno Biber und der Dekorladen
  var SHOP = [['blumentopf', 2], ['laterne', 3], ['kissen', 2], ['vase', 3], ['bilderrahmen', 4]];
  KG.PICKUPS.kiste = { area: 'farm', tx: 6, ty: 18, name: 'Kiste', visible: function (s) { return s.quests.bruno === 'kiste' && !s.items.kiste; }, pick: ['Eine Werkzeugkiste!', 'Die gehört Bruno.'] };

  function decorShop() {
    var sel = 0, msg = '';
    function buy() {
      var r = SHOP[sel], s = S();
      if (s.items[r[0]]) { msg = 'Das hast du schon!'; return; }
      if (s.coins < r[1]) { msg = 'Dafür fehlen dir noch Münzen.'; return; }
      if (KG.Audio) KG.Audio.play('coin'); s.coins -= r[1]; s.items[r[0]] = true; G().updateHud(); G().saveNow(); msg = DECO[r[0]] + ' gehört dir. Stell es in ein Haus!';
    }
    UI.open({
      render: function (el) {
        var s = S();
        el.appendChild(UI.el('h1', null, 'Bruno\'s Dekorstand'));
        el.appendChild(UI.el('p', 'buch-sub', 'Münzen: ' + s.coins));
        var list = UI.el('div', 'opts');
        SHOP.forEach(function (r, i) {
          var b = UI.el('button', 'opt gemrow' + (i === sel ? ' sel' : '')); b.type = 'button';
          b.appendChild(UI.img(KG.spr.pickup[r[0]].c.toDataURL(), 'gem-img'));
          b.appendChild(UI.el('span', 'gem-name', DECO[r[0]]));
          b.appendChild(UI.el('span', 'gem-price', s.items[r[0]] ? 'gekauft' : r[1] + ' Münzen'));
          b.addEventListener('pointerdown', function (e) { e.preventDefault(); sel = i; buy(); UI.rerender(); });
          list.appendChild(b);
        });
        el.appendChild(list);
        el.appendChild(UI.el('p', 'q-fb', msg || 'Münzen verdienst du in der Schule.'));
        el.appendChild(UI.button('Fertig', 'zu', UI.close));
      },
      onNav: function (dx, dy) { sel = (sel + ((dx + dy) > 0 ? 1 : -1) + SHOP.length) % SHOP.length; msg = ''; UI.rerender(); },
      onAction: function () { buy(); UI.rerender(); },
      onBack: function () { UI.close(); }
    });
  }

  KG.Npc = KG.Npc || {};
  KG.Npc.biber = function () {
    var s = S(), q = s.quests;
    function say(lines, done) { G().say(lines.map(function (x) { return ['biber', x]; }), done); }
    if (!q.bruno) {
      q.bruno = 'kiste'; G().saveNow(); G().refresh();
      return say(['Hallo! Ich bin Bruno Biber.', 'Ich verkaufe Dekor fürs Zuhause.', 'Aber meine Werkzeugkiste ist weg!', 'Ohne sie baue ich nichts auf.', 'Sie liegt am Wasser, südlich', 'vom Steg, bei der Farm.']);
    }
    if (q.bruno === 'kiste') {
      if (!s.items.kiste) return say(['Meine Kiste liegt am Wasser.', 'Südlich vom Steg, bei der Farm.']);
      return say(['Meine Kiste! Danke!', 'Noch etwas: Ich brauche Preisschilder.', 'Hilfst du mir rechnen?'], function () {
        runQuiz('Preisschilder', KG.Fragen.make('muenzen', KG.Fragen.stufe(S()), 3), function () {
          q.bruno = 'offen'; s.flags.dekorOpen = true; G().saveNow();
          say(['Alles stimmt! Du bist klasse.', 'Der Dekorstand ist offen!', 'Kauf etwas für die Häuser.']);
        });
      });
    }
    decorShop();
  };
})();
