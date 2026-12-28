/* Textfenster mit Namensschild (Sprecher) und Auswahl (Ja/Nein).
   Weiter geht es mit Leertaste/Enter oder Antippen. */
(function () {
  'use strict';
  var KG = window.KG;

  var SPEAKERS = {
    schildi: { name: 'Schildi', cls: 'sp-schildi', icon: 'schildi' },
    piet: { name: 'Piet', cls: 'sp-piet', icon: 'piet' },
    fina: { name: 'Fina', cls: 'sp-npc', icon: 'fina' },
    hanni: { name: 'Hanni', cls: 'sp-npc', icon: 'hanni' },
    otto: { name: 'Otto', cls: 'sp-npc', icon: 'otto' }
  };

  var el = {}, queue = [], current = null, active = false, choiceState = null, onDone = null;

  // Platzhalter im Text: je nach Gerät (Mac oder iPad)
  function fill(s) {
    var touch = KG.Input && KG.Input.isTouch();
    s = KG.pn(s);
    return s.replace(/\{mitLauf\}/g, touch ? 'dem Steuerkreuz' : 'den Pfeiltasten oder W A S D')
      .replace(/\{drueck\}/g, touch ? 'tipp den runden Knopf' : 'drück die Leertaste');
  }

  function render() {
    var line = current;
    var sp = SPEAKERS[line.who] || SPEAKERS.schildi;
    el.name.className = sp.cls;
    el.nameText.textContent = KG.pn(sp.name);
    el.icon.src = (KG.spr.icons && KG.spr.icons[sp.icon]) || '';
    el.text.textContent = fill(line.text);
    el.next.style.display = 'block';
    el.choices.innerHTML = '';
    el.choices.style.display = 'none';
    if (line.choices) {
      el.next.style.display = 'none';
      el.choices.style.display = 'flex';
      choiceState = { index: 0, options: line.choices, cb: line.cb, buttons: [] };
      line.choices.forEach(function (label, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = label;
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); choose(i); });
        el.choices.appendChild(b); choiceState.buttons.push(b);
      });
      highlight();
    } else choiceState = null;
  }
  function highlight() {
    if (!choiceState) return;
    choiceState.buttons.forEach(function (b, i) { b.className = i === choiceState.index ? 'sel' : ''; });
  }
  function show() {
    el.root.style.display = 'block';
    document.body.classList.add('dialog-open');
    active = true;
  }
  function hide() {
    el.root.style.display = 'none';
    document.body.classList.remove('dialog-open');
    active = false; current = null; choiceState = null;
  }
  function nextLine() {
    if (KG.Audio) KG.Audio.play('tick');
    if (!queue.length) {
      hide();
      var cb = onDone; onDone = null;
      if (cb) cb();
      return;
    }
    current = queue.shift(); render(); show();
  }
  function choose(i) {
    if (!choiceState) return;
    var cb = choiceState.cb;
    queue = []; hide();
    var d = onDone; onDone = null;
    if (cb) cb(i);
    if (d && !active) d();
  }

  KG.Text = {
    addSpeaker: function (id, def) { SPEAKERS[id] = def; },
    bind: function () {
      el.root = document.getElementById('dialog');
      el.name = document.getElementById('dlg-name');
      el.nameText = document.getElementById('dlg-name-text');
      el.icon = document.getElementById('dlg-icon');
      el.text = document.getElementById('dlg-text');
      el.next = document.getElementById('dlg-next');
      el.choices = document.getElementById('dlg-choices');
      el.root.addEventListener('pointerdown', function (e) { e.preventDefault(); if (active && !choiceState) nextLine(); });
    },
    // Mehrere Fenster nacheinander: lines = ['Text', 'Text', ...]
    say: function (who, lines, done) {
      if (typeof lines === 'string') lines = [lines];
      onDone = done || null;
      queue = lines.map(function (t) { return { who: who, text: t }; });
      nextLine();
    },
    // Frage mit Antworten; cb bekommt die Nummer der Antwort
    ask: function (who, text, options, cb) {
      onDone = null;
      queue = [{ who: who, text: text, choices: options, cb: cb }];
      nextLine();
    },
    isActive: function () { return active; },
    // wird jedes Bild aufgerufen: Weiter-Taste und Auswahl mit Pfeilen
    update: function () {
      if (!active) return;
      var I = KG.Input;
      if (choiceState) {
        var v = I.vector();
        if (!this._lastV) this._lastV = { x: 0, y: 0 };
        if ((v.x !== this._lastV.x || v.y !== this._lastV.y) && (v.x || v.y)) {
          var n = choiceState.options.length;
          if (v.x > 0 || v.y > 0) choiceState.index = (choiceState.index + 1) % n;
          else choiceState.index = (choiceState.index + n - 1) % n;
          highlight();
        }
        this._lastV = v;
        if (I.takeAction()) choose(choiceState.index);
      } else if (I.takeAction()) nextLine();
    }
  };
})();
