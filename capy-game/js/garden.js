/* Futtergarten: graben, säen, gießen, ernten. Und was nachts passiert.
   Beet-Zustand: { dug, crop, stage (0 Samen, 1 Keimling, 2 wächst, 3 reif), wet } */
(function () {
  'use strict';
  var KG = window.KG;

  var Garden = KG.Garden = {
    // Pflanzen als Daten: später leicht erweiterbar
    CROPS: {
      karotte: { name: 'Möhre', nightsPerStage: 1 },
      kohl: { name: 'Kohl', nightsPerStage: 1 },
      kuerbis: { name: 'Kürbis', nightsPerStage: 1 },
      erdbeere: { name: 'Erdbeere', nightsPerStage: 1 }
    },
    MAX_STAGE: 3,
    WATER_MAX: 24,   // reicht für alle 24 Beete: einmal am Tag auffüllen

    // Startzustand: in jeder Reihe sieht man alle Stufen (reif, wächst, Keimling, Samen, gegraben, ungegraben)
    newPlots: function () {
      var plots = [], W = KG.World, ri, c;
      for (ri = 0; ri < W.PLOT_ROWS.length; ri++) for (c = 0; c < W.PLOTS_PER_ROW; c++) {
        var crop = W.PLOT_ROWS[ri].crop, s = { dug: true, crop: crop, stage: 0, wet: false };
        if (c === 0) s.stage = 3;
        else if (c === 1) s.stage = 2;
        else if (c === 2) s.stage = 1;
        else if (c === 3) s.stage = 0;
        else if (c === 4) { s.crop = null; }
        else { s.dug = false; s.crop = null; }
        plots.push(s);
      }
      return plots;
    },

    // Schildi sagt dazu etwas. Gibt zurück, was passiert ist.
    plotAction: function (state, idx) {
      var p = state.plots[idx], W = KG.World.plots[idx];
      if (!p.dug) { p.dug = true; return 'dug'; }
      if (!p.crop) { p.crop = W.crop; p.stage = 0; p.wet = false; return 'sown'; }
      if (p.stage >= Garden.MAX_STAGE) {
        state.fruits++;
        state.fruitTypes[p.crop] = (state.fruitTypes[p.crop] || 0) + 1;
        p.crop = null; p.stage = 0; p.wet = false;
        return 'harvest';
      }
      if (p.wet) return 'alreadywet';
      if (state.water <= 0) return 'nowater';
      state.water--; p.wet = true; return 'watered';
    },

    // Über Nacht: nasse Beete wachsen eine Stufe, dann trocknen alle
    night: function (state) {
      state.plots.forEach(function (p) {
        if (p.crop && p.wet && p.stage < Garden.MAX_STAGE) {
          p.nights = (p.nights || 0) + 1;
          if (p.nights >= Garden.CROPS[p.crop].nightsPerStage) { p.stage++; p.nights = 0; }
        }
        p.wet = false;
      });
    },

    // Frei begehbare Stellen im Garten (für Überraschungen)
    freeSpots: function (state) {
      var W = KG.World, g = W.GARDEN, spots = [], x, y, used = {};
      state.surprises.forEach(function (s) { used[s.ty * W.W + s.tx] = true; });
      for (y = g.y0; y <= g.y1; y++) for (x = g.x0; x <= g.x1; x++) {
        if (W.plotAt(x, y) >= 0 || W.isSolid(x, y) || used[y * W.W + x]) continue;
        spots.push([x, y]);
      }
      return spots;
    }
  };
})();
