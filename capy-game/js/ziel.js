/* "Nächstes Ziel": sagt immer in einem kurzen Satz, was als Nächstes dran ist.
   Die Regeln stehen der Reihe nach unten: die erste, die zutrifft, gewinnt.
   Freie Erkundung bleibt möglich - das Ziel ist nur ein Hinweis (oben links, antippbar). */
(function () {
  'use strict';
  var KG = window.KG;
  var TREE_FOOD = { apfel: 1, birne: 1, orange: 1 };

  function food(item, n) { return KG.FOOD[item][n === 1 ? 0 : 1]; }
  function cnt(s, item) { return (s.fruitTypes && s.fruitTypes[item]) || 0; }
  function g(id, text, wo, say, tired) { return { id: id, text: text, wo: wo || '', say: say !== false, tired: tired || '' }; }

  // Das Ziel für den Gefallen eines Freundes (bevorzugt einer, den man schon erfüllen kann)
  function friendGoal(s, ready) {
    var best = null;
    KG.FRIEND_ORDER.forEach(function (id) {
      var F = KG.FRIENDS[id], st = s.friends[id], first = F.name.split(' ')[0];
      if (st.h >= 3) return;
      var fv = F.favors[st.h], r, o, base = 'f:' + id + ':' + st.h + ':';
      if (!st.asked && st.h > 0 && st.day === s.day) { o = g('f:wait:' + s.day, 'Geh schlafen. Morgen hat ' + first + ' etwas Neues.', 'Das Bett steht im Stall.', true, 'Ich werde müde.'); r = false; o.wait = true; }
      else if (!st.asked) { o = g(base + 'talk', 'Sprich mit ' + first + ' im Dorf.', 'Die Kinder stehen auf dem Dorfplatz.'); r = true; }
      else if (fv.type === 'bring') {
        var c = cnt(s, fv.item);
        if (c >= fv.n) { o = g(base + 'bring', 'Bring ' + fv.n + ' ' + food(fv.item, fv.n) + ' zu ' + first + '.', first + ' wartet im Dorf.'); r = true; }
        else if (TREE_FOOD[fv.item]) { o = g(base + 'gather', 'Pflück ' + food(fv.item, 2) + ' von den Bäumen: ' + c + ' von ' + fv.n + '.', 'Die Obstbäume stehen auf der Farm.'); r = false; }
        else { o = g(base + 'gather', 'Ernte ' + food(fv.item, 2) + ': ' + c + ' von ' + fv.n + '.', 'Säen, gießen, schlafen. Dann wächst es.'); r = false; }
      } else if (fv.type === 'find') {
        var pn = KG.PICKUPS[fv.item].name;
        if (s.items[fv.item]) { o = g(base + 'bring', 'Bring ' + pn + ' zu ' + first + '.', first + ' wartet im Dorf.'); r = true; }
        else { o = g(base + 'find', 'Finde ' + pn + ' für ' + first + '.', fv.item === 'muschel' ? 'Sie liegt am Fluss bei der Farm.' : 'Such im Dorf, es glitzert.'); r = false; }
      } else { o = g(base + 'riddle', 'Löse das Rätsel von ' + first + '.', 'Sprich mit ' + first + ' im Dorf.'); r = true; }
      var score = o.wait ? 0 : r ? 3 : (/:gather$/.test(o.id) && /Pflück/.test(o.text) ? 2 : 1);
      if (!best || score > best.score) best = { o: o, score: score };
    });
    return best ? best.o : null;
  }

  KG.Ziel = {
    current: function (s) {
      var f = s.familyFound, q = s.quests, fl = s.flags, hearts = KG.Social.totalHearts(s), e = KG.Family.exhibits(s), st = KG.Family.stage(s), n, c;
      // 1. Garten
      if (!fl.dig) return g('dig', 'Grab ein Beet im Futtergarten um.', 'Der Garten ist rechts vom Stall.', false);
      if (!fl.sow) return g('sow', 'Säe etwas in das Beet.', 'Stell dich davor, drück die Leertaste.', false);
      if (!fl.getwater) return g('getwater', 'Hol Wasser am Fluss.', 'Der Fluss ist links. Geh auf den Steg.', false);
      if (!fl.water) return g('water', 'Gieß das Beet.', 'Stell dich vor das Beet.', false);
      // 2. Dorf, Freunde
      if (!s.visited.dorf) return g('dorf', 'Geh ins Dorf. Dort wohnen Freunde.', 'Der Weg führt vom Stall nach unten.');
      var anyAsked = KG.FRIEND_ORDER.some(function (id) { return s.friends[id].asked || s.friends[id].h > 0; });
      if (!fl.schoolMet && !anyAsked) return g('schule0', 'Besuche die Schule. Wer gut lernt, verdient Münzen!', 'Das Haus oben links im Dorf.');
      if (!anyAsked) return g('meet', 'Sprich mit Fina, Hanni oder Otto.', 'Die Kinder stehen auf dem Dorfplatz.');
      var famBusy = (function () { var x = KG.Family.steps(s); return ['mama', 'opa', 'schwester'].some(function (id) { return x[id] && (x[id].status === 'todo' || x[id].status === 'sleep'); }); })();
      if (KG.Family.museumOpen(s) && !fl.igelMet && !famBusy) return g('museum0', 'Besuch das Museum. Herr Igel hat dich eingeladen.', 'Das Haus rechts oben im Dorf.');
      // 3. Familie: der erste Schritt, der noch nicht fertig ist (auch "Geh schlafen")
      var steps = KG.Family.steps(s), fam = null;
      ['mama', 'opa', 'schwester'].forEach(function (id) {
        var x = steps[id];
        if (!fam && (x.status === 'todo' || x.status === 'sleep')) fam = { id: id, x: x };
      });
      if (fam) {
        var key = ['fam', fam.id, fam.x.status, q[fam.id], fl.mamaHere, fl.sumpfOpen, fl.sinaHere, st, fam.x.status === 'sleep' ? 'z' : ''].join(':');
        return g(key, fam.x.text, fam.x.wo, true, fam.x.status === 'sleep' ? fam.x.tired : '');
      }
      // 3b. Häuser besuchen (Rätsel an der Tür) und der Dekorstand
      var hz = null;
      KG.FAMILY_ORDER.forEach(function (id) {
        if (!hz && KG.HOUSES[id] && f.indexOf(id) >= 0 && !fl['haus_' + id]) hz = id;
      });
      if (hz) return g('haus:' + hz, 'Sprich mit ' + KG.FAMILY[hz].name.split(' ')[0] + '. Löse das Rätsel an der Tür.', 'Das Häuschen steht links vom Stall.');
      if (KG.Haus.anyOpen(s) && !fl.dekorOpen) {
        if (!q.bruno) return g('bruno1', 'Im Dorf ist ein neuer Stand. Sprich mit Bruno.', 'Der Dekorstand ist unten rechts im Dorf.');
        if (!s.items.kiste) return g('bruno2', 'Finde Brunos Werkzeugkiste.', 'Am Wasser, südlich vom Steg, bei der Farm.');
        return g('bruno3', 'Bring Bruno seine Kiste.', 'Er steht am Dekorstand im Dorf.');
      }
      // 4. Freunde (wenn alle auf morgen warten: schlafen)
      var fg = friendGoal(s, true);
      if (fg) {
        if (!KG.Family.has('mama', s) && hearts < 2) fg.wo = (fg.wo ? fg.wo + ' ' : '') + 'Mit 2 Herzen gibt es eine Überraschung. Jetzt: ' + hearts + '.';
        return fg;
      }
      // 5. Schule, Karten, sonst frei
      if (!fl.schoolMet) return g('schule', 'Besuche die Schule. Gute Arbeit gibt Münzen!', 'Das Haus oben links im Dorf.');
      if (fl.ladenOpen && s.coins >= KG.PACK_PRICE && !fl.ladenMet) return g('laden', 'Schau in den neuen Kartenladen. Das hat einen Stern: ★.', 'Das Haus unten links im Dorf.');
      return g('frei', 'Mach eine Arbeit in der Schule und verdiene Münzen.', 'Oder pflanze, verkaufe auf dem Markt und besuche deine Freunde.', false);
    },

    // Alle offenen Aufgaben: die wichtigste zuerst, dann die anderen (aus denselben Daten wie das Capy-Buch)
    list: function (s) {
      var main = KG.Ziel.current(s), out = [{ text: main.text, wo: main.wo, main: true }], low = main.text.toLowerCase();
      function add(t, wo) { if (t && !out.some(function (o) { return o.text === t; })) out.push({ text: t, wo: wo || '' }); }
      KG.Wishes(s).forEach(function (w) {
        if (!w.open) return;
        var first = w.name.split(' ')[0];
        if (low.indexOf(first.toLowerCase()) >= 0 && main.id.indexOf('fam') !== 0) return;   // gehört schon zur wichtigsten Aufgabe
        add(first + ': ' + w.text);
      });
      var fl = s.flags;
      if (s.visited.dorf && KG.Family.museumOpen(s) && !fl.igelMet) add('Besuch das Museum. Herr Igel hat dich eingeladen.', 'Das Haus rechts oben im Dorf.');
      if (s.visited.dorf && !fl.schoolMet) add('Besuche die Schule. Gute Arbeit gibt Münzen!', 'Das Haus oben links im Dorf.');
      // Was sonst noch geht (gleichzeitig)
      if (fl.muenzenErklaert && !fl.ladenOpen) add('Geh schlafen. Morgen gibt es im Dorf etwas Neues.', 'Das Bett steht im Stall.');
      if (s.quests.schwester === 'kuerbis' || s.quests.schwester === 'asked' || s.quests.schwester === 'raetsel') {
        var gn = 0; KG.SINA_GEMS.forEach(function (x) { if (s.gems && s.gems[x])  gn++; });
        if (gn < 4) add('Finde Edelsteine für Sina: ' + gn + ' von 4.', 'Im Sumpf glitzert es am Boden. Der Smaragd liegt unter Wasser.');
      }
      if (s.visited.sumpf && !s.quests.schwester && KG.Family.museumOpen(s)) add('Im Sumpf glitzern Edelsteine. Sie kommen ins Museum.', 'Der Sumpf ist auf der Farm unten links.');
      if (fl.steinbruchOpen && !(s.gems && s.gems.rubin)) add('★ Besuche den Steinbruch. Dort brechen Felsen beim Rechnen.', 'Im Dorf rechts am Waldrand. Dort wartet Herr Murmel.');
      else if (fl.hoehleOpen && !(s.gems && s.gems.diamant)) add('★ Die Kristallhöhle im Steinbruch hat noch einen Stein.', 'Der Eingang ist oben im Steinbruch. Lies die Tafel.');
      else if (fl.steinbruchOpen && !fl.hoehleOpen && !(s.gems && s.gems.diamant)) add('★ Sprich noch einmal mit Herrn Murmel.', 'Im Steinbruch.');
      if (KG.Markt && KG.Markt.isDay(s) && s.fruits > 0) add('Heute ist Markttag! Verkaufe Gemüse bei Frau Maus.', 'Der Marktstand steht auf dem Dorfplatz. Behalte, was Freunde brauchen.');
      else if (KG.Markt && s.flags.marktMet && s.visited.dorf) add('Nächster Markttag: Tag ' + KG.Markt.nextDay(s) + '.', '');
      return out;
    },
    el: null,
    refresh: function (s) {
      if (!KG.Ziel.el) KG.Ziel.el = document.getElementById('goal-text');
      if (!KG.Ziel.el) return;
      var n = KG.Ziel.list(s).length - 1;
      KG.Ziel.el.textContent = 'Ziel: ' + KG.Ziel.current(s).text + (n > 0 ? '  (+' + n + ' weitere)' : '');
    },
    // Wird im ruhigen Moment aufgerufen (kein Text, kein Fenster): meldet ein neues Ziel einmal pro Schritt
    idle: function (s, say) {
      if (s.flags.coinsSeen && !s.flags.muenzenErklaert) {   // die ersten Münzen: Schildi erklärt, was man damit macht
        s.flags.muenzenErklaert = true;
        say([['schildi', 'Münzen! Die hast du verdient.'], ['schildi', 'Man kann sie ausgeben.'], ['schildi', 'Zum Beispiel für Edelsteine oder Karten.'], ['schildi', 'Geh heute schlafen.'], ['schildi', 'Morgen gibt es im Dorf etwas Neues.']]);
        return;
      }
      var z = KG.Ziel.current(s);
      if (s.flags.goalSeen === z.id) return;
      s.flags.goalSeen = z.id;
      if (!s.flags.goalSaid) s.flags.goalSaid = {};
      if (z.say && !s.flags.goalSaid[z.id]) {
        s.flags.goalSaid[z.id] = true;
        if (z.tired) say([['schildi', z.tired], ['schildi', 'Geh in den Stall. Leg dich ins Bett.'], ['schildi', 'Dann kommt ein neuer Tag.']]);
        else say([['schildi', 'Neues Ziel:'], ['schildi', z.text]].concat(z.wo ? [['schildi', z.wo]] : []));
      }
    },
    // Antippen: Schildi wiederholt das Ziel
    tell: function (s, say) {
      var z = KG.Ziel.current(s);
      say([['schildi', 'Dein Ziel:'], ['schildi', z.text]].concat(z.wo ? [['schildi', z.wo]] : []));
    }
  };

  // Fenster "Aufgaben": alle offenen To-Dos (Taste T, Antippen oben links, Capy-Buch)
  KG.Aufgaben = {
    fill: function (el, s) {
      var items = KG.Ziel.list(s), box = KG.UI.el('div', 'todo-list');
      items.forEach(function (it, i) {
        var row = KG.UI.el('div', 'todo' + (it.main ? ' main' : ''));
        row.appendChild(KG.UI.el('div', 'todo-text', (it.main ? '★ ' : '') + it.text));
        if (it.wo) row.appendChild(KG.UI.el('div', 'todo-wo', it.wo));
        if (it.main) row.appendChild(KG.UI.el('div', 'todo-tag', 'Das ist am wichtigsten.'));
        box.appendChild(row);
      });
      el.appendChild(box);
    },
    open: function () {
      var UI = KG.UI, s = KG.Game.state;
      UI.open({
        render: function (el) {
          el.appendChild(UI.el('h1', null, 'Aufgaben'));
          KG.Aufgaben.fill(el, s);
          el.appendChild(UI.button('Fertig', 'sel zu', function () { UI.close(); }));
        },
        onNav: function () {}, onAction: function () { UI.close(); }, onBack: function () { UI.close(); }
      });
    }
  };
})();
