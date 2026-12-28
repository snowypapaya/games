/* Sammelkarten: 11 Karten + Platz 12 für den goldenen Pokal. Frau Dachs verkauft Päckchen.
   Neue Karte = eine Zeile in CARDS (Deutschland) oder ein neues Land in COUNTRIES (Länder-Alben). Tauschen mit Freunden und Familie: tausch.js. */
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

  // ---- Länder-Alben: Deutschland = die ersten 11 Karten, danach Land für Land (jedes Album öffnet, wenn das vorige voll ist)
  // Neues Land = eine Zeile in COUNTRIES (Code, Name, Flagge, Trikot, Streifen, Hintergrund, 11 Namen).
  var COUNTRIES = [
    ['br', 'Brasilien', '\ud83c\udde7\ud83c\uddf7', '#e8c84a', '#2a8a4a', '#6ab070', ['Rio Torwart', 'Carlos Kapitän', 'Samba Stirni', 'Pedro Brille', 'Goldene Gabi', 'Santos Schatten', 'Bella Bossa', 'Zico Zack', 'Kaka Käpt\'n', 'Bruno Blick', 'Glitzer-Gil']],
    ['ar', 'Argentinien', '\ud83c\udde6\ud83c\uddf7', '#7ab8e0', '#ffffff', '#a8d0ec', ['Tango Torwart', 'Diego Kapitän', 'Pampa Stirni', 'Mateo Brille', 'Gaucho Gold', 'Sombra', 'Lola Lazo', 'Pablo Pass', 'Leo Käpt\'n', 'Nico Nerd', 'Pepita Perle']],
    ['fr', 'Frankreich', '\ud83c\uddeb\ud83c\uddf7', '#2a4a9a', '#d8493a', '#7a9ad0', ['Pierre Torwart', 'Louis Kapitän', 'Baguette Band', 'Émile Brille', 'Goldene Gigi', 'Noir Nico', 'Camille Schleife', 'Jean Jet', 'Claude Käpt\'n', 'Marcel Brille', 'Étoile']],
    ['es', 'Spanien', '\ud83c\uddea\ud83c\uddf8', '#d8493a', '#e8c84a', '#e8a080', ['Paco Torwart', 'Pablo Kapitän', 'Siesta Stirni', 'Don Brille', 'Gold Gonzo', 'Sombra Sevilla', 'Carmen Schleife', 'Pedri Pass', 'Iker Käpt\'n', 'Luis Lupe', 'Flamenca Flo']],
    ['en', 'England', '\ud83c\udff4\udb40\udc67\udb40\udc62\udb40\udc65\udb40\udc6e\udb40\udc67\udb40\udc7f', '#f4f0e8', '#d8493a', '#c8a8a0', ['Tom Torwart', 'Harry Kapitän', 'Tea-Time Stirni', 'Sir Brille', 'Goldener George', 'Foggy Fred', 'Rosie Schleife', 'Jack Jet', 'Lord Käpt\'n', 'Oli Optik', 'Queenie']],
    ['it', 'Italien', '\ud83c\uddee\ud83c\uddf9', '#3a6ac0', '#ffffff', '#80a8e0', ['Gino Torwart', 'Marco Kapitän', 'Pizza Stirni', 'Dottore Brille', 'Gelato Gold', 'Nero Nino', 'Bella Bianca', 'Luca Lauf', 'Paolo Käpt\'n', 'Enzo Auge', 'Perla Pasta']],
    ['nl', 'Niederlande', '\ud83c\uddf3\ud83c\uddf1', '#e8883a', '#2a4a9a', '#f0b878', ['Tulpen-Tim', 'Joost Kapitän', 'Oranje Stirni', 'Jan Brille', 'Gouda Gold', 'Deich Dunkel', 'Tess Tulpe', 'Sven Sprint', 'Ruud Käpt\'n', 'Wim Weitblick', 'Mühlen-Mia']],
    ['pt', 'Portugal', '\ud83c\uddf5\ud83c\uddf9', '#a8302a', '#2a8a4a', '#d09080', ['Rui Torwart', 'Cris Kapitän', 'Fado Stirni', 'Dom Brille', 'Gold Garcia', 'Noite Nuno', 'Ines Schleife', 'Joao Jet', 'Vasco Käpt\'n', 'Tiago Blick', 'Meer-Maria']],
    ['jp', 'Japan', '\ud83c\uddef\ud83c\uddf5', '#2a4a9a', '#ffffff', '#c0d0e8', ['Taro Torwart', 'Kenji Kapitän', 'Sushi Stirni', 'Sensei Brille', 'Koi Gold', 'Ninja Nori', 'Sakura Schleife', 'Hiro Hüpf', 'Yuki Käpt\'n', 'Kimi Klug', 'Mochi-Mimi']],
    ['mx', 'Mexiko', '\ud83c\uddf2\ud83c\uddfd', '#2a8a4a', '#d8493a', '#a0d0a0', ['Miguel Torwart', 'Santiago Kapitän', 'Taco Stirni', 'Dario Brille', 'Azteken-Gold', 'Noche Nacho', 'Frida Schleife', 'Chico Chili', 'Emilio Käpt\'n', 'Rosa Brille', 'Mariachi Max']]
  ];
  // Aussehen der 11 Karten eines Landes (Reihenfolge = Reihenfolge der Namen)
  function looks(j, j2) {
    var acc = j2 === '#ffffff' ? j : j2;
    return [
      { fur: FUR.braun, gloves: '#e8c84a' }, { fur: FUR.hell, captain: '#d8493a' }, { fur: FUR.dunkel, band: acc }, { fur: FUR.grau, glasses: true },
      { fur: FUR.gold }, { fur: FUR.dunkel }, { fur: FUR.hell, ribbon: acc }, { fur: FUR.braun, band: acc }, { fur: FUR.grau, captain: '#e8c84a' },
      { fur: FUR.hell, glasses: true }, { fur: FUR.gold, band: acc }
    ];
  }
  KG.ALBUMS = [{ id: 'de', name: 'Deutschland', flag: '\ud83c\udde9\ud83c\uddea', cards: KG.CARDS }];
  COUNTRIES.forEach(function (c) {
    var lk = looks(c[3], c[4]);
    KG.ALBUMS.push({ id: c[0], name: c[1], flag: c[2], cards: c[6].map(function (nm, i) {
      var b = lk[i]; b.jersey = c[3]; b.jersey2 = c[4];
      return { id: c[0] + i, name: nm, bg: c[5], bust: b };
    }) });
  });

  var imgCache = {};
  function cardImg(c) {
    if (!imgCache[c.id]) imgCache[c.id] = c.bust ? KG.Gfx3.capyBust(c.bust).toDataURL() : KG.spr.npc[c.npc].c.toDataURL();
    return imgCache[c.id];
  }
  function G() { return KG.Game; }
  function cards() { var s = G().state; if (!s.cards) s.cards = {}; return s.cards; }
  function albumTabs(el, state, ai) {
    var atabs = UI.el('div', 'tabs albums');
    KG.ALBUMS.forEach(function (a, i) {
      var open = KG.Karten.unlocked(state, i);
      if (!open && i > 0 && !KG.Karten.unlocked(state, i - 1)) return;   // nur das nächste, noch gesperrte Land zeigen
      atabs.appendChild(UI.button(open ? a.flag + ' ' + a.name : '\ud83d\udd12', 'tab' + (i === ai ? ' sel' : '') + (open ? '' : ' leer'), function () {
        if (!open) { KG.Karten.hint = 'Fülle zuerst das Album ' + KG.ALBUMS[i - 1].name + '!'; } else { KG.Karten.hint = ''; KG.Karten.album = i; }
        UI.rerender();
      }));
    });
    el.appendChild(atabs);
    if (KG.Karten.hint) el.appendChild(UI.el('p', 'buch-sub', KG.Karten.hint));
  }
  KG.Karten = {
    owned: function (state, alb) { var n = 0, c = state.cards || {}; (alb ? alb.cards : KG.CARDS).forEach(function (d) { if (c[d.id]) n++; }); return n; },
    complete: function (state, alb) { return KG.Karten.owned(state, alb) >= alb.cards.length; },
    // Album i ist offen, wenn das davor voll ist (Deutschland von Anfang an)
    unlocked: function (state, i) { return i === 0 || KG.Karten.complete(state, KG.ALBUMS[i - 1]); },
    current: function (state) {
      var i = KG.Karten.album || 0; if (i >= KG.ALBUMS.length || !KG.Karten.unlocked(state, i)) i = 0;
      return i;
    },
    firstOpen: function (state) {   // das erste offene Album, das noch nicht voll ist (sonst das letzte offene)
      var i, last = 0;
      for (i = 0; i < KG.ALBUMS.length; i++) { if (!KG.Karten.unlocked(state, i)) break; last = i; if (!KG.Karten.complete(state, KG.ALBUMS[i])) return i; }
      return last;
    },
    cardEl: function (c, count, isNew) {
      var d = UI.el('div', 'card');
      d.style.background = c.bg;
      d.appendChild(UI.img(cardImg(c), 'card-img'));
      d.appendChild(UI.el('div', 'card-name', c.name));
      if (KG.RARE && KG.RARE.indexOf(c.id) >= 0) d.appendChild(UI.el('div', 'card-rare', '★ selten'));
      if (count > 1) d.appendChild(UI.el('div', 'card-count', 'x' + count));
      if (isNew) d.appendChild(UI.el('div', 'card-new', 'Neu!'));
      return d;
    },
    // Seite im Capy-Buch
    page: {
      id: 'karten', name: '★ Karten',
      show: function (state) { return !!state.flags.ladenOpen; },
      render: function (el, state) {
        var T2 = KG.Tausch, ps = T2 ? T2.partners(state) : [];
        if (ps.length && KG.Karten.view && KG.Karten.view !== 'me' && ps.indexOf(KG.Karten.view) < 0) KG.Karten.view = 'me';
        if (ps.length) {
          var tabs = UI.el('div', 'tabs');
          ['me'].concat(ps).forEach(function (id) {
            tabs.appendChild(UI.button(id === 'me' ? 'Meine' : T2.first(id), 'tab' + ((KG.Karten.view || 'me') === id ? ' sel' : ''), function () { KG.Karten.view = id; UI.rerender(); }));
          });
          el.appendChild(tabs);
          if (KG.Karten.view && KG.Karten.view !== 'me') { albumTabs(el, state, KG.Karten.current(state)); T2.renderPage(el, KG.Karten.view, state); return; }
        }
        var ai = KG.Karten.current(state), alb = KG.ALBUMS[ai];
        el.appendChild(UI.el('p', 'buch-sub', '★ Ein Stern heißt: Du darfst, aber du musst nicht. Karten sammeln macht Spaß!'));
        albumTabs(el, state, ai);
        var have = state.cards || {}, n = KG.Karten.owned(state, alb), done = ai === 0 ? !!state.pokal : !!(state.albumDone && state.albumDone[alb.id]);
        el.appendChild(UI.el('p', 'buch-sub', alb.flag + ' ' + alb.name + ': ' + n + ' von ' + alb.cards.length + (done ? '  -  Album geschafft!' : '')));
        var grid = UI.el('div', 'grid4');
        alb.cards.forEach(function (c) {
          if (have[c.id]) grid.appendChild(KG.Karten.cardEl(c, have[c.id]));
          else { var e = UI.el('div', 'card leer'); e.appendChild(UI.el('div', 'card-q', '?')); grid.appendChild(e); }
        });
        var pk = UI.el('div', 'card pokal' + (done ? '' : ' leer'));
        if (ai === 0 && state.pokal) { pk.appendChild(UI.img(KG.spr.pokal.toDataURL(), 'card-img')); pk.appendChild(UI.el('div', 'card-name', 'Goldener Pokal')); }
        else if (done) { pk.appendChild(UI.el('div', 'card-q', '★')); pk.appendChild(UI.el('div', 'card-name', 'Album voll!')); }
        else pk.appendChild(UI.el('div', 'card-q', '★'));
        grid.appendChild(pk);
        el.appendChild(grid);
      }
    },
    // Päckchen ziehen: die erste Karte ist neu, solange noch eine fehlt
    draw: function (state, alb) {
      var pool = alb ? alb.cards : KG.CARDS;
      var have = state.cards, missing = pool.filter(function (c) { return !have[c.id]; }), out = [], i, c;
      for (i = 0; i < KG.PACK_SIZE; i++) {
        c = (i === 0 && missing.length) ? missing[Math.floor(Math.random() * missing.length)] : pool[Math.floor(Math.random() * pool.length)];
        out.push({ c: c, isNew: !have[c.id] }); have[c.id] = (have[c.id] || 0) + 1;
      }
      return out;
    }
  };
  if (KG.Buch) KG.Buch.pages.push(KG.Karten.page);

  function menu(first) {
    var T = KG.Text, state = G().state, ai = KG.Karten.current(state), alb = KG.ALBUMS[ai], opts = ['Päckchen ' + alb.flag + ' ' + alb.name + ': ' + KG.PACK_PRICE + ' Münzen'], acts = [buy];
    var open = 0, i, nextI = -1;
    for (i = 0; i < KG.ALBUMS.length; i++) if (KG.Karten.unlocked(state, i)) { open++; if (nextI < 0 && i > ai) nextI = i; }
    if (open > 1) {
      if (nextI < 0) nextI = 0;
      opts.push('Anderes Land: ' + KG.ALBUMS[nextI].name); acts.push(function () { KG.Karten.album = nextI; KG.Karten.hint = ''; T.say('dachs', ['Gut! Jetzt gibt es Päckchen für ' + KG.ALBUMS[nextI].name + '.'], function () { menu(false); }); });
    }
    opts.push('Meine Karten'); acts.push(function () { KG.Karten.album = ai; KG.Buch.open('karten'); });
    opts.push('Tschüss'); acts.push(function () { T.say('dachs', ['Bis bald, Piet!']); });
    T.ask('dachs', first ? 'Was darf es sein?' : 'Noch etwas?', opts, function (k) { acts[k](); });
  }
  function buy() {
    var g = G(), s = g.state, T = KG.Text, ai = KG.Karten.current(s), alb = KG.ALBUMS[ai];
    if (s.coins < KG.PACK_PRICE) { T.say('dachs', ['Dafür brauchst du ' + KG.PACK_PRICE + ' Münzen.', 'In der Schule gibt es welche!']); return; }
    s.coins -= KG.PACK_PRICE; g.updateHud(); cards();
    var res = KG.Karten.draw(s, alb), got = false; if (KG.Audio) KG.Audio.play('card');
    UI.open({
      render: function (el) {
        el.appendChild(UI.el('h1', null, 'Deine neuen Karten!'));
        var row = UI.el('div', 'packrow');
        res.forEach(function (r) { row.appendChild(KG.Karten.cardEl(r.c, 1, r.isNew)); if (!r.isNew) row.lastChild.appendChild(UI.el('div', 'card-new dbl', 'Doppelt')); });
        el.appendChild(row); el.appendChild(UI.button('Toll!', 'sel zu', UI.close));
      },
      onClose: function () {
        var n = alb.cards.length;
        if (ai === 0 && KG.Karten.owned(s) >= n && !s.pokal) {
          s.pokal = true; g.saveNow();
          T.say('dachs', ['Wow! Alle ' + n + ' Karten!', 'Du bekommst den goldenen Pokal!', 'Er kommt ins Museum.', 'Und jetzt gibt es ein neues Land: ' + KG.ALBUMS[1].name + '!'], function () { KG.Karten.album = 1; menu(false); });
        } else if (ai > 0 && KG.Karten.complete(s, alb) && !(s.albumDone && s.albumDone[alb.id])) {
          if (!s.albumDone) s.albumDone = {}; s.albumDone[alb.id] = true; s.coins += 5; g.updateHud(); g.saveNow();
          var nx = KG.ALBUMS[ai + 1], lines = ['Wow! Das Album ' + alb.name + ' ist voll!', 'Dafür gibt es 5 Münzen.'];
          if (nx) { lines.push('Und jetzt gibt es ein neues Land: ' + nx.name + '!'); KG.Karten.album = ai + 1; } else lines.push('Du hast alle Länder geschafft! Weltmeister!');
          T.say('dachs', lines, function () { menu(false); });
        } else { g.saveNow(); menu(false); }
      }
    });
  }
  KG.Npc.dachs = function () {
    var s = G().state, T = KG.Text; KG.Karten.album = KG.Karten.firstOpen(s); KG.Karten.hint = '';
    if (!s.flags.ladenMet) {
      s.flags.ladenMet = true; G().saveNow();
      T.say('dachs', ['Willkommen im Kartenladen!', 'Ich bin Frau Dachs.', 'Du hast Münzen verdient. Toll!', 'Ein Päckchen kostet ' + KG.PACK_PRICE + ' Münzen.', 'Darin sind ' + KG.PACK_SIZE + ' Karten.', 'Alle 11 Karten füllen eine Seite.', 'Hier gibt es Karten aus vielen Ländern.', 'Wir fangen mit Deutschland an.', 'Eine volle Seite öffnet das nächste Land.', 'Für Deutschland gibt es einen Pokal. Den stellen wir ins Museum.', 'Karten haben einen Stern: ★. Du musst nicht!'], function () { menu(true); });
    } else menu(true);
  };
})();
