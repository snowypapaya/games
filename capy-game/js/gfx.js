/* Grafik: alle Bilder werden hier als Pixel-Art im Code gezeichnet.
   Später kann man einzelne Bilder durch fertige Bilddateien ersetzen,
   der Rest vom Spiel merkt davon nichts (alles läuft über KG.spr). */
(function () {
  'use strict';
  var KG = window.KG, P = KG.P, T = KG.T;

  function hex(c) {
    c = c.replace('#', '');
    return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)];
  }

  // ---- kleine Pixel-Zeichenfläche -------------------------------------------------
  function Pix(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  Pix.prototype = {
    set: function (x, y, c) {
      x = Math.floor(x); y = Math.floor(y);
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.d[y * this.w + x] = c;
    },
    get: function (x, y) { return this.d[y * this.w + x]; },
    rect: function (x, y, w, h, c) {
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, c);
    },
    ell: function (cx, cy, rx, ry, c) {
      var x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx), y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
        var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
    },
    line: function (x0, y0, x1, y1, c) {
      var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
      for (;;) {
        this.set(x0, y0, c);
        if (x0 === x1 && y0 === y1) break;
        var e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    },
    outline: function (c) {
      var o = this.d.slice(), w = this.w, h = this.h;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var i = y * w + x;
        if (o[i] === null) {
          if ((x > 0 && o[i - 1]) || (x < w - 1 && o[i + 1]) || (y > 0 && o[i - w]) || (y < h - 1 && o[i + w])) this.d[i] = c;
        }
      }
      return this;
    },
    // Bild aus Text-Zeilen: legend ordnet Buchstaben Farben zu
    map: function (rows, legend, ox, oy) {
      for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) {
        var ch = rows[y][x];
        if (legend[ch]) this.set((ox || 0) + x, (oy || 0) + y, legend[ch]);
      }
      return this;
    },
    toCanvas: function () {
      var cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
      var g = cv.getContext('2d'), im = g.createImageData(this.w, this.h);
      for (var i = 0; i < this.d.length; i++) {
        var c = this.d[i]; if (!c) continue;
        var rgb = hex(c); im.data[i * 4] = rgb[0]; im.data[i * 4 + 1] = rgb[1]; im.data[i * 4 + 2] = rgb[2]; im.data[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      return cv;
    }
  };
  KG.Pix = Pix;

  var spr = KG.spr = {};
  KG.mk = function (p, ax, ay) { return mk(p, ax, ay); };
  // Sprite = Bild + Ankerpunkt (ax, ay = Punkt, der auf den Boden-Mittelpunkt gesetzt wird)
  function mk(p, ax, ay) {
    return { c: p.toCanvas(), w: p.w, h: p.h, ax: ax === undefined ? (p.w >> 1) : ax, ay: ay === undefined ? p.h - 1 : ay };
  }
  KG.flipCanvas = function (cv) { return flipCanvas(cv); };
  function flipCanvas(cv) {
    var o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height;
    var g = o.getContext('2d'); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0); return o;
  }

  // ---- Bodenkacheln -----------------------------------------------------------------
  function grassTile(seed) {
    var r = KG.rng(seed), p = new Pix(16, 16), i, x, y;
    p.rect(0, 0, 16, 16, P.grass);
    for (i = 0; i < 6; i++) { x = (r() * 14) | 0; y = (r() * 15) | 0; p.set(x, y, P.grassSpot); p.set(x + 1, y, P.grassSpot); }
    for (i = 0; i < 3; i++) { x = (r() * 15) | 0; y = (r() * 15) | 0; p.set(x, y, P.grassLight); }
    return p.toCanvas();
  }
  function forestTile(seed) {
    var r = KG.rng(seed), p = new Pix(16, 16), i;
    p.rect(0, 0, 16, 16, P.forest0);
    for (i = 0; i < 8; i++) p.set((r() * 16) | 0, (r() * 16) | 0, '#2c4a2a');
    for (i = 0; i < 4; i++) p.set((r() * 16) | 0, (r() * 16) | 0, '#1c301c');
    return p.toCanvas();
  }
  function pathTile(seed) {
    var r = KG.rng(seed), p = new Pix(16, 16), i;
    p.rect(0, 0, 16, 16, P.sand);
    for (i = 0; i < 7; i++) p.set((r() * 16) | 0, (r() * 16) | 0, P.sandDark);
    for (i = 0; i < 6; i++) p.set((r() * 16) | 0, (r() * 16) | 0, P.sandLight);
    for (i = 0; i < 2; i++) { var x = (r() * 14) | 0, y = (r() * 14) | 0; p.set(x, y, P.stone); p.set(x + 1, y, P.stoneDark); }
    return p.toCanvas();
  }


  function cobbleTile(seed) {
    var r = KG.rng(seed), p = new Pix(16, 16), i;
    p.rect(0, 0, 16, 16, '#a09070');
    // Pflastersteine
    var rows = [[0, 5], [5, 5], [10, 6]];
    rows.forEach(function (row, ri) {
      var off = ri % 2 ? 4 : 0;
      for (var x = -off; x < 16; x += 8) {
        p.rect(Math.max(0, x), row[0], 1, row[1], '#7e6e50');
        p.rect(Math.max(0, x + 1), row[0] + 1, 6, 1, '#b4a484');
      }
      p.rect(0, row[0] + row[1] - 1, 16, 1, '#7e6e50');
    });
    for (i = 0; i < 5; i++) p.set((r() * 16) | 0, (r() * 16) | 0, '#8e7e60');
    return p.toCanvas();
  }
  function floorTile(seed) {
    var r = KG.rng(seed), p = new Pix(16, 16), i;
    p.rect(0, 0, 16, 16, '#a67c4a');
    p.rect(0, 7, 16, 1, '#8a6238'); p.rect(0, 15, 16, 1, '#8a6238');
    var o = (seed % 2) ? 4 : 10;
    p.rect(o, 0, 1, 8, '#8a6238'); p.rect((o + 7) % 16, 8, 1, 8, '#8a6238');
    for (i = 0; i < 6; i++) p.set((r() * 16) | 0, (r() * 16) | 0, '#b8905a');
    p.rect(0, 0, 16, 1, '#b8905a');
    return p.toCanvas();
  }
  function wallTile(row) {   // row 0 = oben, 1 = unten mit Holzsockel
    var p = new Pix(16, 16);
    p.rect(0, 0, 16, 16, '#d6c49a');
    p.rect(0, 0, 16, 1, '#e4d4ac');
    for (var x = 3; x < 16; x += 8) p.rect(x, 2, 1, 14, '#c8b588');
    if (row === 1) { p.rect(0, 9, 16, 7, '#8a6238'); p.rect(0, 9, 16, 1, '#a67c4a'); p.rect(0, 8, 16, 1, '#6b4a2a'); for (var y = 11; y < 16; y += 4) p.rect(0, y, 16, 1, '#6b4a2a'); }
    return p.toCanvas();
  }
  function beamTile() {
    var p = new Pix(16, 16);
    p.rect(0, 0, 16, 16, '#6b4a2a'); p.rect(0, 0, 16, 2, '#8a6238'); p.rect(0, 14, 16, 2, '#4a3320');
    for (var x = 2; x < 16; x += 5) p.rect(x, 3, 1, 10, '#5a3d22');
    return p.toCanvas();
  }
  function mudTile(seed) {
    var r = KG.rng(seed), p = new Pix(16, 16), i;
    p.rect(0, 0, 16, 16, '#5d5a3a');
    for (i = 0; i < 9; i++) { var x = (r() * 14) | 0, y = (r() * 15) | 0; p.set(x, y, '#4a4a2e'); p.set(x + 1, y, '#4a4a2e'); }
    for (i = 0; i < 5; i++) p.set((r() * 16) | 0, (r() * 16) | 0, '#6f6c48');
    for (i = 0; i < 3; i++) { var gx = (r() * 14) | 0, gy = (r() * 12) | 0; p.set(gx, gy + 2, P.forest2); p.set(gx + 1, gy + 1, P.grassLight); }
    return p.toCanvas();
  }

  // ---- Pflanzenbeet-Böden und Pflanzen ----------------------------------------------
  function soilTile(kind) {
    var p = new Pix(16, 16), i, r = KG.rng(kind === 'dug' ? 11 : kind === 'wet' ? 12 : 13);
    if (kind === 'untilled') {
      p.rect(0, 0, 16, 16, P.soilDry);
      for (i = 0; i < 14; i++) p.set((r() * 16) | 0, (r() * 16) | 0, P.soilDryDark);
      for (i = 0; i < 5; i++) { var x = (r() * 13) | 0, y = (r() * 12) | 0; p.set(x, y + 2, P.grass); p.set(x + 1, y + 1, P.grassLight); p.set(x + 1, y + 2, P.grass); p.set(x + 2, y + 2, P.grassSpot); }
      p.rect(0, 15, 16, 1, P.soilDryDark);
    } else if (kind === 'dug') {
      p.rect(0, 0, 16, 16, P.soil);
      for (var y2 = 2; y2 < 16; y2 += 4) { p.rect(0, y2, 16, 1, P.soilDark); p.rect(0, y2 + 1, 16, 1, P.soilLight); }
      for (i = 0; i < 4; i++) p.set((r() * 16) | 0, (r() * 16) | 0, P.soilLight);
    } else { // wet
      p.rect(0, 0, 16, 16, P.soilWet);
      for (var y3 = 2; y3 < 16; y3 += 4) { p.rect(0, y3, 16, 1, P.soilWetDark); p.rect(0, y3 + 1, 16, 1, P.soilWetLight); }
      p.set(3, 6, P.waterLight); p.set(10, 2, P.waterLight); p.set(12, 11, P.waterLight); p.set(6, 13, P.water);
    }
    return p.toCanvas();
  }

  // Pflanze: crop = Name, stage 0 Samen, 1 Keimling, 2 wächst, 3 reif
  function plantSprite(crop, stage) {
    var p = new Pix(16, 16), L = P.leaf, LD = P.leafDark, x;
    if (stage === 0) {
      [[4, 5], [9, 4], [6, 10], [11, 11], [3, 12]].forEach(function (a) { p.set(a[0], a[1], P.hay); p.set(a[0] + 1, a[1], P.hayDark); });
      return p.toCanvas();
    }
    if (stage === 1) {
      p.rect(7, 8, 2, 4, LD); p.ell(5.5, 7.5, 2.2, 1.4, L); p.ell(10.5, 7.5, 2.2, 1.4, L); p.set(7, 6, L);
      return p.outline('#2a3a20').toCanvas();
    }
    if (crop === 'karotte') {
      if (stage === 2) {
        p.line(8, 12, 4, 4, LD); p.line(8, 12, 8, 2, L); p.line(8, 12, 12, 4, LD); p.line(8, 12, 6, 3, L); p.line(8, 12, 10, 3, L);
      } else {
        p.line(8, 11, 4, 2, LD); p.line(8, 11, 8, 1, L); p.line(8, 11, 12, 2, LD); p.line(8, 11, 6, 2, L); p.line(8, 11, 10, 2, L);
        p.rect(6, 10, 5, 3, P.orange); p.rect(7, 13, 3, 1, P.orange); p.set(6, 10, '#f0a050'); p.set(7, 10, '#f0a050');
      }
    } else if (crop === 'kohl') {
      if (stage === 2) {
        p.ell(8, 10, 4.5, 3.5, P.cabbage); p.ell(8, 9, 2.5, 2, P.cabbageLight); p.line(5, 11, 11, 11, LD);
      } else {
        p.ell(8, 9, 7, 6, P.cabbage); p.ell(8, 8, 5, 4.2, P.cabbageLight);
        p.line(8, 4, 8, 12, '#6a9050'); p.line(5, 6, 8, 9, '#6a9050'); p.line(11, 6, 8, 9, '#6a9050');
        p.line(2, 11, 14, 11, '#6a9050');
      }
    } else if (crop === 'kuerbis') {
      if (stage === 2) {
        p.ell(5, 9, 3.4, 3, LD); p.ell(11, 9, 3.4, 3, L); p.ell(8, 11, 3, 2.4, LD); p.line(8, 11, 8, 6, LD);
      } else {
        p.ell(3.5, 5, 3, 2, L); p.ell(12.5, 5, 3, 2, L);
        p.ell(8, 10, 7, 5, P.orange); p.ell(8, 10, 3, 4.6, '#e89a42');
        p.line(4, 7, 4, 13, '#c0661c'); p.line(12, 7, 12, 13, '#c0661c'); p.rect(7, 4, 2, 3, LD);
      }
    } else { // erdbeere
      if (stage === 2) {
        p.ell(5, 9, 3, 2.4, L); p.ell(11, 9, 3, 2.4, L); p.ell(8, 7, 3, 2.6, LD); p.ell(8, 11, 3.6, 2.4, L);
      } else {
        p.ell(4.5, 8, 3.2, 2.6, L); p.ell(11.5, 8, 3.2, 2.6, L); p.ell(8, 6, 3.4, 2.8, LD); p.ell(8, 11, 4, 2.6, L);
        [[4, 10], [11, 10], [8, 12], [6, 7], [10, 7]].forEach(function (a) {
          p.rect(a[0] - 1, a[1] - 1, 3, 3, P.red); p.set(a[0] - 1, a[1] + 1, P.redDark); p.set(a[0], a[1] - 1, P.redLight);
        });
        x = 0;
      }
    }
    return p.outline('#2a3a20').toCanvas();
  }

  // ---- Wasser, Steg, Flussrand (direkt in den Boden-Zwischenspeicher gezeichnet) ----
  function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }

  function drawWater(g, ox, oy, tx, ty, frame, nb) {
    R(g, ox, oy, 16, 16, P.water);
    var r = KG.rng(KG.hash(tx, ty) + 7), i;
    for (i = 0; i < 3; i++) {
      var x = (r() * 12) | 0, y = 2 + ((r() * 12) | 0), sh = frame ? 2 : 0;
      R(g, ox + ((x + sh) % 12), oy + y, 4, 1, P.waterLight);
    }
    for (i = 0; i < 2; i++) {
      var x2 = (r() * 12) | 0, y2 = 2 + ((r() * 12) | 0), sh2 = frame ? 0 : 2;
      R(g, ox + ((x2 + sh2) % 12), oy + y2, 3, 1, P.waterDark);
    }
    // Ufer: dunkler Streifen am Rand zum Land
    if (nb.n) { R(g, ox, oy, 16, 1, '#8a7a4a'); R(g, ox, oy + 1, 16, 1, P.sand); R(g, ox, oy + 2, 16, 1, P.waterDark); }
    if (nb.s) { R(g, ox, oy + 15, 16, 1, '#8a7a4a'); R(g, ox, oy + 14, 16, 1, P.sand); R(g, ox, oy + 13, 16, 1, P.waterDark); }
    if (nb.w) { R(g, ox, oy, 1, 16, '#8a7a4a'); R(g, ox + 1, oy, 1, 16, P.sand); R(g, ox + 2, oy, 1, 16, P.waterDark); }
    if (nb.e) { R(g, ox + 15, oy, 1, 16, '#8a7a4a'); R(g, ox + 14, oy, 1, 16, P.sand); R(g, ox + 13, oy, 1, 16, P.waterDark); }
  }
  function drawPlank(g, ox, oy, tx, ty, top, bottom, endPost) {
    R(g, ox, oy, 16, 16, P.wood);
    for (var x = 0; x < 16; x += 4) { R(g, ox + x, oy, 1, 16, P.woodDark); R(g, ox + x + 1, oy + 1, 1, 14, P.woodLight); }
    if (top) { R(g, ox, oy, 16, 2, P.woodDark); R(g, ox, oy + 2, 16, 1, P.woodLight); }
    if (bottom) { R(g, ox, oy + 14, 16, 2, P.woodDark); }
    if (endPost) {
      R(g, ox, oy, 4, top ? 6 : 0, P.woodDeep);
      if (top) { R(g, ox, oy - 1, 4, 1, P.line); R(g, ox, oy, 4, 2, P.woodLight); R(g, ox, oy + 2, 4, 4, P.woodDark); }
      if (bottom) { R(g, ox, oy + 10, 4, 6, P.woodDark); R(g, ox, oy + 10, 4, 2, P.woodLight); R(g, ox, oy + 16, 4, 1, P.line); }
    }
  }
  function drawPath(g, ox, oy, variant, edge) {
    g.drawImage(variant, ox, oy);
    if (edge.n) R(g, ox, oy, 16, 1, P.sandDark);
    if (edge.s) R(g, ox, oy + 15, 16, 1, P.sandDark);
    if (edge.w) R(g, ox, oy, 1, 16, P.sandDark);
    if (edge.e) R(g, ox + 15, oy, 1, 16, P.sandDark);
  }

  // Baut den ganzen Boden einmal vor (2 Bilder: Wasser-Bewegung)
  function buildGround(world) {
    var W = world.W, H = world.H, out = [], f, tx, ty;
    var grass = [1, 2, 3, 4].map(function (s) { return grassTile(s * 101); });
    var forest = [1, 2, 3].map(function (s) { return forestTile(s * 77); });
    var paths = [1, 2, 3].map(function (s) { return pathTile(s * 55); });
    var cobble = [1, 2, 3].map(function (s) { return cobbleTile(s * 31); });
    var floors = [1, 2, 3, 4].map(function (s) { return floorTile(s); });
    var wall0 = wallTile(0), wall1 = wallTile(1), beam = beamTile();
    var mud = [1, 2, 3].map(function (s) { return mudTile(s * 19); });
    function ch(x, y) { var q = world.groundAt(x, y); return q === 's' ? 'w' : q; }
    for (f = 0; f < 2; f++) {
      var cv = document.createElement('canvas'); cv.width = W * T; cv.height = H * T;
      var g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      for (ty = 0; ty < H; ty++) for (tx = 0; tx < W; tx++) {
        var c = ch(tx, ty), ox = tx * T, oy = ty * T, h = KG.hash(tx, ty);
        if (c === 'F') g.drawImage(forest[h % 3], ox, oy);
        else if (c === 'w' || c === 'k') {
          var nb = { n: ch(tx, ty - 1) !== 'w' && ch(tx, ty - 1) !== 'k' && ch(tx, ty - 1) !== 'F', s: ch(tx, ty + 1) !== 'w' && ch(tx, ty + 1) !== 'k' && ch(tx, ty + 1) !== 'F',
                     w: ch(tx - 1, ty) !== 'w' && ch(tx - 1, ty) !== 'k' && ch(tx - 1, ty) !== 'F', e: ch(tx + 1, ty) !== 'w' && ch(tx + 1, ty) !== 'k' && ch(tx + 1, ty) !== 'F' };
          if (c === 'k') { nb = { n: false, s: false, w: false, e: false }; }
          drawWater(g, ox, oy, tx, ty, f, c === 'k' ? { n: false, s: false, w: false, e: false } : nb);
          if (c === 'k') {
            var top = ch(tx, ty - 1) !== 'k', bottom = ch(tx, ty + 1) !== 'k', endPost = ch(tx - 1, ty) === 'w';
            drawPlank(g, ox, oy, tx, ty, top, bottom, endPost);
          }
        } else if (c === 'p') {
          function isP(x, y) { var q = ch(x, y); return q === 'p' || q === 'k' || q === 'c'; }
          drawPath(g, ox, oy, paths[h % 3], { n: !isP(tx, ty - 1), s: !isP(tx, ty + 1), w: !isP(tx - 1, ty), e: !isP(tx + 1, ty) });
        } else if (c === 'c') {
          g.drawImage(cobble[h % 3], ox, oy);
          if (ch(tx, ty - 1) === 'g') R(g, ox, oy, 16, 1, '#7e6e50');
          if (ch(tx, ty + 1) === 'g') R(g, ox, oy + 15, 16, 1, '#7e6e50');
          if (ch(tx - 1, ty) === 'g') R(g, ox, oy, 1, 16, '#7e6e50');
          if (ch(tx + 1, ty) === 'g') R(g, ox + 15, oy, 1, 16, '#7e6e50');
        } else if (c === 'o') g.drawImage(floors[h % 4], ox, oy);
        else if (c === 'W') g.drawImage(ty === 0 ? wall0 : (ch(tx, ty + 1) === 'W' ? wall0 : wall1), ox, oy);
        else if (c === 'B') g.drawImage(beam, ox, oy);
        else if (c === 'm') g.drawImage(mud[h % 3], ox, oy);
        else g.drawImage(grass[h % 4], ox, oy);
      }
      // Blumen und Grasbüschel (nur Schmuck, nicht im Weg)
      world.decor.forEach(function (d) {
        var s = spr[d.kind]; if (!s) return;
        g.drawImage(s.c, Math.round(d.x - s.ax), Math.round(d.y - s.ay));
      });
      out.push(cv);
    }
    return out;
  }

  // ---- Zaun (mit Verbindungen) ------------------------------------------------------
  function fenceSprite(mask) { // 1 oben, 2 rechts, 4 unten, 8 links
    var p = new Pix(16, 20);
    var wood = P.woodLight, dark = P.woodDark;
    if (mask & 1) { p.rect(7, 0, 2, 9, wood); p.rect(7, 0, 1, 9, P.woodLight); p.rect(8, 0, 1, 9, dark); }
    if (mask & 4) { p.rect(7, 12, 2, 8, wood); p.rect(8, 12, 1, 8, dark); }
    if (mask & 2) { p.rect(8, 7, 8, 2, wood); p.rect(8, 10, 8, 2, wood); p.rect(8, 8, 8, 1, dark); p.rect(8, 11, 8, 1, dark); }
    if (mask & 8) { p.rect(0, 7, 8, 2, wood); p.rect(0, 10, 8, 2, wood); p.rect(0, 8, 8, 1, dark); p.rect(0, 11, 8, 1, dark); }
    // Pfosten
    p.rect(6, 4, 4, 14, wood); p.rect(9, 4, 1, 14, dark); p.rect(6, 4, 4, 2, P.sandLight); p.rect(6, 6, 1, 12, P.woodLight);
    p.rect(6, 17, 4, 1, dark);
    p.outline(P.line);
    return mk(p, 8, 19);
  }

  // ---- Bäume ------------------------------------------------------------------------
  function treeSprite(kind, withFruit) {
    var p = new Pix(38, 48), cols;
    if (kind === 'forest') cols = ['#1c301c', '#2b4528', '#3a5a30', '#4a6a3a'];
    else cols = ['#243d24', '#35502e', '#4a6a3a', '#5d7f48'];
    // Stamm
    p.rect(16, 32, 6, 14, P.woodDark); p.rect(16, 32, 2, 14, P.wood); p.rect(14, 43, 10, 3, P.woodDark); p.rect(14, 43, 3, 3, P.wood);
    // Krone
    p.ell(19, 19, 16.5, 15, cols[0]); p.ell(18, 17.5, 15, 13, cols[1]);
    p.ell(14, 13, 9.5, 7.5, cols[2]); p.ell(25, 15, 7.5, 6, cols[2]);
    p.ell(12, 10, 4.5, 3, cols[3]); p.ell(24, 12, 3, 2, cols[3]);
    p.set(8, 20, cols[0]); p.set(9, 20, cols[0]); p.set(28, 22, cols[0]); p.set(29, 22, cols[0]); p.rect(18, 26, 3, 1, cols[0]);
    if (withFruit) {
      var fc = withFruit;
      [[9, 19], [22, 11], [27, 20], [15, 25], [19, 18], [11, 12], [30, 14], [23, 26]].forEach(function (a) {
        p.rect(a[0], a[1], 3, 3, fc.c); p.set(a[0], a[1] + 2, fc.d); p.set(a[0] + 1, a[1] + 2, fc.d); p.set(a[0], a[1], fc.l);
      });
    }
    p.outline(P.line);
    return mk(p, 19, 46);
  }
  var FRUITS = {
    apfel: { c: P.red, d: P.redDark, l: P.redLight },
    birne: { c: '#d8c040', d: '#8a7a22', l: '#f0e090' },
    orange: { c: '#e8903a', d: '#a85a1a', l: '#f8c080' }
  };

  function bushSprite(berry) {
    var p = new Pix(20, 15);
    p.ell(10, 9, 9, 5.5, '#243d24'); p.ell(10, 8, 8.2, 4.8, '#35502e'); p.ell(7, 5.5, 4.5, 3, '#4a6a3a'); p.ell(13, 6.5, 3.5, 2.6, '#4a6a3a'); p.set(6, 4, '#5d7f48'); p.set(7, 4, '#5d7f48');
    if (berry) [[5, 8], [10, 10], [14, 7], [9, 6]].forEach(function (a) { p.rect(a[0], a[1], 2, 2, berry); p.set(a[0], a[1], '#ffffff55' && P.white); });
    p.outline(P.line); return mk(p, 10, 13);
  }
  function stoneSprite(big) {
    var p = new Pix(big ? 30 : 18, big ? 22 : 13), w = p.w, h = p.h;
    p.ell(w / 2, h * 0.58, w / 2 - 2, h * 0.38, P.stoneDark); p.ell(w / 2, h * 0.5, w / 2 - 2.8, h * 0.32, P.stone); p.ell(w * 0.4, h * 0.38, w * 0.2, h * 0.14, P.stoneLight);
    p.set(w - 7, h - 5, P.forest2); p.set(w - 6, h - 5, P.forest2); p.set(w - 8, h - 4, P.forest2);
    p.outline(P.line); return mk(p, w >> 1, h - 2);
  }
  function hayBaleSprite() {
    var p = new Pix(20, 16);
    p.rect(1, 3, 17, 11, P.hay); p.rect(1, 3, 17, 3, '#dcc060'); p.rect(1, 12, 17, 2, P.hayDark);
    p.rect(5, 3, 2, 11, P.woodDark); p.rect(12, 3, 2, 11, P.woodDark);
    [[3, 8], [9, 9], [15, 7], [8, 5], [16, 11]].forEach(function (a) { p.rect(a[0], a[1], 2, 1, P.hayDark); });
    p.outline(P.line); return mk(p, 10, 15);
  }
  function barrelSprite() {
    var p = new Pix(14, 17);
    p.ell(7, 5, 5.5, 3, P.woodLight); p.rect(1, 5, 12, 9, P.wood); p.ell(7, 14, 6, 2, P.wood);
    p.rect(1, 7, 12, 1, P.woodDeep); p.rect(1, 12, 12, 1, P.woodDeep); p.rect(3, 5, 1, 9, P.woodLight); p.rect(10, 5, 1, 9, P.woodDark);
    p.ell(7, 5, 3.8, 1.8, P.woodDark);
    p.outline(P.line); return mk(p, 7, 16);
  }
  function signSprite(icon) {
    var p = new Pix(18, 22), i;
    p.rect(8, 11, 3, 10, P.woodDark); p.rect(8, 11, 1, 10, P.wood);
    p.rect(1, 1, 16, 11, P.woodLight); p.rect(1, 1, 16, 1, P.sandLight); p.rect(1, 11, 16, 1, P.woodDark);
    p.rect(2, 2, 14, 9, '#c8aa7c');
    if (icon === 'karotte') { p.rect(7, 3, 5, 2, P.orange); p.rect(8, 5, 3, 2, P.orange); p.rect(9, 7, 1, 2, P.orange); p.rect(8, 2, 1, 1, P.leaf); p.rect(10, 2, 1, 1, P.leaf); p.rect(9, 1, 1, 2, P.leafDark); }
    else if (icon === 'kohl') { p.ell(9, 6.5, 4, 3.4, P.cabbage); p.line(9, 3, 9, 9, '#6a9050'); p.line(6, 6, 12, 6, '#6a9050'); }
    else if (icon === 'kuerbis') { p.ell(9, 6.5, 4.4, 3.2, P.orange); p.line(7, 4, 7, 9, '#c0661c'); p.line(11, 4, 11, 9, '#c0661c'); p.rect(9, 2, 1, 2, P.leafDark); }
    else if (icon === 'erdbeere') { p.rect(7, 4, 5, 4, P.red); p.rect(8, 8, 3, 1, P.red); p.rect(7, 3, 5, 1, P.leafDark); p.set(8, 5, P.yellow); p.set(10, 6, P.yellow); }
    else if (icon === 'stall') { p.rect(6, 6, 7, 4, P.woodDark); p.rect(5, 4, 9, 2, P.roof); p.rect(7, 3, 5, 1, P.roof); p.rect(9, 7, 2, 3, P.woodDeep); }
    else { p.rect(7, 4, 5, 2, P.orange); p.rect(8, 6, 3, 2, P.orange); p.rect(9, 8, 1, 1, P.orange); p.rect(9, 2, 1, 2, P.leafDark); p.rect(7, 2, 1, 2, P.leaf); p.rect(11, 2, 1, 2, P.leaf); }
    p.outline(P.line); return mk(p, 9, 21);
  }

  // ---- Blumen und Gras ---------------------------------------------------------------
  function flowerSprite(petal, center) {
    var p = new Pix(7, 9);
    p.rect(3, 4, 1, 5, P.forest2); p.set(2, 6, P.forest2); p.set(4, 7, P.forest2);
    p.rect(2, 1, 3, 3, petal); p.set(3, 0, petal); p.set(3, 4, petal); p.set(1, 2, petal); p.set(5, 2, petal); p.set(3, 2, center);
    return mk(p, 3, 8);
  }
  function tuftSprite(v) {
    var p = new Pix(9, 7), c1 = P.forest2, c2 = P.grassLight;
    if (v === 0) { p.line(4, 6, 1, 1, c1); p.line(4, 6, 4, 0, c2); p.line(4, 6, 7, 2, c1); p.line(4, 6, 2, 3, c2); }
    else { p.line(3, 6, 1, 2, c1); p.line(4, 6, 5, 1, c2); p.line(5, 6, 7, 3, c1); p.set(4, 3, c1); }
    return mk(p, 4, 6);
  }

  // ---- Überraschungen im Beet ---------------------------------------------------------
  function surpriseSprite(kind, frame) {
    var p = new Pix(14, 14);
    if (kind === 'marienkaefer') {
      p.ell(7, 8, 4.5, 4, P.red); p.rect(7, 4, 1, 8, P.line); p.ell(7, 4, 2, 1.6, P.line);
      p.set(5, 7, P.line); p.set(9, 7, P.line); p.set(5, 10, P.line); p.set(9, 10, P.line); p.set(5, 6, P.redLight);
    } else if (kind === 'schmetterling') {
      var up = frame ? 0 : 1;
      p.ell(4, 6 - up, 3.2, 3.6, P.blue); p.ell(10, 6 - up, 3.2, 3.6, P.blue); p.ell(4.5, 10, 2.2, 2, '#6a86b8'); p.ell(9.5, 10, 2.2, 2, '#6a86b8');
      p.rect(6, 4, 2, 8, P.line); p.set(5, 3, P.line); p.set(8, 3, P.line); p.set(4, 5 - up, P.white); p.set(10, 5 - up, P.white);
    } else if (kind === 'pilz') {
      p.rect(5, 8, 4, 5, P.white); p.rect(5, 12, 4, 1, '#c8c0a8'); p.ell(7, 6, 5.5, 4, P.red); p.rect(1, 7, 12, 1, P.red);
      p.set(4, 4, P.white); p.set(5, 4, P.white); p.set(8, 3, P.white); p.set(9, 6, P.white); p.set(6, 7, P.white);
    } else if (kind === 'schnecke') {
      p.rect(1, 10, 12, 3, '#c8aa7c'); p.rect(11, 8, 2, 3, '#c8aa7c'); p.set(12, 6, '#c8aa7c'); p.set(12, 7, '#c8aa7c');
      p.ell(6, 7, 4, 4, '#a2763a'); p.ell(6, 7, 2.4, 2.4, '#7a5230'); p.set(6, 7, '#a2763a'); p.set(12, 5, P.line);
    } else if (kind === 'sonnenblume') {
      p.rect(7, 7, 1, 7, P.forest2); p.rect(8, 10, 3, 1, P.forest2); p.rect(4, 11, 3, 1, P.forest2);
      p.ell(7, 5, 5, 4.5, P.yellow); p.ell(7, 5, 2.4, 2.2, P.woodDark);
    } else { // eichel
      p.ell(7, 9, 3.6, 4, P.wood); p.rect(4, 4, 7, 3, P.woodDeep); p.rect(7, 2, 1, 3, P.woodDeep); p.set(6, 9, P.woodLight);
    }
    p.outline(P.line); return mk(p, 7, 13);
  }

  // ---- Wassereimer (Piet trägt ihn auf dem Kopf) --------------------------------------
  function bucketSprite() {
    var p = new Pix(12, 11);
    p.rect(1, 3, 10, 7, P.wood); p.rect(1, 3, 10, 1, P.woodLight); p.rect(1, 5, 10, 1, P.woodDeep); p.rect(1, 8, 10, 1, P.woodDeep);
    p.rect(2, 2, 8, 1, P.water); p.rect(3, 2, 3, 1, P.waterLight);
    p.set(1, 1, P.line); p.set(10, 1, P.line); p.line(2, 1, 9, 1, P.woodDeep);
    p.outline(P.line); return mk(p, 6, 10);
  }

  // ---- Schildi -----------------------------------------------------------------------
  function schildiSprite() {
    var p = new Pix(16, 12), skin = '#a8b868';
    p.rect(3, 8, 2, 3, skin); p.rect(9, 8, 2, 3, skin); p.rect(0, 7, 2, 2, skin);
    p.ell(7, 6, 6.5, 4.6, '#35502e'); p.ell(7, 5, 5, 3.2, '#4a6a3a');
    p.rect(4, 6, 6, 1, '#35502e'); p.rect(7, 2, 1, 5, '#35502e'); p.set(5, 4, '#5d7f48'); p.set(9, 4, '#5d7f48');
    p.rect(11, 7, 2, 2, skin); p.ell(13, 6, 2.4, 2.4, skin); p.set(14, 5, P.eye); p.set(13, 5, P.eye === 0 ? 0 : skin);
    p.outline(P.line); return mk(p, 7, 11);
  }

  // ---- Piet, das Kapibara -------------------------------------------------------------
  var C = { b: P.capy, d: P.capyDark, l: P.capyLight, f: P.capyDeep };
  function pietSide(frame) {
    var p = new Pix(34, 26), bob = (frame === 1 || frame === 2) ? -1 : 0;
    var poses = {
      0: { nf: [19, 0], nh: [5, 0], ff: [15, 0], fh: [9, 0] },
      1: { nf: [21, 1], nh: [4, 0], ff: [14, 0], fh: [11, 1] },
      2: { nf: [18, 0], nh: [7, 1], ff: [17, 1], fh: [8, 0] }
    }[frame];
    function leg(k, col) {
      var x = poses[k][0], l = poses[k][1];
      p.rect(x, 15, 3, 7 - l, col); p.rect(x, 21 - l, 3, 1, C.f);
    }
    leg('ff', C.f); leg('fh', C.f);
    p.ell(13, 11.5 + bob, 11.5, 6.6, C.d); p.ell(13, 10.8 + bob, 11.2, 5.8, C.b);
    p.ell(12, 7.6 + bob, 7, 1.5, C.l);
    p.ell(24, 10 + bob, 6.5, 5.4, C.d); p.ell(24, 9.4 + bob, 6.3, 4.8, C.b);
    p.ell(28.2, 11.8 + bob, 4.4, 3.7, C.l); p.rect(31, 9 + bob, 2, 3, P.nose); p.rect(28, 14 + bob, 3, 1, C.d);
    p.ell(21.4, 4.4 + bob, 1.9, 1.9, C.d); p.set(21, 4 + bob, C.l);
    p.rect(26, 8 + bob, 2, 2, P.eye); p.set(26, 8 + bob, P.white);
    leg('nf', C.b); leg('nh', C.b);
    p.outline(P.line); return p.toCanvas();
  }
  function pietFront(frame, back) {
    var p = new Pix(26, 28), bob = frame ? -1 : 0, lf = frame === 1 ? 2 : 0, rf = frame === 2 ? 2 : 0;
    p.rect(5, 22 - lf, 5, 4, C.f); p.rect(16, 22 - rf, 5, 4, C.f);
    if (!back) {
      p.ell(13, 17 + bob, 10.5, 7.5, C.d); p.ell(13, 16.2 + bob, 10, 6.6, C.b);
      p.ell(13, 10.6 + bob, 8.2, 7, C.d); p.ell(13, 10 + bob, 8, 6.6, C.b); p.ell(13, 6 + bob, 5, 1.6, C.l);
      p.ell(6.2, 4.6 + bob, 2.2, 2.2, C.d); p.ell(19.8, 4.6 + bob, 2.2, 2.2, C.d); p.set(6, 4 + bob, C.l); p.set(19, 4 + bob, C.l);
      p.ell(13, 13 + bob, 5.6, 3.6, C.l); p.rect(10, 11 + bob, 6, 2, P.nose); p.set(11, 11 + bob, '#6a4a30'); p.set(14, 11 + bob, '#6a4a30'); p.rect(12, 15 + bob, 2, 1, P.nose);
      p.rect(7, 7 + bob, 2, 2, P.eye); p.rect(17, 7 + bob, 2, 2, P.eye); p.set(7, 7 + bob, P.white); p.set(17, 7 + bob, P.white);
    } else {
      p.ell(13, 16 + bob, 10.5, 8.5, C.d); p.ell(13, 15.2 + bob, 10, 7.5, C.b); p.ell(13, 12 + bob, 5.5, 3, C.l);
      p.ell(13, 8 + bob, 7.2, 5.8, C.d); p.ell(13, 7.6 + bob, 7, 5.4, C.b); p.ell(13, 5.2 + bob, 4, 1.4, C.l);
      p.ell(7.2, 3.6 + bob, 2.2, 2.2, C.d); p.ell(18.8, 3.6 + bob, 2.2, 2.2, C.d); p.set(7, 3 + bob, C.l); p.set(18, 3 + bob, C.l);
    }
    p.outline(P.line); return p.toCanvas();
  }
  // Fertig zusammengesetzte Bilder: spr.piet[richtung][bild][eimer 0/1]
  function composePiet() {
    var schildi = spr.schildi.c, bucket = spr.bucket.c;
    var side = [0, 1, 2].map(pietSide), front = [0, 1, 2].map(function (f) { return pietFront(f, false); }), back = [0, 1, 2].map(function (f) { return pietFront(f, true); });
    var out = { down: [], up: [], right: [], left: [] };
    function comp(base, ox, oy, sch, bk, bob, withBucket) {
      var cv = document.createElement('canvas'); cv.width = 48; cv.height = 40;
      var g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(base, ox, oy);
      g.drawImage(schildi, sch[0], sch[1] + bob);
      if (withBucket) g.drawImage(bucket, bk[0], bk[1] + bob);
      return cv;
    }
    for (var f = 0; f < 3; f++) {
      var bob = f ? -1 : 0;
      out.right[f] = [0, 1].map(function (b) { return comp(side[f], 9, 14, [14, 10], [28, 7], bob, b); });
      out.left[f] = out.right[f].map(flipCanvas);
      out.down[f] = [0, 1].map(function (b) { return comp(front[f], 11, 10, [24, 4], [12, 3], bob, b); });
      out.up[f] = [0, 1].map(function (b) { return comp(back[f], 11, 10, [17, 14], [18, 2], bob, b); });
    }
    return { frames: out, ax: 24, ay: 36 };
  }

  // ---- Stall -------------------------------------------------------------------------
  function stallSprite() {
    var p = new Pix(130, 98), ox = 1, oy = 1, x, y;
    function X(v) { return v + ox; } function Y(v) { return v + oy; }
    // Wand
    p.rect(X(8), Y(40), 112, 56, P.wood);
    for (x = 8; x < 120; x += 8) { p.rect(X(x), Y(40), 1, 56, P.woodDark); p.rect(X(x + 3), Y(52), 1, 34, P.woodLight); }
    // Steinsockel
    p.rect(X(6), Y(86), 116, 10, P.stone); p.rect(X(6), Y(86), 116, 1, P.stoneLight); p.rect(X(6), Y(91), 116, 1, P.stoneDark);
    for (x = 8; x < 120; x += 12) { p.rect(X(x), Y(87), 1, 4, P.stoneDark); p.rect(X(x + 6), Y(92), 1, 4, P.stoneDark); }
    // Tür (Kachel 3 und 4 von links)
    p.rect(X(44), Y(52), 40, 44, P.woodDark); p.rect(X(44), Y(52), 40, 2, P.woodLight);
    p.ell(X(64), Y(66), 16, 11, '#241a10'); p.rect(X(48), Y(66), 32, 30, '#241a10');
    p.rect(X(48), Y(88), 32, 8, P.hayDark);
    for (x = 49; x < 79; x += 4) { p.rect(X(x), Y(88 + (x % 3)), 2, 1, P.hay); p.rect(X(x + 1), Y(91), 2, 1, P.hay); }
    p.rect(X(44), Y(52), 3, 44, P.woodLight);
    // Fenster
    [18, 94].forEach(function (wx) {
      p.rect(X(wx - 2), Y(56), 20, 18, P.woodDark);
      p.rect(X(wx), Y(58), 16, 14, P.water); p.rect(X(wx + 7), Y(58), 2, 14, P.woodDark); p.rect(X(wx), Y(64), 16, 2, P.woodDark);
      p.rect(X(wx + 1), Y(59), 4, 1, P.waterLight); p.rect(X(wx + 10), Y(66), 4, 1, P.waterLight);
      p.rect(X(wx - 3), Y(74), 22, 5, P.woodDeep); p.rect(X(wx - 3), Y(74), 22, 1, P.wood);
      [[1, P.yellow], [5, P.pink], [9, P.white], [13, P.blue], [17, P.yellow]].forEach(function (a) { p.rect(X(wx - 1 + a[0]), Y(72), 2, 2, a[1]); p.set(X(wx - 1 + a[0]), Y(73), P.leaf); });
    });
    // Dach (Trapez)
    for (y = 4; y <= 46; y++) {
      var t = (y - 4) / 42, x0 = Math.round(14 - 12 * t), x1 = Math.round(114 + 12 * t);
      p.rect(X(x0), Y(y), x1 - x0 + 1, 1, P.roof);
      if ((y - 4) % 6 === 5) p.rect(X(x0), Y(y), x1 - x0 + 1, 1, P.roofDark);
      else { var row = Math.floor((y - 4) / 6); for (var sx = x0 + (row % 2) * 5; sx <= x1; sx += 10) p.rect(X(sx), Y(y), 1, 1, P.roofDark); }
      if (y < 7) p.rect(X(x0), Y(y), x1 - x0 + 1, 1, P.roofLight);
    }
    p.rect(X(0), Y(46), 128, 1, P.roofLight); p.rect(X(0), Y(47), 128, 2, P.roofDark);
    p.rect(X(8), Y(49), 112, 3, P.woodDeep);
    // Kleines Schild über der Tür
    p.rect(X(54), Y(40), 20, 10, P.woodLight); p.rect(X(54), Y(49), 20, 1, P.woodDark);
    p.ell(X(64), Y(45), 4, 3, P.capy); p.rect(X(61), Y(43), 1, 1, P.eye);
    p.outline(P.line);
    return mk(p, 65, 97);
  }

  // ---- Bildchen für Anzeige (HUD) -------------------------------------------------------
  function icon(name) {
    var p, L;
    if (name === 'heart') {
      p = new Pix(11, 10); L = { x: P.red, h: P.redLight };
      p.map(['.xx...xx.', 'xhxx.xxxx', 'xxxxxxxxx', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '...xxx...', '....x....'], L, 1, 1);
    } else if (name === 'fruit') {
      p = new Pix(12, 13); L = { x: P.red, h: P.redLight, g: P.leafDark, s: P.woodDark };
      p.map(['.....s.', '....sg..', '..xxsxx.', '.xxxxxxx', '.xhxxxxx', '.xxxxxxx', '.xxxxxxx', '..xxxxx.', '...x.x..'], L, 2, 2);
    } else if (name === 'water') {
      p = new Pix(11, 13); L = { x: P.water, h: P.waterLight };
      p.map(['....x....', '...xxx...', '...xxx...', '..xxxxx..', '.xxxxxxx.', '.xhxxxxx.', '.xhxxxxx.', '.xxxxxxx.', '..xxxxx..', '...xxx...'], L, 1, 1);
    } else if (name === 'schildi') {
      return spr.schildi.c.toDataURL();
    } else if (name === 'piet') {
      return pietFront(0, false).toDataURL();
    } else return '';
    p.outline(P.line);
    return p.toCanvas().toDataURL();
  }

  // ---- alles aufbauen ------------------------------------------------------------------
  function init() {
    spr.schildi = schildiSprite();
    spr.bucket = bucketSprite();
    spr.piet = composePiet();
    spr.stall = stallSprite();
    spr.treeFruit = {}; Object.keys(FRUITS).forEach(function (k) { spr.treeFruit[k] = treeSprite('fruit', FRUITS[k]); });
    spr.treeBare = treeSprite('fruit', null);
    spr.treeForest = treeSprite('forest', null);
    spr.bush = bushSprite(null);
    spr.bushBerry = bushSprite('#c0453a');
    spr.bushBlue = bushSprite('#5a7ac8');
    spr.stone = stoneSprite(false); spr.rock = stoneSprite(true);
    spr.hay = hayBaleSprite(); spr.barrel = barrelSprite();
    spr.sign = {}; ['karotte', 'kohl', 'kuerbis', 'erdbeere', 'stall', 'garten'].forEach(function (k) { spr.sign[k] = signSprite(k); });
    spr.fence = []; for (var m = 0; m < 16; m++) spr.fence[m] = fenceSprite(m);
    spr.flowerY = flowerSprite(P.yellow, '#b8862a'); spr.flowerW = flowerSprite(P.white, P.yellow); spr.flowerP = flowerSprite(P.pink, P.yellow);
    spr.flowerB = flowerSprite(P.blue, P.white); spr.flowerO = flowerSprite('#e0903a', P.yellow);
    spr.tuft0 = tuftSprite(0); spr.tuft1 = tuftSprite(1);
    spr.soil = { untilled: soilTile('untilled'), dug: soilTile('dug'), wet: soilTile('wet') };
    spr.crop = {};
    ['karotte', 'kohl', 'kuerbis', 'erdbeere'].forEach(function (c) { spr.crop[c] = [0, 1, 2, 3].map(function (s) { return plantSprite(c, s); }); });
    spr.surprise = {};
    ['marienkaefer', 'schmetterling', 'pilz', 'schnecke', 'sonnenblume', 'eichel'].forEach(function (k) { spr.surprise[k] = [surpriseSprite(k, 0), surpriseSprite(k, 1)]; });
    spr.icons = { heart: icon('heart'), fruit: icon('fruit'), water: icon('water'), schildi: icon('schildi'), piet: icon('piet') };
    if (KG.Gfx2) KG.Gfx2.init();
    if (KG.Gfx3) KG.Gfx3.init();
    if (KG.Gfx4) KG.Gfx4.init();
  }

  KG.Gfx = {
    init: init,
    buildGround: buildGround,
    FRUITS: FRUITS,
    drawSpr: function (g, s, x, y) { g.drawImage(s.c, Math.round(x - s.ax), Math.round(y - s.ay)); }
  };
})();
