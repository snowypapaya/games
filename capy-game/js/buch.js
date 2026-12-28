/* Das Capy-Buch: Seiten für Familie, Freunde (und später Karten). Öffnen mit B oder dem Knopf "Buch". */
(function () {
  'use strict';
  var KG = window.KG, UI = KG.UI, current = 0;

  var pages = [
    {
      id: 'aufgaben', name: 'Aufgaben',
      render: function (el, state) { KG.Aufgaben.fill(el, state); }
    },
    {
      id: 'vorrat', name: 'Vorrat',
      render: function (el, state) {
        var total = 0, list = UI.el('div', 'vorrat');
        KG.FOOD_ORDER.forEach(function (k) {
          var n = state.fruitTypes[k] || 0; total += n;
          var row = UI.el('div', 'vrow' + (n ? '' : ' leer'));
          var im = UI.img(KG.spr.icons['food_' + k], 'vimg'); if (!n) im.className = 'vimg leer';
          row.appendChild(im);
          row.appendChild(UI.el('span', 'vname', KG.FOOD[k][1]));
          row.appendChild(UI.el('span', 'vnum', '× ' + n));
          list.appendChild(row);
        });
        el.appendChild(UI.el('p', 'buch-sub', 'Dein Vorrat: ' + total + ' Stück'));
        el.appendChild(list);
      }
    },
    {
      id: 'familie', name: 'Familie',
      render: function (el, state) {
        var n = state.familyFound.length;
        el.appendChild(UI.el('p', 'buch-sub', 'Familie: ' + n + ' von ' + KG.FAMILY_TOTAL + ' gefunden'));
        var grid = UI.el('div', 'grid3');
        KG.FAMILY_ORDER.forEach(function (id) {
          var found = state.familyFound.indexOf(id) >= 0, slot = UI.el('div', 'slot' + (found ? '' : ' leer'));
          var src = found && KG.spr.icons['fam_' + id] ? KG.spr.icons['fam_' + id] : KG.spr.icons.silhouette;
          slot.appendChild(UI.img(src, 'slot-img'));
          slot.appendChild(UI.el('div', 'slot-name', found ? KG.FAMILY[id].name : '?'));
          grid.appendChild(slot);
        });
        el.appendChild(grid);
      }
    },
    {
      id: 'freunde', name: 'Freunde',
      render: function (el, state) {
        var wishes = KG.Wishes(state), byId = {}, open = wishes.filter(function (w) { return w.open; });
        wishes.forEach(function (w) { byId[w.id] = w; });
        var box = UI.el('div', 'hintbox');
        box.appendChild(UI.el('div', 'friend-name', 'Offene Aufgaben'));
        if (open.length) open.forEach(function (w) { box.appendChild(UI.el('div', 'hint-line', w.name.split(' ')[0] + ': ' + w.text)); });
        else box.appendChild(UI.el('div', 'hint-line', 'Gerade nichts. Schau dich um!'));
        el.appendChild(box);
        KG.FRIEND_ORDER.forEach(function (id) {
          var F = KG.FRIENDS[id], st = state.friends[id], row = UI.el('div', 'friend');
          row.appendChild(UI.img(KG.spr.icons[id], 'friend-img'));
          var info = UI.el('div', 'friend-info');
          info.appendChild(UI.el('div', 'friend-name', F.name));
          info.appendChild(UI.el('div', 'friend-line', 'Mag gern: ' + F.food + '  -  Hobby: ' + F.hobby));
          if (state.flags.ladenOpen) info.appendChild(UI.el('div', 'friend-line', '★ Kartentausch: ab ' + KG.TRADE_HEARTS + ' Herzen' + (st.h >= KG.TRADE_HEARTS ? ' (geht!)' : '')));
          var hearts = UI.el('div', 'hearts');
          for (var i = 0; i < 3; i++) hearts.appendChild(UI.img(i < st.h ? KG.spr.icons.heart : KG.spr.icons.heartEmpty, 'heart'));
          info.appendChild(hearts);
          info.appendChild(UI.el('div', 'friend-line wish', 'Möchte: ' + byId[id].text));
          row.appendChild(info); el.appendChild(row);
        });
        KG.FAMILY_ORDER.forEach(function (id) {
          var w = byId[id]; if (!w) return;
          var row = UI.el('div', 'friend'); row.appendChild(UI.img(KG.spr.icons['fam_' + id], 'friend-img'));
          var info = UI.el('div', 'friend-info');
          info.appendChild(UI.el('div', 'friend-name', w.name));
          info.appendChild(UI.el('div', 'friend-line wish', 'Möchte: ' + w.text));
          row.appendChild(info); el.appendChild(row);
        });
      }
    }
  ];

  var Buch = KG.Buch = {
    pages: pages,
    open: function (id) {
      if (id) for (var i = 0; i < pages.length; i++) if (pages[i].id === id) current = i;
      if (current >= pages.length) current = 0;
      if (pages[current].show && !pages[current].show(KG.Game.state)) current = 0;
      UI.open({
        render: function (el) {
          var state = KG.Game.state;
          el.appendChild(UI.el('h1', null, 'Capy-Buch'));
          var tabs = UI.el('div', 'tabs');
          pages.forEach(function (p, i) { if (p.show && !p.show(state)) return; tabs.appendChild(UI.button(p.name, 'tab' + (i === current ? ' sel' : ''), function () { current = i; UI.rerender(); })); });
          el.appendChild(tabs);
          var body = UI.el('div', 'buch-body'); pages[current].render(body, state); el.appendChild(body);
          el.appendChild(UI.button('Zumachen', 'zu', function () { UI.close(); }));
        },
        onAction: function () { var pg = pages[current]; if (pg.action) { pg.action(KG.Game.state); UI.rerender(); } else UI.close(); },
        onNav: function (dx, dy) {
          if (dy) { var bb = document.querySelector('#ui-box .buch-body'); if (bb) bb.scrollTop += dy * 120; } if (dx) { var st = KG.Game.state, k = 0; do { current = (current + (dx > 0 ? 1 : pages.length - 1)) % pages.length; k++; } while (pages[current].show && !pages[current].show(st) && k < pages.length); UI.rerender(); } }
      });
    }
  };
})();
