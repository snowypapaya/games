/* Tag und Nacht: ein Spieltag dauert ein paar Minuten, dann wird es langsam dunkel.
   Nichts geht verloren und niemand muss ins Bett: es gibt nur sanfte Hinweise von Schildi.
   Die Zeit läuft nur draußen (Farm, Dorf, Sumpf). In Schule, Museum, Laden, Stall und Häusern steht sie still,
   auch wenn ein Text oder ein Fenster offen ist. */
(function () {
  'use strict';
  var KG = window.KG;

  var DAY_SECONDS = 600;   // so lange dauert ein Tag (10 Minuten), bis es ganz dunkel ist (hier ändern)
  var STOPS = [[0, [255, 255, 255]], [0.45, [255, 205, 160]], [1, [86, 100, 158]]];   // Farbe über der Welt: Tag, Abend, Nacht

  function outdoor(area) { return area === 'farm' || area === 'dorf' || area === 'sumpf' || area === 'steinbruch'; }
  function dark(s) { var c = s.clock || 0; return c <= 0.5 ? 0 : Math.min(1, (c - 0.5) / 0.4); }   // 0 = hell, 1 = ganz dunkel
  function tint(d) {
    for (var i = 1; i < STOPS.length; i++) {
      if (d <= STOPS[i][0]) {
        var a = STOPS[i - 1], b = STOPS[i], t = (d - a[0]) / (b[0] - a[0]);
        return [0, 1, 2].map(function (k) { return Math.round(a[1][k] + (b[1][k] - a[1][k]) * t); });
      }
    }
    return STOPS[STOPS.length - 1][1];
  }
  function glow(g, x, y, r, a) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,214,130,' + a + ')'); gr.addColorStop(1, 'rgba(255,214,130,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  KG.Tag = {
    DAY_SECONDS: DAY_SECONDS,
    outdoor: outdoor,
    dark: dark,
    phase: function (s) { var c = s.clock || 0; return c < 0.25 ? 'Morgen' : c < 0.55 ? 'Tag' : c < 0.8 ? 'Abend' : 'Nacht'; },
    label: function (s) { return 'Tag ' + s.day + ' · ' + KG.Tag.phase(s); },
    // Zeit weiterlaufen lassen (nur draußen). Gibt true zurück, wenn sich die Tageszeit-Anzeige ändert.
    tick: function (s, dt, area) {
      if (!outdoor(area)) return false;
      var before = KG.Tag.phase(s);
      s.clock = Math.min(1, (s.clock || 0) + dt / DAY_SECONDS);
      return KG.Tag.phase(s) !== before;
    },
    // Sanfte Hinweise, je einmal pro Tag. Gibt true zurück, wenn Schildi gerade spricht.
    idle: function (s, area, say) {
      if (!outdoor(area)) return false;
      var c = s.clock || 0, fl = s.flags;
      if (c >= 0.93 && fl.nachtHinweis2 !== s.day) {
        fl.nachtHinweis2 = s.day; fl.nachtHinweis1 = s.day;
        say([['schildi', 'Gääähn! Ich bin müde.'], ['schildi', 'Dein Bett steht im Stall.'], ['schildi', 'Morgen ist auch noch ein Tag!']]);
        return true;
      }
      if (c >= 0.62 && fl.nachtHinweis1 !== s.day) {
        fl.nachtHinweis1 = s.day;
        say([['schildi', 'Es wird dunkel, Piet.'], ['schildi', 'Bald ins Bett?'], ['schildi', 'Du darfst auch noch spielen.']]);
        return true;
      }
      return false;
    },
    // Über die Welt legen: Abendfarbe, kleine Lichter, Glühwürmchen. Nur draußen.
    draw: function (g, s, area, lw, lh, cam, objs, time) {
      var d = dark(s);
      if (!outdoor(area) || d < 0.02) return;
      var c = tint(d);
      g.save();
      g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; g.fillRect(0, 0, lw, lh);
      g.globalCompositeOperation = 'lighter';
      var a = Math.min(1, d * 1.2), i, o, x, y, flick;
      for (i = 0; i < objs.length; i++) {
        o = objs[i]; x = o.x - cam.x; y = o.y - cam.y;
        if (x < -40 || x > lw + 40 || y < -20 || y > lh + 60) continue;
        if (o.spr === 'lampe') glow(g, x, y - 20, 26, 0.34 * a);
        else if (o.kind === 'building') glow(g, x, y - 12, 34, 0.26 * a);
        else if (o.kind === 'stall') glow(g, x, y - 12, 42, 0.26 * a);
        else if (o.kind === 'deco' && o.spr && o.spr.indexOf('haus_') === 0) glow(g, x, y - 12, 26, 0.26 * a);
        else if (o.kind === 'deco' && (o.spr === 'brunnen' || o.spr === 'dekorstand')) glow(g, x, y - 14, 24, 0.14 * a);
      }
      // Glühwürmchen
      for (i = 0; i < 16; i++) {
        x = (KG.hash(i, 7) % 1000) / 1000 * lw + Math.sin(time * 0.7 + i) * 6; y = (KG.hash(i, 13) % 1000) / 1000 * lh + Math.cos(time * 0.9 + i * 2) * 5;
        flick = 0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.7);
        glow(g, x, y, 4, 0.55 * a * flick);
      }
      g.restore();
    }
  };
})();
