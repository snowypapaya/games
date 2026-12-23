/* Spieler (Profile): jeder Spieler hat einen Namen und seinen eigenen Spielstand.
   Die Liste liegt im Browser (localStorage). Wird von der Startseite und vom Spiel benutzt. */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};
  var LIST_KEY = 'kapibara-spieler-liste-v1', LEGACY_KEY = 'kapibara-spiel-v1', SAVE_PREFIX = 'kapibara-spieler-';
  var memory = null;   // falls der Browser kein Speichern erlaubt

  function ls() { try { return window.localStorage; } catch (e) { return null; } }
  function read() {
    var s = ls(), d = null;
    try { d = JSON.parse(s.getItem(LIST_KEY)); } catch (e) { d = memory; }
    if (d && Array.isArray(d.players)) return d;
    // Erster Start: Piet bekommt den bisherigen Spielstand
    d = { players: [{ id: 'p1', name: 'Piet' }], last: 'p1', next: 2 };
    try { var old = s.getItem(LEGACY_KEY); if (old && !s.getItem(SAVE_PREFIX + 'p1')) s.setItem(SAVE_PREFIX + 'p1', old); } catch (e) { }
    write(d); return d;
  }
  function write(d) { memory = d; try { ls().setItem(LIST_KEY, JSON.stringify(d)); } catch (e) { } }

  KG.Profile = {
    list: function () { return read().players.slice(); },
    last: function () { return read().last; },
    get: function (id) { var p = read().players.filter(function (x) { return x.id === id; })[0]; return p || null; },
    nameOf: function (id) { var p = KG.Profile.get(id); return p ? p.name : ''; },
    setLast: function (id) { var d = read(); d.last = id; write(d); },
    add: function (name) {
      var d = read(), p = { id: 'p' + d.next, name: String(name).trim().slice(0, 12) };
      d.next++; d.players.push(p); d.last = p.id; write(d); return p;
    },
    remove: function (id) {
      var d = read(); d.players = d.players.filter(function (x) { return x.id !== id; });
      if (d.last === id) d.last = d.players.length ? d.players[0].id : null;
      write(d); try { ls().removeItem(SAVE_PREFIX + id); } catch (e) { }
    },
    hasSave: function (id) { try { return !!ls().getItem(SAVE_PREFIX + id); } catch (e) { return false; } },
    works: function () { try { ls().setItem('__t', '1'); ls().removeItem('__t'); return true; } catch (e) { return false; } }
  };
})();
