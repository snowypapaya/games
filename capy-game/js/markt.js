/* Wochenmarkt: alle 7 Spieltage steht im Dorf Frau Maus am Marktstand.
   Piet verkauft Gemüse und Obst gegen Münzen. Beim Verkauf wird gerechnet.
   Schildi warnt, wenn Piet etwas verkaufen will, das noch für einen Gefallen oder eine Aufgabe gebraucht wird. */
(function () {
  'use strict';
  var KG = window.KG, UI = KG.UI;
  KG.Npc = KG.Npc || {};

  // Münzen pro Stück. Teure Sorten sind mehr wert (hier ändern).
  var PRICE = { karotte: 1, apfel: 1, kohl: 2, birne: 2, erdbeere: 3, orange: 3, kuerbis: 4 };
  var PERIOD = 7;

  function G() { return KG.Game; }
  function S() { return KG.Game.state; }
  function say(lines, done) { G().say(lines.map(function (t) { return ['maus', t]; }), done); }
  function name(item, n) { return KG.FOOD[item][n === 1 ? 0 : 1]; }
  function stock(s, item) { return (s.fruitTypes && s.fruitTypes[item]) || 0; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  KG.Markt = {
    PRICE: PRICE, PERIOD: PERIOD,
    isDay: function (s) { return s.day % PERIOD === 0; },
    nextDay: function (s) { return Math.ceil(s.day / PERIOD) * PERIOD; },
    // Wie viel von einer Sorte wird noch für offene Gefallen/Aufgaben gebraucht? { n, who } oder null
    reserved: function (s, item) {
      var need = 0, who = '';
      KG.FRIEND_ORDER.forEach(function (id) {
        var st = s.friends[id], fv = st.h < 3 ? KG.FRIENDS[id].favors[st.h] : null;
        if (fv && st.asked && fv.type === 'bring' && fv.item === item) { need += fv.n; who = who || KG.FRIENDS[id].name.split(' ')[0]; }
      });
      if (item === 'kuerbis' && (s.quests.schwester === 'kuerbis' || s.quests.schwester === 'asked')) { need += KG.SINA_KUERBIS; who = who || 'Sina'; }
      return need ? { n: need, who: who } : null;
    },
    // Mama will 6 beliebige Sachen zu essen
    reservedAny: function (s) {
      return (s.quests.mama === 'food' || s.quests.mama === 'asked') && !KG.Family.has('mama', s) ? { n: KG.MAMA_FOOD, who: 'Mama' } : null;
    },
    // Edelstein im Angebot (nur am Markttag, jede Woche der erste, der fehlt). Nachfüll-Weg, teuer.
    GEM_PRICE: { smaragd: 8, rubin: 10, diamant: 14 },
    gemOffer: function (s) {
      var order = ['smaragd', 'rubin', 'diamant'];
      for (var i = 0; i < order.length; i++) if (!(s.gems && s.gems[order[i]])) return order[i];
      return null;
    },
    // Text für den geschlossenen Stand
    closedText: function (s) {
      var d = KG.Markt.nextDay(s) - s.day;
      return ['Der Marktstand ist heute zu.', 'Markt ist an Tag ' + KG.Markt.nextDay(s) + '.', d === 1 ? 'Das ist schon morgen!' : 'Das ist in ' + d + ' Tagen.'];
    }
  };

  // Liste: was möchte Piet verkaufen?
  function list(msg) {
    var sel = 0, picked = null, items = KG.FOOD_ORDER.filter(function (k) { return PRICE[k]; });
    var offer = KG.Markt.gemOffer(S()); if (offer) items = items.concat(['gem:' + offer]);
    UI.open({
      render: function (el) {
        var s = S();
        el.appendChild(UI.el('h1', null, 'Markt'));
        el.appendChild(UI.el('p', 'buch-sub', 'Münzen: ' + s.coins));
        var box = UI.el('div', 'opts');
        items.forEach(function (k, i) {
          var b = UI.el('button', 'opt gemrow' + (i === sel ? ' sel' : '')); b.type = 'button';
          if (k.indexOf('gem:') === 0) {
            var gd = KG.GEMS.filter(function (x) { return x.id === k.slice(4); })[0];
            b.appendChild(UI.img(KG.spr.icons['gem_' + gd.id], 'gem-img'));
            b.appendChild(UI.el('span', 'gem-name', 'Edelstein: ' + gd.name + ' (kaufen)'));
            b.appendChild(UI.el('span', 'gem-price', KG.Markt.GEM_PRICE[gd.id] + ' Münzen'));
          } else {
            b.appendChild(UI.el('span', 'gem-name', name(k, 2) + '  (du hast ' + stock(s, k) + ')'));
            b.appendChild(UI.el('span', 'gem-price', PRICE[k] + (PRICE[k] === 1 ? ' Münze' : ' Münzen') + ' pro Stück'));
          }
          b.addEventListener('pointerdown', function (e) { e.preventDefault(); sel = i; choose(); });
          box.appendChild(b);
        });
        el.appendChild(box);
        el.appendChild(UI.el('p', 'q-fb', msg || 'Was möchtest du verkaufen?'));
        el.appendChild(UI.button('Fertig', 'zu', function () { picked = null; UI.close(); }));
      },
      onNav: function (dx, dy) { sel = (sel + ((dx + dy) > 0 ? 1 : -1) + items.length) % items.length; msg = ''; UI.rerender(); },
      onAction: function () { choose(); },
      onBack: function () { UI.close(); },
      onClose: function () { if (picked) { var k = picked; setTimeout(function () { quantity(k); }, 0); } else if (!list.done) say(['Bis zum nächsten Markt!']); list.done = false; }
    });
    function choose() {
      var k = items[sel];
      if (k.indexOf('gem:') === 0) {   // Edelstein kaufen
        var id = k.slice(4), price = KG.Markt.GEM_PRICE[id], s0 = S();
        if (s0.coins < price) { msg = 'Dafür fehlen dir noch Münzen. Ein Stein kostet ' + price + '.'; UI.rerender(); return; }
        s0.coins -= price; s0.gems = s0.gems || {}; s0.gems[id] = true; G().updateHud(); G().saveNow();
        if (KG.Audio) KG.Audio.play('coin');
        msg = 'Der Stein gehört dir! Er kommt ins Museum.'; items = items.filter(function (x) { return x !== k; }); sel = 0; UI.rerender(); return;
      }
      if (stock(S(), k) <= 0) { msg = 'Davon hast du gerade nichts.'; UI.rerender(); return; }
      picked = k; UI.close();
    }
  }

  function quantity(item) {
    var s = S(), have = stock(s, item), nums = [1, 2, 3, 5].filter(function (n) { return n <= have; });
    var labels = nums.map(function (n) { return String(n); }).concat(['Zurück']);
    KG.Text.ask('maus', 'Wie viele ' + name(item, 2) + '? Eins kostet ' + PRICE[item] + (PRICE[item] === 1 ? ' Münze.' : ' Münzen.'), labels, function (i) {
      if (i >= nums.length) return list();
      warn(item, nums[i]);
    });
  }

  // Schildi warnt, wenn noch etwas gebraucht wird
  function warn(item, n) {
    var s = S(), have = stock(s, item), r = KG.Markt.reserved(s, item), ra = KG.Markt.reservedAny(s), who = null, need = 0, what = name(item, 2);
    if (r && have - n < r.n) { who = r.who; need = r.n; }
    else if (ra && s.fruits - n < ra.n) { who = ra.who; need = ra.n; what = 'Sachen zu essen'; }
    if (!who) return quiz(item, n);
    G().say([['schildi', 'Halt, Piet!'], ['schildi', 'Du brauchst noch ' + need + ' ' + what + ' für ' + who + '.'], ['schildi', 'Willst du wirklich verkaufen?']], function () {
      KG.Text.ask('schildi', 'Trotzdem verkaufen?', ['Nein, behalten', 'Ja, verkaufen'], function (k) { if (k === 1) quiz(item, n); else list(); });
    });
  }

  function quiz(item, n) {
    var p = PRICE[item], total = n * p, s = S();
    function pay(lines) {
      G().takeFruits(item, n); G().addCoins(total, true); s.flags.marktVerkauft = (s.flags.marktVerkauft || 0) + n; G().saveNow();
      say(lines.concat(['Hier sind ' + total + (total === 1 ? ' Münze.' : ' Münzen.')]), more);
    }
    if (n === 1) return pay(['1 ' + name(item, 1) + ' kostet ' + p + (p === 1 ? ' Münze.' : ' Münzen.')]);
    var plus = []; for (var i = 0; i < n; i++) plus.push(p);
    var opts = [total, total + 1, total > 1 ? total - 1 : total + 2];
    shuffle(opts);
    say([n + ' ' + name(item, 2) + ' zu ' + p + (p === 1 ? ' Münze.' : ' Münzen.'), 'Rechne: ' + plus.join(' + ') + ' (oder ' + n + ' · ' + p + ').'], function () {
      KG.Text.ask('maus', 'Wie viele Münzen sind das?', opts.map(String), function (k) {
        pay(opts[k] === total ? ['Genau! Du rechnest toll.'] : ['Fast! Es sind ' + total + ' Münzen.', plus.join(' + ') + ' = ' + total + '.']);
      });
    });
  }
  function more() {
    KG.Text.ask('maus', 'Noch etwas verkaufen?', ['Ja, noch etwas', 'Nein, danke'], function (k) { if (k === 0) list(); else say(['Danke, Piet! Bis zum nächsten Markt!']); });
  }

  KG.Npc.maus = function () {
    var s = S();
    if (!KG.Markt.isDay(s)) return say(KG.Markt.closedText(s));
    if (!s.flags.marktMet) {
      s.flags.marktMet = true; G().saveNow();
      return say(['Hallo Piet! Ich bin Frau Maus.', 'Alle 7 Tage ist hier Markt.', 'Ich kaufe Gemüse und Obst.', 'Manchmal habe ich auch einen Edelstein.', 'Ein Kürbis ist mehr wert als eine Möhre.', 'Behalt, was deine Freunde brauchen!'], function () { list(); });
    }
    say(['Willkommen auf dem Markt, Piet!'], function () { list(); });
  };
})();
