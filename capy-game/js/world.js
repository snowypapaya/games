/* Die Welt: Verwaltung der Orte (Farm, Dorf, Räume ...).
   Jeder Ort steht als Daten in areas.js / rooms.js und wird hier geladen.
   Hier liegen: Boden-Karte, Dinge darauf, Kollision, Zonen zum Wechseln des Ortes. */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T;
  var SOLID_GROUND = { w: 1, F: 1, W: 1, B: 1 };   // Wasser, Wald, Wände

  var world = KG.World = {
    areaId: null, W: 1, H: 1, PX_W: 16, PX_H: 16, bg: '#243d24',
    ground: [], solid: [], objs: [], decor: [], inter: {}, occupied: {}, exits: [], zones: [],
    plots: [], plotIndex: {}, trees: [],
    spawn: { x: 0, y: 0, dir: 'down' },
    // Beet-Reihen der Farm: y-Kachel und Pflanze, 6 Beete pro Reihe
    PLOT_ROWS: [
      { y: 12, crop: 'karotte' }, { y: 14, crop: 'kohl' }, { y: 16, crop: 'kuerbis' }, { y: 18, crop: 'erdbeere' }
    ],
    PLOT_X0: 31, PLOTS_PER_ROW: 6,
    GARDEN: { x0: 30, x1: 37, y0: 11, y1: 20 },

    groundAt: function (x, y) {
      if (x < 0 || y < 0 || x >= world.W || y >= world.H) return 'F';
      return world.ground[y][x];
    },
    isSolid: function (tx, ty) {
      if (tx < 0 || ty < 0 || tx >= world.W || ty >= world.H) return true;
      return world.solid[ty * world.W + tx];
    },
    interactAt: function (tx, ty) { return world.inter[ty * world.W + tx] || null; },
    plotAt: function (tx, ty) { var i = world.plotIndex[ty * world.W + tx]; return i === undefined ? -1 : i; },

    // ---- Hilfen für die Orts-Beschreibungen ----
    setG: function (x, y, c) { if (x >= 0 && y >= 0 && x < world.W && y < world.H) world.ground[y][x] = c; },
    mark: function (x, y) { world.occupied[y * world.W + x] = true; },
    block: function (x, y) { world.solid[y * world.W + x] = true; world.occupied[y * world.W + x] = true; },
    add: function (o) { world.objs.push(o); return o; },
    setInter: function (x, y, it) { world.inter[y * world.W + x] = it; },
    // Zone zum Ortswechsel: Kacheln x0..x1, y0..y1 -> Ziel (to, x, y in Pixeln, dir)
    addExit: function (x0, y0, x1, y1, to, x, y, dir, cond) {
      world.exits.push({ x0: x0, y0: y0, x1: x1, y1: y1, to: to, x: x, y: y, dir: dir, cond: cond || null });
    },
    // Zone, in der etwas passiert (z. B. Verkäufer ruft "nicht hinter den Tresen"): Kacheln x0..x1, y0..y1, fn = was passieren soll
    addZone: function (x0, y0, x1, y1, fn) { world.zones.push({ x0: x0, y0: y0, x1: x1, y1: y1, fn: fn }); },
    zoneAt: function (tx, ty) {
      for (var i = 0; i < world.zones.length; i++) { var z = world.zones[i]; if (tx >= z.x0 && tx <= z.x1 && ty >= z.y0 && ty <= z.y1) return z; }
      return null;
    },
    exitAt: function (tx, ty, state) {
      for (var i = 0; i < world.exits.length; i++) {
        var e = world.exits[i];
        if (tx >= e.x0 && tx <= e.x1 && ty >= e.y0 && ty <= e.y1 && (!e.cond || e.cond(state))) return e;
      }
      return null;
    },
    // Ort laden. state = Spielstand (manche Dinge hängen davon ab, z. B. wer schon eingezogen ist)
    load: function (id, state) {
      var A = KG.Areas[id], x, y;
      world.areaId = id; world.W = A.W; world.H = A.H; world.PX_W = A.W * T; world.PX_H = A.H * T; world.bg = A.bg || '#243d24';
      world.ground = []; world.solid = new Array(A.W * A.H).fill(false);
      world.objs = []; world.decor = []; world.inter = {}; world.occupied = {}; world.exits = []; world.zones = [];
      world.plots = []; world.plotIndex = {}; world.trees = [];
      world.spawn = { x: A.W * T / 2, y: A.H * T / 2, dir: 'down' };
      for (y = 0; y < A.H; y++) {
        var row = [];
        for (x = 0; x < A.W; x++) row.push(A.base(x, y, A.W, A.H));
        world.ground.push(row);
      }
      A.build(world, state);
      for (y = 0; y < A.H; y++) for (x = 0; x < A.W; x++) if (SOLID_GROUND[world.ground[y][x]]) world.solid[y * A.W + x] = true;
      world.decor.sort(function (a, b) { return a.y - b.y; });
    }
  };
})();
