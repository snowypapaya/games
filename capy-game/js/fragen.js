/* Fragen für die Schule - alles als Daten, damit es leicht zu erweitern ist.
   Neue Frage = eine Zeile in einer der Listen unten: { q: 'Frage', opts: ['richtig', 'falsch', 'falsch'] }
   (die erste Antwort ist immer die richtige, das Spiel mischt die Antworten selbst).
   Rechnen, Sachaufgaben und Uhrzeit werden aus Vorlagen erzeugt (Zahlen bis 20, später bis 50). */
(function () {
  'use strict';
  var KG = window.KG;

  var LESEN = [
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Kapibara', 'Kapiebara', 'Kappibara'] },
    { q: 'Was frisst Piet am liebsten?', opts: ['Gras', 'Steine', 'Sand'] },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Schildkröte', 'Schiltkröte', 'Schildkrote'] },
    { q: 'Welches Wort reimt sich auf Haus?', opts: ['Maus', 'Hund', 'Baum'] },
    { q: 'Wie viele Silben hat Ka-pi-ba-ra?', opts: ['4', '3', '5'] },
    { q: 'Welches Wort ist ein Nomen?', opts: ['Fluss', 'laufen', 'schön'] },
    { q: 'Welches Wort sagt, was man tut?', opts: ['schwimmen', 'Wasser', 'nass'] },
    { q: 'Welches Wort beschreibt etwas?', opts: ['groß', 'Gras', 'fressen'] },
    { q: 'Das Gegenteil von nass ist ...', opts: ['trocken', 'kalt', 'Wasser'] },
    { q: 'Welcher Buchstabe fehlt? Kapi_ara', opts: ['b', 'd', 'p'] },
    { q: 'Was ist die Mehrzahl von Apfel?', opts: ['Äpfel', 'Apfels', 'Apfeln'] },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Erdbeere', 'Erdbehre', 'Ärdbeere'] },
    { q: 'Welcher Satz passt? Piet ___ im Fluss.', opts: ['schwimmt', 'schwimmen', 'schwimmst'] },
    { q: 'Welcher Satz passt? Fina ___ ein Bild.', opts: ['malt', 'malen', 'gemalt'] },
    { q: 'Das Gegenteil von groß ist ...', opts: ['klein', 'dick', 'lang'] },
    { q: 'Welches Wort fängt mit K an?', opts: ['Kürbis', 'Möhre', 'Apfel'] }
  ];

  var SACH = [
    { q: 'Wo leben Kapibaras gern?', opts: ['Am Wasser', 'In der Wüste', 'Im Eis'] },
    { q: 'Was ist ein Kapibara?', opts: ['Das größte Nagetier', 'Eine kleine Maus', 'Ein Vogel'] },
    { q: 'Können Kapibaras schwimmen?', opts: ['Ja, sehr gut', 'Nein', 'Nur im Winter'] },
    { q: 'Was fressen Kapibaras?', opts: ['Gras und Pflanzen', 'Fleisch', 'Steine'] },
    { q: 'Wie leben Kapibaras gern?', opts: ['In einer Gruppe', 'Immer allein', 'Auf Bäumen'] },
    { q: 'Woher kommen Kapibaras?', opts: ['Aus Südamerika', 'Aus Australien', 'Vom Nordpol'] },
    { q: 'Was frisst ein Fuchs gern?', opts: ['Mäuse', 'Gras', 'Steine'] },
    { q: 'Wo wohnt ein Otter gern?', opts: ['Am Wasser', 'In der Wüste', 'Auf dem Berg'] },
    { q: 'Wie viele Beine hat ein Hase?', opts: ['4', '2', '6'] },
    { q: 'Welches Tier legt Eier?', opts: ['Ein Papagei', 'Ein Hase', 'Ein Otter'] },
    { q: 'Was braucht eine Pflanze zum Wachsen?', opts: ['Wasser und Licht', 'Nur Steine', 'Nur Schnee'] },
    { q: 'Wann liegt Schnee?', opts: ['Im Winter', 'Im Sommer', 'Im Frühling'] },
    { q: 'Was ist ein Kürbis?', opts: ['Ein Gemüse', 'Ein Tier', 'Ein Stein'] },
    { q: 'Welches Tier hat einen Panzer?', opts: ['Die Schildkröte', 'Der Hase', 'Der Fuchs'] },
    { q: 'Kapibaras sind ...', opts: ['Pflanzenfresser', 'Fleischfresser', 'Fischfresser'] },
    { q: 'Wozu braucht der Hase lange Ohren?', opts: ['Zum Hören', 'Zum Fliegen', 'Zum Schwimmen'] }
  ];

  var ITEMS = ['Möhren', 'Äpfel', 'Beeren', 'Kürbisse', 'Gräser', 'Steine', 'Blumen', 'Muscheln'];
  var NAMES = ['Piet', 'Fina', 'Hanni', 'Otto', 'Schildi'];

  function r(n) { return Math.floor(Math.random() * n); }
  function between(a, b) { return a + r(b - a + 1); }
  function pick(arr) { return arr[r(arr.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = r(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // Zahlen-Antworten: die richtige plus zwei ähnliche falsche
  function numOpts(right, max) {
    var set = [right], tries = 0, steps = max > 20 ? [1, 2, 10, 3, 5] : [1, 2, 3];
    while (set.length < 3 && tries++ < 50) {
      var v = right + pick(steps) * (r(2) ? 1 : -1);
      if (v >= 0 && set.indexOf(v) < 0) set.push(v);
    }
    while (set.length < 3) set.push(right + set.length + 1);
    return set.map(String);
  }

  function rechnen(stufe) {
    var max = stufe >= 2 ? 50 : 20, plus = r(2) === 0, story = r(2) === 0, a, b, res, q, it = pick(ITEMS), nm = pick(NAMES);
    if (plus) { a = between(2, max - 2); b = between(1, max - a); res = a + b; }
    else { a = between(3, max); b = between(1, a); res = a - b; }
    if (story) q = plus ? nm + ' hat ' + a + ' ' + it + '. Dazu kommen ' + b + '. Wie viele sind es?' : nm + ' hat ' + a + ' ' + it + '. ' + b + ' werden gegessen. Wie viele bleiben?';
    else q = a + (plus ? ' + ' : ' − ') + b + ' = ?';
    return { q: q, opts: numOpts(res, max) };
  }
  function sachaufgabe(stufe) {
    var max = stufe >= 2 ? 50 : 20, kind = r(3), a, b, c, res, q, nm = pick(NAMES), it = pick(ITEMS);
    if (kind === 0) {          // doppelt so viele
      a = between(2, stufe >= 2 ? 25 : 10); res = a * 2;
      q = nm + ' hat ' + a + ' ' + it + '. Mama hat doppelt so viele. Wie viele hat Mama?';
    } else if (kind === 1) {   // dazu und weg
      a = between(5, max - 5); b = between(1, max - a); c = between(1, a + b - 1); res = a + b - c;
      q = nm + ' hat ' + a + ' ' + it + ', dann kommen ' + b + ' dazu. ' + c + ' werden gegessen. Wie viele bleiben?';
    } else {                   // Gruppen
      var n = between(2, stufe >= 2 ? 10 : 5), per = 2; res = n * per;
      q = n + ' Kapibaras fressen je ' + per + ' Möhren. Wie viele Möhren sind das?';
    }
    return { q: q, opts: numOpts(res, max) };
  }

  function uhrLabel(h, m) {
    var h12 = h % 12 === 0 ? 12 : h % 12, next = (h + 1) % 12 === 0 ? 12 : (h + 1) % 12;
    if (m === 0) return h12 + ' Uhr';
    if (m === 30) return 'halb ' + next;
    if (m === 15) return 'Viertel nach ' + h12;
    return 'Viertel vor ' + next;
  }
  function uhr(stufe) {
    var mins = stufe >= 2 ? [0, 30, 15, 45] : [0, 30], h = between(1, 12), m = pick(mins);
    var right = uhrLabel(h, m), opts = [right], tries = 0;
    while (opts.length < 3 && tries++ < 60) {
      var l = uhrLabel(r(2) ? h : between(1, 12), r(3) ? pick(mins) : m);
      if (opts.indexOf(l) < 0) opts.push(l);
    }
    return { q: 'Wie spät ist es?', opts: opts, clock: { h: h, m: m } };
  }

  KG.Fragen = {
    ANZAHL: 6,
    FAECHER: {
      rechnen: { name: 'Rechnen', gen: rechnen },
      lesen: { name: 'Lesen', pool: LESEN },
      sachkunde: { name: 'Tierkunde', pool: SACH },
      uhr: { name: 'Uhrzeit', gen: uhr },
      sachaufgaben: { name: 'Sachaufgaben', gen: sachaufgabe }
    },
    FACH_ORDER: ['rechnen', 'lesen', 'sachkunde', 'uhr', 'sachaufgaben'],

    // Stufe 1 = Zahlen bis 20, Stufe 2 = bis 50 (nach 3 guten Rechen-Arbeiten)
    stufe: function (state) {
      var g = (state.school && state.school.good) || {};
      return ((g.rechnen || 0) + (g.sachaufgaben || 0)) >= 3 ? 2 : 1;
    },

    // n Fragen für ein Fach; Antworten gemischt: { q, opts, right (Nummer), clock? }
    make: function (fach, stufe, n) {
      var F = KG.Fragen.FAECHER[fach], list = [], i, q, seen = {};
      if (F.pool) list = shuffle(F.pool.slice()).slice(0, n).map(function (x) { return { q: x.q, opts: x.opts.slice() }; });
      else for (i = 0; i < n * 3 && list.length < n; i++) { q = F.gen(stufe); var key = q.q + (q.clock ? q.clock.h + ':' + q.clock.m : ''); if (!seen[key]) { seen[key] = 1; list.push(q); } }
      return list.map(function (x) {
        var right = x.opts[0], opts = shuffle(x.opts.slice());
        return { q: KG.pn(x.q), opts: opts.map(KG.pn), right: opts.indexOf(right), clock: x.clock };
      });
    },
    pickTwo: function () { return shuffle(KG.Fragen.FACH_ORDER.slice()).slice(0, 2); },

    // Note aus der Zahl der falschen Antworten, und Münzen dazu (Note 1 = 5 Münzen, Note 4 = 1 Münze)
    NOTEN: [
      { wrong: 0, note: 1, coins: 5, text: 'Sehr gut!' },
      { wrong: 1, note: 2, coins: 4, text: 'Gut gemacht!' },
      { wrong: 2, note: 3, coins: 2, text: 'Ganz ordentlich!' },
      { wrong: 3, note: 4, coins: 1, text: 'Geht so. Üb noch mal!' },
      { wrong: 99, note: 5, coins: 0, text: 'Das war schwer. Versuch es noch mal!' }
    ],
    noteFor: function (wrong) {
      var N = KG.Fragen.NOTEN; for (var i = 0; i < N.length; i++) if (wrong <= N[i].wrong) return N[i];
      return N[N.length - 1];
    }
  };
})();
