/* Schule: Frau Eule gibt Arbeiten. Pro Besuch zwei Fächer zur Auswahl, 6 Aufgaben, Note, Münzen.
   Die Fragen selbst stehen in fragen.js. Auswahl mit Pfeiltasten + Leertaste oder Antippen. */
(function () {
  'use strict';
  var KG = window.KG, UI = KG.UI;
  KG.Npc = KG.Npc || {};

  var LETTERS = ['A', 'B', 'C'];

  function G() { return KG.Game; }
  function stats() {
    var st = G().state; if (!st.school) st.school = { good: {}, done: 0 };
    if (!st.school.good) st.school.good = {};
    return st.school;
  }

  function offer() {
    var F = KG.Fragen, two = F.pickTwo(), names = two.map(function (f) { return F.FAECHER[f].name; });
    KG.Text.ask('eule', 'Was möchtest du üben?', names.concat(['Später']), function (i) {
      if (i < 2) startWork(two[i]);
      else KG.Text.say('eule', ['Gut. Komm bald wieder!']);
    });
  }

  KG.Npc.eule = function () {
    var st = G().state;
    if (!st.flags.schoolMet) {
      st.flags.schoolMet = true; G().saveNow();
      KG.Text.say('eule', ['Hallo Piet! Ich bin Frau Eule.', 'Hier lernst du Neues.', 'Wer gut lernt, verdient Münzen!', 'Je besser die Note, desto mehr.'], offer);
    } else {
      KG.Text.say('eule', ['Schön, dich zu sehen, Piet!'], offer);
    }
  };

  function startWork(fach) {
    var F = KG.Fragen, stufe = F.stufe(G().state), list = F.make(fach, stufe, F.ANZAHL);
    var run = { fach: fach, list: list, i: 0, wrong: 0, sel: 0, answered: -1, done: false, sel2: 0, note: null };

    function answer(k) {
      if (run.answered >= 0) return;
      run.sel = k; run.answered = k;
      if (k !== list[run.i].right) run.wrong++; if (KG.Audio) KG.Audio.play(k === list[run.i].right ? 'right' : 'wrong');
      UI.rerender();
    }
    function next() {
      if (run.i + 1 < list.length) { run.i++; run.answered = -1; run.sel = 0; UI.rerender(); return; }
      finish();
    }
    function finish() {
      var n = F.noteFor(run.wrong), s = stats();
      run.done = true; run.note = n; run.sel2 = 0;
      if (n.coins) G().addCoins(n.coins, false);
      s.done = (s.done || 0) + 1;
      if (n.note <= 2) s.good[fach] = (s.good[fach] || 0) + 1;
      G().saveNow();
      UI.rerender();
    }

    function renderQuiz(el) {
      var q = list[run.i];
      el.appendChild(UI.el('h1', null, F.FAECHER[fach].name + '  ' + (run.i + 1) + ' von ' + list.length));
      if (q.clock) el.appendChild(UI.img(KG.Gfx3.clock(q.clock.h, q.clock.m), 'clock-img'));
      if (q.pic) el.appendChild(UI.img(q.pic, 'q-pic'));
      el.appendChild(UI.el('p', 'q-text', q.q));
      var box = UI.el('div', 'opts');
      q.opts.forEach(function (o, k) {
        var cls = 'opt' + (run.answered < 0 && k === run.sel ? ' sel' : '');
        if (run.answered >= 0) {
          if (k === q.right) cls += ' gut'; else if (k === run.answered) cls += ' schlecht';
        }
        box.appendChild(UI.button(LETTERS[k] + ':  ' + o, cls, function () { answer(k); }));
      });
      el.appendChild(box);
      if (run.answered >= 0) {
        el.appendChild(UI.el('p', 'q-fb', run.answered === q.right ? 'Richtig! Toll!' : 'Nicht ganz. Das macht nichts!' + (q.hint ? ' Tipp: ' + q.hint : '')));
        el.appendChild(UI.button(run.i + 1 < list.length ? 'Weiter' : 'Fertig', 'sel zu', next));
      }
    }
    function renderResult(el) {
      var n = run.note;
      el.appendChild(UI.el('h1', null, 'Deine Note: ' + (n.note > 4 ? 'Üben' : n.note)));
      el.appendChild(UI.el('p', 'q-text', n.text));
      el.appendChild(UI.el('p', 'q-text', (list.length - run.wrong) + ' von ' + list.length + ' richtig'));
      if (n.coins) {
        var row = UI.el('div', 'coinrow');
        row.appendChild(UI.img(KG.spr.icons.coin, 'coin-big'));
        row.appendChild(UI.el('span', null, '+' + n.coins + ' Münzen'));
        el.appendChild(row);
      }
      var b = UI.el('div', 'tabs');
      b.appendChild(UI.button('Nochmal', 'opt' + (run.sel2 === 0 ? ' sel' : ''), again));
      b.appendChild(UI.button('Fertig', 'opt' + (run.sel2 === 1 ? ' sel' : ''), UI.close));
      el.appendChild(b);
    }
    function again() { UI.close(); setTimeout(offer, 0); }

    UI.open({
      render: function (el) { if (run.done) renderResult(el); else renderQuiz(el); },
      onNav: function (dx, dy) {
        var d = (dx + dy) > 0 ? 1 : -1;
        if (run.done) { run.sel2 = (run.sel2 + 1) % 2; UI.rerender(); return; }
        if (run.answered >= 0) return;
        var n = list[run.i].opts.length; run.sel = (run.sel + d + n) % n; UI.rerender();
      },
      onAction: function () {
        if (run.done) { if (run.sel2 === 0) again(); else UI.close(); return; }
        if (run.answered < 0) answer(run.sel); else next();
      },
      onBack: function () { UI.close(); }
    });
  }
})();
