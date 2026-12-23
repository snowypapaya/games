/* Speichern: im Browser (localStorage) und als Sicherungsdatei (JSON). */
(function () {
  'use strict';
  var KG = window.KG;

  function storageOk() {
    try { var k = '__t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; }
  }
  var ok = storageOk();

  function valid(s) {
    return s && typeof s === 'object' && s.v === KG.SAVE_VERSION && typeof s.day === 'number' &&
      Array.isArray(s.plots) && Array.isArray(s.trees) && s.pos && typeof s.pos.x === 'number';
  }

  KG.Save = {
    works: function () { return ok; },
    load: function () {
      if (!ok) return null;
      try {
        var raw = localStorage.getItem(KG.SAVE_KEY);
        if (!raw) return null;
        var s = JSON.parse(raw);
        return valid(s) ? s : null;
      } catch (e) { return null; }
    },
    save: function (state) {
      if (!ok) return false;
      try { localStorage.setItem(KG.SAVE_KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
    },
    clear: function () { if (ok) { try { localStorage.removeItem(KG.SAVE_KEY); } catch (e) { } } },
    // Sicherungsdatei zum Herunterladen
    exportFile: function (state) {
      var blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; var nm = (KG.Profile && KG.Profile.nameOf(KG.PLAYER_ID) || 'spieler').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-');
      a.download = 'kapibara-sicherung-' + nm + '-tag-' + state.day + '.json';
      document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
    },
    // Sicherungsdatei einlesen; cb(fehler, spielstand)
    importFile: function (file, cb) {
      var r = new FileReader();
      r.onload = function () {
        try {
          var s = JSON.parse(r.result);
          if (!valid(s)) return cb('Das ist keine Sicherungsdatei vom Kapibara-Spiel.');
          cb(null, s);
        } catch (e) { cb('Die Datei konnte nicht gelesen werden.'); }
      };
      r.onerror = function () { cb('Die Datei konnte nicht gelesen werden.'); };
      r.readAsText(file);
    },
    valid: valid
  };
})();
