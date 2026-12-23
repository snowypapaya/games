/* Sammelkarten: 11 Karten + Platz 12 für den goldenen Pokal. Frau Dachs verkauft Päckchen.
   Neue Karte = eine Zeile in CARDS. Der Kartentausch kommt später. */
(function () {
  'use strict';
  var KG = window.KG, UI = KG.UI;
  KG.Npc = KG.Npc || {};
  KG.PACK_PRICE = 3;
  KG.PACK_SIZE = 2;

  var FUR = {
    braun: { b: '#a8764a', d: '#7a5030', l: '#c89a6a' }, hell: { b: '#c8a070', d: '#98703e', l: '#e0c090' },
    dunkel: { b: '#6a4a38', d: '#4a3226', l: '#8a6a52' }, gold: { b: '#e0b84a', d: '#b08a20', l: '#f4d878' },
    grau: { b: '#9a9088', d: '#6e665e', l: '#b8b0a8' }
  };
  KG.CARDS = [
    { id: 'toni', name: 'Toni Torwart', bg: '#6a9ac0', bust: { fur: FUR.braun, gloves: '#e8c84a', jersey: '#3a7aa0', jersey2: '#fff6c8' } },
    { id: 'karl', name: 'Karl Kapitän', bg: '#6a9ac0', bust: { fur: FUR.hell, captain: '#d8493a', jersey: '#3a6aa8', jersey2: '#fff6c8' } },
    { id: 'stirni', name: 'Stirni', bg: '#d8806a', bust: { fur: FUR.dunkel, band: '#d8493a', jersey: '#d8493a', jersey2: '#fff6c8' } },
    { id: 'prof', name: 'Prof Brille', bg: '#8ab070', bust: { fur: FUR.grau, glasses: true, jersey: '#5a9a50', jersey2: '#fff6c8' } },
    { id: 'goldie', name: 'Goldie', bg: '#e8d080', bust: { fur: FUR.gold, jersey: '#fff6e0', jersey2: '#e8c84a' } },
    { id: 'schatten', name: 'Schatten', bg: '#7a7a96', bust: { fur: FUR.dunkel, jersey: '#2a2a32', jersey2: '#9a9aa8' } },
    { id: 'mila', name: 'Mila', bg: '#e8a0b8', bust: { fur: FUR.hell, ribbon: '#e87a9a', jersey: '#e87a9a', jersey2: '#fff6c8' } },
    { id: 'fuchs', name: 'Fixer Fuchs', bg: '#e0b080', npc: 'fina' },
    { id: 'hase', name: 'Hasi Hopp', bg: '#b0d0a0', npc: 'hanni' },
    { id: 'otter', name: 'Otti Otter', bg: '#80b8d0', npc: 'otto' },
    { id: 'papagei', name: 'Pepe Papagei', bg: '#a0d8a0', npc: 'papagei' }
  ];

  var imgCache = {};
  function cardImg(c) {
    if (!imgCache[c.id]) imgCache[c.id] = c.bust ? KG.Gfx3.capyBust(c.bust).toDataURL() : KG.spr.npc[c.npc].c.toDataURL();
    return imgCache[c.id];
  }
  function G() { return KG.Game; }
  function cards() { var s = G().state; if (!s.cards) s.cards = {}; return s.cards; }
  KG.Karten = {
    owned: function (state) { var n = 0, c = state.cards || {}; KG.CARDS.forEach(function (d) { if (c[d.id]) n++; }); return n; },
    cardEl: function (c, count, isNew) {
      var d = UI.el('div', 'card');
      d.style.background = c.bg;
      d.appendChild(UI.img(cardImg(c), 'card-img'));
      d.appendChild(UI.el('div', 'card-name', c.name));
      if (count > 1) d.appendChild(UI.el('div', 'card-count', 'x' + count));
      if (isNew) d.appendChild(UI.el('div', 'card-new', 'Neu!'));
      return d;
    },
    // Seite im Capy-Buch
    page: {
      id: 'karten', name: 'Karten',
      render: function (el, state) {
        var have = state.cards || {}, n = KG.Karten.owned(state);
        el.appendChild(UI.el('p', 'buch-sub', 'Karten: ' + n + ' von ' + KG.CARDS.length + (state.pokal ? '  -  Pokal geschafft!' : '')));
        var grid = UI.el('div', 'grid4');
        KG.CARDS.forEach(function (c) {
          if (have[c.id]) grid.appendChild(KG.Karten.cardEl(c, have[c.id]));
          else { var e = UI.el('div', 'card leer'); e.appendChild(UI.el('div', 'card-q', '?')); grid.appendChild(e); }
        });
        var pk = UI.el('div', 'card pokal' + (state.pokal ? '' : ' leer'));
        if (state.pokal) { pk.appendChild(UI.img(KG.spr.pokal.toDataURL(), 'card-img')); pk.appendChild(UI.el('div', 'card-name', 'Goldener Pokal')); }
        else pk.appendChild(UI.el('div', 'card-q', '★'));
        grid.appendChild(pk);
        el.appendChild(grid);
      }
    },
    // Päckchen ziehen: die erste Karte ist neu, solange noch eine fehlt
    draw: function (state) {
      var have = state.cards, missing = KG.CARDS.filter(function (c) { return !have[c.id]; }), out = [], i, c;
      for (i = 0; i < KG.PACK_SIZE; i++) {
        c = (i === 0 && missing.length) ? missing[Math.floor(Math.random() * missing.length)] : KG.CARDS[Math.floor(Math.random() * KG.CARDS.length)];
        out.push({ c: c, isNew: !have[c.id] }); have[c.id] = (have[c.id] || 0) + 1;
      }
      return out;
    }
  };
  if (KG.Buch) KG.Buch.pages.push(KG.Karten.page);

  function menu(first) {
    var T = KG.Text, state = G().state;
    T.ask('dachs', first ? 'Was darf es sein?' : 'Noch etwas?', ['Päckchen: ' + KG.PACK_PRICE + ' Münzen', 'Meine Karten', 'Tschüss'], function (i) {
      if (i === 0) buy(); else if (i === 1) { KG.Buch.open('karten'); } else T.say('dachs', ['Bis bald, Piet!']);
    });
  }
  function buy() {
    var g = G(), s = g.state, T = KG.Text;
    if (s.coins < KG.PACK_PRICE) { T.say('dachs', ['Dafür brauchst du ' + KG.PACK_PRICE + ' Münzen.', 'In der Schule gibt es welche!']); return; }
    s.coins -= KG.PACK_PRICE; g.updateHud(); cards();
    var res = KG.Karten.draw(s), got = false; if (KG.Audio) KG.Audio.play('card');
    UI.open({
      render: function (el) {
        el.appendChild(UI.el('h1', null, 'Deine neuen Karten!'));
        var row = UI.el('div', 'packrow');
        res.forEach(function (r) { row.appendChild(KG.Karten.cardEl(r.c, 1, r.isNew)); if (!r.isNew) row.lastChild.appendChild(UI.el('div', 'card-new dbl', 'Doppelt')); });
        el.appendChild(row); el.appendChild(UI.button('Toll!', 'sel zu', UI.close));
      },
      onClose: function () {
        if (KG.Karten.owned(s) >= KG.CARDS.length && !s.pokal) {
          s.pokal = true; g.saveNow();
          T.say('dachs', ['Wow! Alle 11 Karten!', 'Du bekommst den goldenen Pokal!', 'Er kommt ins Museum.'], function () { menu(false); });
        } else { g.saveNow(); menu(false); }
      }
    });
  }
  KG.Npc.dachs = function () {
    var s = G().state, T = KG.Text;
    if (!s.flags.ladenMet) {
      s.flags.ladenMet = true; G().saveNow();
      T.say('dachs', ['Willkommen im Kartenladen!', 'Ich bin Frau Dachs.', 'Sammle alle 11 Karten!'], function () { menu(true); });
    } else menu(true);
  };
})();
