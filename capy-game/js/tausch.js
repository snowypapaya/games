/* Kartentausch: Freunde (Fina, Hanni, Otto) und gefundene Familie haben eine eigene Sammelseite.
   Regeln (alles hier oben einstellbar):
   - Tauschen: Freunde ab 2 Herzen, Familie sobald gefunden. Einmal pro Tag und Person.
   - Seltene Karten: Freunde erst mit 3 Herzen (Familie mit eigenem Häuschen: Haus-Rätsel gelöst).
     Preis: 3 doppelte Karten gegen 1 seltene, dazu eine kleine Rechenaufgabe.
   - Jeden Tag bekommt jeder Tauschpartner eine neue Karte, so wechselt das Angebot.
   Der Spielstand speichert alles in state.tausch (alte Spielstände bekommen es automatisch). */
(function () {
  'use strict';
  var KG = window.KG, UI = KG.UI, T = KG.Text;

  KG.RARE = ['goldie', 'schatten', 'papagei'];
  KG.TRADE_HEARTS = 2;        // Herzen für normalen Tausch
  KG.TRADE_HEARTS_RARE = 3;   // Herzen für seltene Karten
  KG.TRADE_RARE_COST = 3;     // doppelte Karten für eine seltene
  var MAXC = 3;               // so viele gleiche Karten hat ein Partner höchstens

  function G() { return KG.Game; }
  function S() { return KG.Game.state; }
  function isRare(id) { return KG.RARE.indexOf(id) >= 0; }
  function normalIds() { return KG.CARDS.filter(function (c) { return !isRare(c.id); }).map(function (c) { return c.id; }); }
  function cardById(id) { for (var i = 0; i < KG.CARDS.length; i++) if (KG.CARDS[i].id === id) return KG.CARDS[i]; return null; }
  function num(id) { var n = 0; for (var i = 0; i < id.length; i++) n += id.charCodeAt(i) * (i + 1); return n; }
  function isFriend(id) { return !!KG.FRIENDS[id]; }
  function foundFam(id, s) { return s.familyFound.indexOf(id) >= 0; }
  function nameOf(id) { return isFriend(id) ? KG.FRIENDS[id].name : KG.FAMILY[id].name; }
  function first(id) { return nameOf(id).split(' ')[0]; }
  function iconOf(id) { return isFriend(id) ? KG.spr.icons[id] : KG.spr.icons['fam_' + id]; }

  function canNormal(id, s) {
    if (!s.flags.ladenOpen) return false;
    if (isFriend(id)) return s.friends[id].h >= KG.TRADE_HEARTS;
    return foundFam(id, s);
  }
  function canRare(id, s) {
    if (!canNormal(id, s)) return false;
    if (isFriend(id)) return s.friends[id].h >= KG.TRADE_HEARTS_RARE;
    return !(KG.HOUSES && KG.HOUSES[id]) || !!s.flags['haus_' + id];
  }
  function partners(s) {
    var out = KG.FRIEND_ORDER.slice();
    KG.FAMILY_ORDER.forEach(function (id) { if (foundFam(id, s)) out.push(id); });
    return out;
  }

  // ---- Sammelseite des Partners (wird beim ersten Mal und jeden neuen Tag aufgefrischt) --------
  function pst(id, s) {
    if (!s.tausch) s.tausch = {};
    if (!s.cards) s.cards = {};
    var p = s.tausch[id];
    if (!p) {
      var r = KG.rng(num(id) * 31 + 7), pool = normalIds(), coll = {}, i, k;
      for (i = 0; i < 4; i++) { k = Math.floor(r() * pool.length); coll[pool[k]] = i < 2 ? 2 : 1; pool.splice(k, 1); }
      p = s.tausch[id] = { coll: coll, day: s.day, done: false, rareDone: false };
    }
    if (p.day !== s.day) {
      p.day = s.day; p.done = false; p.rareDone = false;
      var r2 = KG.rng(KG.hash(s.day, num(id))), ids = normalIds(), c = ids[Math.floor(r2() * ids.length)], dupe = false, k2;
      p.coll[c] = Math.min(MAXC, (p.coll[c] || 0) + 1);
      for (k2 in p.coll) if (p.coll[k2] >= 2) dupe = true;
      if (!dupe) { var own = Object.keys(p.coll); c = own[Math.floor(r2() * own.length)]; p.coll[c]++; }
    }
    return p;
  }
  // Was sucht der Partner, was hat er? (heute immer gleich)
  function offer(id, s) {
    var p = pst(id, s), r = KG.rng(KG.hash(s.day, num(id)) + 1), ids = normalIds(), have = s.cards, pool;
    pool = ids.filter(function (c) { return (p.coll[c] || 0) >= 2; });
    var pref = pool.filter(function (c) { return !have[c]; });
    if (pref.length) pool = pref;
    var hat = pool[Math.floor(r() * pool.length)];
    var wants = ids.filter(function (c) { return !p.coll[c]; });
    if (!wants.length) wants = ids.filter(function (c) { return c !== hat; });
    var prefW = wants.filter(function (c) { return (have[c] || 0) >= 2; });
    if (prefW.length) wants = prefW;
    var sucht = wants[Math.floor(r() * wants.length)];
    var lack = KG.RARE.filter(function (c) { return !have[c]; });
    var idx = KG.FRIEND_ORDER.indexOf(id); if (idx < 0) idx = KG.FAMILY_ORDER.indexOf(id) + 3;
    var rare = lack.length ? lack[(s.day + idx) % lack.length] : null;
    return { hat: hat, sucht: sucht, rare: rare };
  }
  function dupes(s) { var n = 0; KG.CARDS.forEach(function (c) { var k = s.cards[c.id] || 0; if (k > 1) n += k - 1; }); return n; }

  // ---- Seite im Capy-Buch -----------------------------------------------------------------------
  KG.Tausch = {
    partners: partners, canNormal: canNormal, canRare: canRare, nameOf: nameOf, first: first,
    renderPage: function (el, id, s) {
      var F = first(id);
      if (!canNormal(id, s)) {
        el.appendChild(UI.el('p', 'buch-sub', F + ' tauscht ab ' + KG.TRADE_HEARTS + ' Herzen mit dir.'));
        return;
      }
      var p = pst(id, s), o = offer(id, s), n = 0;
      normalIds().forEach(function (c) { if (p.coll[c]) n++; });
      el.appendChild(UI.el('p', 'buch-sub', F + 's Sammelseite: ' + n + ' von ' + normalIds().length + ' normalen Karten'));
      var box = UI.el('div', 'hintbox');
      if (p.done) box.appendChild(UI.el('div', 'hint-line', 'Heute schon getauscht. Komm morgen wieder!'));
      else {
        box.appendChild(UI.el('div', 'hint-line', 'Sucht: ' + cardById(o.sucht).name + (((s.cards[o.sucht] || 0) >= 2) ? '  (du hast sie doppelt!)' : '')));
        box.appendChild(UI.el('div', 'hint-line', 'Hat: ' + cardById(o.hat).name));
      }
      if (canRare(id, s)) {
        if (o.rare && !p.rareDone) box.appendChild(UI.el('div', 'hint-line', 'Selten: ' + cardById(o.rare).name + '  (' + KG.TRADE_RARE_COST + ' doppelte gegen 1)'));
      } else box.appendChild(UI.el('div', 'hint-line', 'Seltene Karten gibt es bei ' + (isFriend(id) ? KG.TRADE_HEARTS_RARE + ' Herzen' : 'dem Haus-Rätsel') + '.'));
      el.appendChild(box);
      var grid = UI.el('div', 'grid4');
      KG.CARDS.forEach(function (c) {
        if (p.coll[c.id]) grid.appendChild(KG.Karten.cardEl(c, p.coll[c.id]));
        else { var e = UI.el('div', 'card leer'); e.appendChild(UI.el('div', 'card-q', isRare(c.id) ? '★' : '?')); grid.appendChild(e); }
      });
      el.appendChild(grid);
    }
  };

  // ---- Gespräch -----------------------------------------------------------------------------------
  function pokalCheck(done) {
    var s = S();
    if (KG.Karten.owned(s) >= KG.CARDS.length && !s.pokal) {
      s.pokal = true; G().saveNow();
      T.say('dachs', ['Wow! Alle ' + KG.CARDS.length + ' Karten!', 'Du bekommst den goldenen Pokal!', 'Er kommt ins Museum.'], done);
    } else { G().saveNow(); done(); }
  }
  function swapScreen(give, get, done) {
    if (KG.Audio) KG.Audio.play('card');
    UI.open({
      render: function (el) {
        el.appendChild(UI.el('h1', null, 'Getauscht!'));
        var row = UI.el('div', 'packrow');
        give.forEach(function (c) { var d = KG.Karten.cardEl(c, 1); d.appendChild(UI.el('div', 'card-new dbl', 'Weg')); row.appendChild(d); });
        row.appendChild(UI.el('div', 'card-q', '→'));
        row.appendChild(KG.Karten.cardEl(get, 1, !(S().cards[get.id] > 1)));
        el.appendChild(row); el.appendChild(UI.button('Toll!', 'sel zu', UI.close));
      },
      onClose: function () { pokalCheck(done); }
    });
  }
  function shuffled(arr, seed) {
    var r = KG.rng(seed), a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function menu(id, again) {
    var s = S(), F = first(id), p = pst(id, s), o = offer(id, s), opts = [], acts = [];
    var okN = !p.done, okR = canRare(id, s) && o.rare && !p.rareDone;
    if (okN) { opts.push('Tauschen: 1 gegen 1'); acts.push(function () { normal(id); }); }
    if (okR) { opts.push('Seltene Karte: ' + KG.TRADE_RARE_COST + ' gegen 1'); acts.push(function () { rare(id); }); }
    opts.push('Seine Karten ansehen'); acts.push(function () { KG.Karten.view = id; KG.Buch.open('karten'); });
    opts.push('Tschüss'); acts.push(function () { });
    var q = again ? 'Noch etwas?' : (okN || okR ? 'Hast du Karten zum Tauschen?' : 'Heute habe ich nichts mehr. Komm morgen wieder!');
    T.ask(id, q, opts, function (i) { acts[i](); });
  }
  function normal(id) {
    var s = S(), p = pst(id, s), o = offer(id, s), want = cardById(o.sucht), hat = cardById(o.hat), mine = s.cards[o.sucht] || 0;
    function say(l, d) { T.say(id, l, d); }
    if (mine < 2) {
      return say(['Ich suche: ' + want.name + '.', 'Ich habe: ' + hat.name + '.', 'Du hast keine doppelte ' + want.name + '.', 'Im Kartenladen gibt es Päckchen.', 'Oder komm morgen wieder. Dann suche ich etwas anderes.'], function () { menu(id, true); });
    }
    say(['Ich suche: ' + want.name + '.', 'Du hast sie doppelt!', 'Ich gebe dir: ' + hat.name + '.'], function () {
      T.ask(id, 'Tauschen?', ['Ja, tauschen', 'Nein, lieber nicht'], function (i) {
        if (i !== 0) return menu(id, true);
        s.cards[o.sucht]--; s.cards[o.hat] = (s.cards[o.hat] || 0) + 1;
        p.coll[o.hat]--; p.coll[o.sucht] = (p.coll[o.sucht] || 0) + 1; p.done = true;
        G().saveNow();
        swapScreen([want], hat, function () { say(['Danke, ' + KG.playerName() + '!', 'Das war ein guter Tausch.'], function () { menu(id, true); }); });
      });
    });
  }
  function rare(id) {
    var s = S(), p = pst(id, s), o = offer(id, s), c = cardById(o.rare), D = dupes(s), cost = KG.TRADE_RARE_COST;
    function say(l, d) { T.say(id, l, d); }
    if (D < cost) {
      return say(['Ich habe eine seltene Karte: ' + c.name + '!', 'Dafür brauche ich ' + cost + ' doppelte Karten.', 'Du hast ' + D + ' doppelte.', 'Sammle noch ein paar!'], function () { menu(id, true); });
    }
    function quiz() {
      var right = D - cost, idx;
      var opts = shuffled([right, D, right + 1], s.day * 7 + D); idx = opts.indexOf(right);
      T.ask(id, 'Du hast ' + D + ' doppelte Karten. Du gibst ' + cost + ' ab. Wie viele doppelte bleiben?', opts.map(String), function (i) {
        if (i !== idx) return say(['Nicht ganz.', 'Rechne ' + D + ' minus ' + cost + '.'], quiz);
        pay();
      });
    }
    function pay() {
      var left = cost, paid = [];
      KG.CARDS.slice().sort(function (a, b) { return (s.cards[b.id] || 0) - (s.cards[a.id] || 0); }).forEach(function (cd) {
        while (left > 0 && (s.cards[cd.id] || 0) > 1) { s.cards[cd.id]--; left--; paid.push(cd); if (!isRare(cd.id)) p.coll[cd.id] = Math.min(MAXC, (p.coll[cd.id] || 0) + 1); }
      });
      s.cards[c.id] = (s.cards[c.id] || 0) + 1; p.rareDone = true; G().saveNow();
      swapScreen(paid, c, function () { say(['Eine seltene Karte für dich!', 'Pass gut auf sie auf.'], function () { menu(id, true); }); });
    }
    say(['Ich habe eine seltene Karte: ' + c.name + '!', 'Sie kostet ' + cost + ' doppelte Karten.', 'Aber erst eine Rechenaufgabe!'], quiz);
  }

  // ---- Einhängen: beim Ansprechen kommt eine Auswahl, wenn Tauschen schon geht --------------------
  function front(id, orig) {
    T.ask(id, 'Hallo, ' + KG.playerName() + '! Was möchtest du?', ['Reden', '★ Karten tauschen', 'Tschüss'], function (i) {
      if (i === 0) orig(); else if (i === 1) menu(id, false);
    });
  }
  var origTalk = KG.Social.talk;
  KG.Social.talk = function (id) {
    if (canNormal(id, S())) front(id, function () { origTalk.call(KG.Social, id); });
    else origTalk.call(KG.Social, id);
  };
  KG.FAMILY_ORDER.forEach(function (id) {
    var orig = KG.Npc[id]; if (!orig) return;
    KG.Npc[id] = function (t) {
      if (canNormal(id, S())) front(id, function () { orig(t); });
      else orig(t);
    };
  });
})();
