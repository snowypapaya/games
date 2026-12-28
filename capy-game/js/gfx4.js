/* Grafik für Etappe 4: Stall-Anbau, Museum (Vitrinen, Edelsteine), Sumpf (Schilf, Seerosen, Fundstücke),
   Herr Igel und die Familie (Mama, Opa, Schwester). */
(function () {
  'use strict';
  var KG = window.KG, P = KG.P, Pix = KG.Pix, tri = KG.tri;

  KG.GEMS = [
    { id: 'topas', desc: 'Gelb wie die Sonne', name: 'Topas', price: 2, c: '#e8a83a', l: '#f8d880', d: '#b0741c' },
    { id: 'amethyst', desc: 'Lila wie Trauben', name: 'Amethyst', price: 3, c: '#9a5ac0', l: '#c89ae0', d: '#6a3a90' },
    { id: 'saphir', desc: 'Blau wie das Wasser', name: 'Saphir', price: 4, c: '#3a6ac8', l: '#7aa0e8', d: '#24449a' },
    { id: 'smaragd', desc: 'Grün wie ein Blatt', name: 'Smaragd', price: 5, c: '#3aa86a', l: '#7ad8a0', d: '#207848' },
    { id: 'rubin', desc: 'Rot wie eine Erdbeere', name: 'Rubin', price: 5, c: '#d8304a', l: '#f07a8a', d: '#98202e' },
    { id: 'diamant', desc: 'Klar wie Eis', name: 'Diamant', price: 6, c: '#bfe4ee', l: '#ffffff', d: '#7ab4c8' }
  ];

  function gem(g, ay) {
    var p = new Pix(14, 14);
    tri(p, 1, 5, 13, 5, 7, 13, g.d); tri(p, 3, 5, 11, 5, 7, 11, g.c);
    p.rect(3, 1, 8, 4, g.c); p.rect(2, 3, 10, 3, g.c); p.rect(4, 1, 6, 1, g.l); p.rect(3, 2, 2, 2, g.l); p.set(5, 6, g.l); p.set(6, 7, g.l);
    p.line(7, 1, 5, 5, g.d); p.line(7, 1, 9, 5, g.d);
    p.outline(P.line); return KG.mk(p, 7, ay);
  }
  function vitrine() {
    var p = new Pix(16, 28);
    p.rect(1, 17, 14, 10, P.wood); p.rect(1, 17, 14, 2, P.woodLight); p.rect(1, 25, 14, 2, P.woodDark);
    p.rect(1, 1, 14, 17, P.woodDark); p.rect(2, 2, 12, 15, '#9ec0cc'); p.rect(3, 3, 3, 12, '#c8e0e8'); p.rect(2, 14, 12, 2, '#7a9aa8');
    p.outline(P.line); return KG.mk(p, 8, 27);
  }
  function pokalMini() {
    var src = KG.Gfx3.pokal(), cv = document.createElement('canvas'); cv.width = 14; cv.height = 16;
    var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, 14, 16);
    return { c: cv, w: 14, h: 16, ax: 7, ay: 25 };
  }
  function anbau() {
    var p = new Pix(52, 52), x;
    p.rect(2, 20, 48, 30, P.wood);
    for (x = 2; x < 50; x += 6) p.rect(x, 20, 1, 30, P.woodDark);
    for (var y = 24; y < 50; y += 6) p.rect(2, y, 48, 1, P.woodDark);
    tri(p, 0, 22, 52, 22, 26, 2, P.roof); p.rect(0, 20, 52, 4, P.roof); p.rect(0, 22, 52, 2, P.roofDark);
    tri(p, 6, 20, 46, 20, 26, 6, P.roofLight);
    p.rect(10, 28, 12, 10, P.woodDeep); p.rect(11, 29, 10, 8, '#1a120a'); p.rect(10, 28, 12, 1, P.woodLight);
    p.rect(30, 28, 12, 10, P.woodDark); p.rect(31, 29, 10, 8, P.water); p.rect(35, 29, 2, 8, P.woodDark); p.rect(31, 33, 10, 2, P.woodDark);
    p.rect(32, 30, 3, 1, P.waterLight);
    p.rect(8, 44, 8, 6, P.hay); p.rect(9, 45, 6, 1, P.hayDark);
    p.outline(P.line); return KG.mk(p, 26, 51);
  }
  function schilf() {
    var p = new Pix(18, 34), i, xs = [3, 7, 11, 15], hs = [26, 32, 28, 24];
    xs.forEach(function (x, k) {
      p.rect(x, 33 - hs[k], 1, hs[k], '#6a8a3a'); p.rect(x + 1, 33 - hs[k], 1, hs[k], '#4a6a2a');
      p.rect(x - 1, 33 - hs[k] - 6, 3, 8, '#8a5a30'); p.rect(x, 33 - hs[k] - 6, 1, 8, '#a87a48');
    });
    p.outline(P.line); return KG.mk(p, 9, 33);
  }
  function seerose() {
    var p = new Pix(16, 12);
    p.ell(8, 7, 7, 4.5, '#4a8a4a'); p.ell(8, 7, 5.5, 3.2, '#5aa05a'); p.rect(8, 7, 8, 1, P.water);
    p.ell(8, 5, 2.4, 2, '#f0c8d8'); p.set(8, 4, '#fff6e0'); p.set(7, 5, '#e8a0b8'); p.set(9, 5, '#e8a0b8');
    return KG.mk(p, 8, 8);
  }
  function pickups4() {
    var out = {}, p;
    p = new Pix(14, 12); p.ell(5, 6, 4, 3, '#3a7a5a'); p.ell(9, 7, 4, 3, '#4a9a6a'); p.line(2, 9, 6, 3, '#2a5a3a'); p.line(11, 10, 10, 3, '#2a5a3a');
    p.outline(P.line); out.alge = KG.mk(p, 7, 11);
    p = new Pix(12, 16); p.rect(4, 4, 1, 12, '#6a8a3a'); p.rect(7, 2, 1, 14, '#6a8a3a'); p.rect(3, 1, 3, 5, '#8a5a30'); p.rect(6, 0, 3, 5, '#a87a48');
    p.outline(P.line); out.schilf = KG.mk(p, 6, 15);
    p = new Pix(14, 12); p.ell(7, 8, 6, 3.4, '#4a8a4a'); p.ell(7, 5, 3.2, 3, '#f0c8d8'); p.ell(7, 5, 1.4, 1.4, '#fff6e0'); p.rect(3, 4, 2, 2, '#e8a0b8'); p.rect(9, 4, 2, 2, '#e8a0b8');
    p.outline(P.line); out.seerose = KG.mk(p, 7, 11);
    p = new Pix(16, 12); p.ell(8, 8, 6, 3.6, '#5aaa3a'); p.ell(8, 9, 4, 2, '#d8e8a0'); p.ell(4.5, 4, 2, 2, '#5aaa3a'); p.ell(11.5, 4, 2, 2, '#5aaa3a');
    p.rect(4, 3, 1, 1, P.eye); p.rect(11, 3, 1, 1, P.eye); p.rect(2, 10, 3, 1, '#3a7a2a'); p.rect(11, 10, 3, 1, '#3a7a2a');
    p.outline(P.line); out.frosch = KG.mk(p, 8, 11);
    p = new Pix(16, 14); p.rect(2, 3, 12, 4, P.red); p.rect(2, 3, 12, 1, P.redLight); p.rect(3, 7, 4, 6, P.red); p.rect(3, 9, 4, 1, '#fff6e0'); p.rect(2, 5, 12, 1, '#fff6e0');
    p.outline(P.line); out.schal = KG.mk(p, 8, 13);
    p = new Pix(16, 14); p.ell(8, 9, 7, 2.4, '#3a5a8a'); p.rect(4, 2, 8, 7, '#4a6a9a'); p.rect(4, 7, 8, 2, '#d8493a'); p.rect(5, 3, 2, 3, '#6a8aba');
    p.outline(P.line); out.hut = KG.mk(p, 8, 13);
    p = new Pix(16, 10); p.ell(4, 5, 3.4, 3, '#1a120a'); p.ell(12, 5, 3.4, 3, '#1a120a'); p.ell(4, 5, 2.2, 2, '#9ec0cc'); p.ell(12, 5, 2.2, 2, '#9ec0cc'); p.rect(7, 4, 2, 1, '#1a120a'); p.line(0, 4, 1, 3, '#1a120a'); p.line(15, 4, 14, 3, '#1a120a');
    p.outline(P.line); out.brille = KG.mk(p, 8, 9);
    p = new Pix(12, 12); p.ell(6, 6, 4.6, 4.6, '#f4efe6'); p.ell(6, 6, 3.4, 3.4, '#fffaf0'); p.set(4, 4, '#ffffff'); p.set(5, 4, '#ffffff'); p.set(8, 8, '#d8c8b8');
    p.outline('#7a9ab2'); out.perle1 = KG.mk(p, 6, 8); out.perle2 = out.perle1; out.perle3 = out.perle1;
    p = new Pix(12, 12); p.ell(6, 6, 3.4, 3.4, '#cfe8f4'); p.set(5, 5, '#ffffff'); p.rect(0, 5, 3, 1, '#ffffff'); p.rect(9, 5, 3, 1, '#ffffff'); p.rect(5, 0, 1, 3, '#ffffff'); p.rect(5, 9, 1, 3, '#ffffff');
    out.glitzer = KG.mk(p, 6, 8);
    return out;
  }
  function igel() {
    var p = new Pix(26, 28), sp = '#5a3e2a', sd = '#3a281c', sk = '#d8b890';
    p.ell(13, 17, 11, 9, sd); p.ell(13, 16, 10, 8, sp);
    for (var i = 0; i < 9; i++) { p.line(4 + i * 2, 14 - (i % 3), 3 + i * 2 - 2 + (i > 4 ? 4 : 0), 6 + (i % 2) * 2, sd); }
    p.ell(15, 20, 7, 6, sk); p.ell(18, 17, 4, 3, sk); p.rect(21, 17, 3, 2, P.nose);
    p.rect(17, 14, 2, 2, P.eye); p.set(17, 14, P.white); p.rect(16, 12, 4, 1, '#3a281c');
    p.rect(9, 25, 4, 2, sk); p.rect(16, 25, 4, 2, sk);
    p.ell(11, 21, 3, 2, '#2a5a8a'); p.rect(8, 19, 7, 2, '#2a5a8a');  // Weste
    p.outline(P.line); return KG.mk(p, 13, 27);
  }
  function wegSumpf() {
    var p = new Pix(30, 32), tx = KG.Pixfont.text;
    p.rect(13, 12, 4, 19, P.woodDark); p.rect(13, 12, 1, 19, P.wood);
    p.rect(1, 1, 28, 15, P.woodLight); p.rect(1, 1, 28, 1, P.sandLight); p.rect(1, 15, 28, 1, P.woodDark); p.rect(1, 1, 1, 15, P.wood);
    tx(p, 3, 10, 'SUMPF', P.woodDeep); p.rect(14, 3, 2, 3, P.woodDeep); tri(p, 11, 6, 19, 6, 15, 9, P.woodDeep);
    p.outline(P.line); return KG.mk(p, 15, 31);
  }
  function exhibits() {   // kleine Stücke in den Vitrinen (Anker so, dass sie im Glas stehen)
    var out = {}, p;
    p = new Pix(14, 14); [[3, 8], [8, 8], [5, 4]].forEach(function (c) { p.ell(c[0] + 1, c[1] + 1, 2.6, 2.6, '#f4efe6'); p.set(c[0], c[1], '#ffffff'); });
    p.outline('#7a9ab2'); out.perlen = KG.mk(p, 7, 23);
    p = new Pix(14, 14); p.rect(1, 1, 12, 11, P.woodDark); p.rect(2, 2, 10, 9, '#8ab070'); p.rect(2, 7, 10, 4, '#4a7a96'); p.ell(7, 5, 2, 2, '#e8c84a'); p.rect(4, 9, 6, 1, '#d8493a');
    p.outline(P.line); out.bild = KG.mk(p, 7, 23);
    p = new Pix(14, 14); p.ell(5, 8, 3.6, 3, '#e8d0c0'); p.ell(10, 9, 3, 2.6, '#d4a0a0'); p.line(5, 5, 5, 10, '#c0a090'); p.line(10, 7, 10, 11, '#b08080');
    p.outline(P.line); out.muschel = KG.mk(p, 7, 23);
    p = new Pix(14, 14); p.rect(3, 1, 3, 5, P.red); p.rect(8, 1, 3, 5, '#fff6e0'); p.ell(7, 9, 4, 4, P.yellow); p.ell(7, 9, 2.6, 2.6, '#f8e088'); p.set(6, 8, '#fff6c8');
    p.outline(P.line); out.medaille = KG.mk(p, 7, 23);
    return out;
  }
  // Kleines Familien-Häuschen (3 x 3 Kacheln), Dachfarbe je Familienmitglied
  function haus(roof) {
    var p = new Pix(48, 52), x, y, rl = roof, rd = '#6e382a';
    p.rect(3, 22, 42, 28, P.wood);
    for (x = 3; x < 45; x += 6) p.rect(x, 22, 1, 28, P.woodDark);
    for (y = 28; y < 50; y += 7) p.rect(3, y, 42, 1, P.woodDark);
    tri(p, 0, 24, 48, 24, 24, 3, rl); p.rect(0, 22, 48, 4, rl); p.rect(0, 25, 48, 2, rd);
    for (y = 8; y < 22; y += 4) p.rect(24 - (y - 3), y, 2 * (y - 3), 1, rd);
    p.rect(36, 4, 5, 10, P.stone); p.rect(35, 3, 7, 2, P.stoneLight);
    p.rect(19, 30, 10, 20, P.woodDeep); p.rect(20, 31, 8, 19, '#1a120a'); p.rect(19, 30, 10, 1, P.woodLight); p.rect(26, 41, 1, 2, P.yellow);
    p.rect(6, 31, 9, 8, P.woodDark); p.rect(7, 32, 7, 6, P.water); p.rect(10, 32, 1, 6, P.woodDark); p.rect(7, 35, 7, 1, P.woodDark); p.rect(8, 33, 2, 1, P.waterLight);
    p.rect(33, 31, 9, 8, P.woodDark); p.rect(34, 32, 7, 6, P.water); p.rect(37, 32, 1, 6, P.woodDark); p.rect(34, 35, 7, 1, P.woodDark);
    p.rect(4, 44, 8, 6, P.hay); p.rect(5, 45, 6, 1, P.hayDark);
    p.outline(P.line); return KG.mk(p, 24, 51);
  }
  function bett() {
    var p = new Pix(30, 24);
    p.rect(1, 8, 28, 14, P.woodDark); p.rect(2, 9, 26, 12, P.wood); p.rect(3, 10, 24, 8, '#c8aa4a'); p.rect(3, 10, 24, 2, '#e0c870');
    p.rect(3, 11, 8, 6, '#fff6e0'); p.rect(3, 11, 8, 1, '#ffffff'); p.rect(1, 2, 3, 20, P.woodDark); p.rect(26, 4, 3, 18, P.woodDark);
    p.outline(P.line); return KG.mk(p, 15, 23);
  }
  function sockel() {
    var p = new Pix(16, 10); p.ell(8, 6, 7, 3.4, '#8a6238'); p.ell(8, 5, 6, 2.6, '#c8a060'); p.ell(8, 5, 3.6, 1.6, '#e0c080');
    p.outline(P.line); return KG.mk(p, 8, 8);
  }
  KG.HOUSE_ROOF = { mama: '#c85a6a', opa: '#4a6a9a', schwester: '#4a8a5a', oma: '#9a6ab0', papa: '#b88a3a', bruder: '#d8803a', onkel: '#4a8a9a', tante: '#c87aa0', baby: '#e8c84a' };
  function biber() {
    var p = new Pix(28, 30), br = '#8a5a30', bd = '#6a4020', sk = '#d8b080';
    p.ell(20, 24, 7, 3.4, bd); p.rect(14, 22, 12, 2, bd);                                    // flacher Schwanz
    p.ell(11, 20, 8.5, 8, bd); p.ell(11, 19, 8, 7.4, br); p.ell(11, 22, 5, 5, sk);
    p.ell(11, 10, 7, 6.4, bd); p.ell(11, 9.6, 6.6, 6, br); p.ell(5, 5, 2.2, 2.2, bd); p.ell(17, 5, 2.2, 2.2, bd);
    p.ell(11, 13, 4.4, 3, sk); p.rect(10, 11, 3, 2, P.nose); p.rect(10, 14, 2, 3, P.white); p.rect(12, 14, 2, 3, P.white); p.rect(11, 14, 1, 3, '#b8a890');
    p.rect(7, 8, 2, 2, P.eye); p.rect(14, 8, 2, 2, P.eye); p.set(7, 8, P.white); p.set(14, 8, P.white);
    p.rect(4, 1, 14, 3, P.yellow); p.rect(6, -0, 10, 2, '#e8d070'); p.rect(3, 3, 16, 1, '#b8901a');                // Bauhelm
    p.rect(7, 27, 3, 2, bd); p.rect(13, 27, 3, 2, bd);
    p.outline(P.line); return KG.mk(p, 11, 29);
  }
  function maus() {
    var p = new Pix(28, 32), gr = '#a8a09a', gd = '#7e7670', pk = '#e0a8a8', w = '#ece4d0', ap = '#5a9a50', dk = '#2a2a26';
    p.rect(8, 28, 4, 3, dk); p.rect(15, 28, 4, 3, dk);
    p.ell(14, 22, 8, 7.4, gr); p.ell(14, 24, 6, 6, w); p.rect(9, 18, 10, 2, ap); p.rect(10, 20, 8, 8, ap); p.rect(12, 22, 4, 3, '#7ab870');   // Schürze
    p.ell(6, 10, 4.2, 4.2, gd); p.ell(22, 10, 4.2, 4.2, gd); p.ell(6, 10, 2.8, 2.8, pk); p.ell(22, 10, 2.8, 2.8, pk);
    p.ell(14, 13, 7.4, 6.6, gr); p.ell(14, 16, 4.2, 3.4, w);
    p.rect(9, 11, 2, 2, P.eye); p.rect(17, 11, 2, 2, P.eye); p.set(9, 11, P.white); p.set(17, 11, P.white);
    p.rect(13, 15, 2, 2, pk);
    p.rect(3, 6, 22, 2, P.hay); p.ell(14, 5, 6, 3.6, P.hay); p.rect(8, 4, 12, 2, '#d8493a');            // Strohhut mit Band
    p.outline(P.line); return KG.mk(p, 14, 31);
  }
  function murmel() {   // Herr Murmel, Chef vom Steinbruch: Murmeltier mit Bauhelm
    var p = new Pix(28, 30), br = '#a08060', bd = '#7a5e44', sk = '#e0c8a0';
    p.ell(11, 20, 8.5, 8, bd); p.ell(11, 19, 8, 7.4, br); p.ell(11, 22, 5, 5, sk);
    p.ell(11, 10, 7, 6.4, bd); p.ell(11, 9.6, 6.6, 6, br); p.ell(5, 5, 2, 2, bd); p.ell(17, 5, 2, 2, bd);
    p.ell(11, 13, 4.4, 3, sk); p.rect(10, 11, 3, 2, P.nose); p.rect(10, 14, 2, 2, P.white); p.rect(12, 14, 2, 2, P.white);
    p.rect(7, 8, 2, 2, P.eye); p.rect(14, 8, 2, 2, P.eye); p.set(7, 8, P.white); p.set(14, 8, P.white);
    p.rect(4, 1, 14, 3, '#e8a020'); p.rect(6, 0, 10, 2, '#f0c050'); p.rect(3, 3, 16, 1, '#a86a10'); p.rect(10, 0, 2, 2, P.white);
    p.rect(7, 27, 3, 2, bd); p.rect(13, 27, 3, 2, bd);
    p.rect(19, 18, 2, 9, P.woodDark); p.rect(17, 16, 6, 3, P.stoneDark);   // Hammer
    p.outline(P.line); return KG.mk(p, 11, 29);
  }
  function hoehleEingang() {
    var p = new Pix(64, 48), x;
    p.ell(32, 40, 31, 22, '#5e5e56'); p.ell(32, 38, 30, 20, '#7a7a70'); p.ell(26, 28, 14, 8, '#8a8a80');
    p.rect(1, 40, 62, 7, '#5e5e56');
    p.ell(32, 42, 11, 14, '#14101a'); p.rect(21, 42, 22, 6, '#14101a');
    p.ell(32, 42, 8, 11, '#1e1830');
    [[10, 24, '#9a5ac0'], [50, 22, '#3a6ac8'], [44, 32, '#7ad8a0'], [16, 34, '#e8a83a']].forEach(function (c) { p.rect(c[0], c[1], 3, 5, c[2]); p.rect(c[0] + 1, c[1] - 2, 1, 3, c[2]); p.set(c[0], c[1], '#ffffff'); });
    p.outline(P.line); return KG.mk(p, 32, 47);
  }
  function dekorstand() {
    var p = new Pix(68, 44), x;
    p.rect(4, 8, 2, 34, P.woodDark); p.rect(62, 8, 2, 34, P.woodDark);
    for (x = 2; x < 66; x += 8) { p.rect(x, 2, 4, 9, '#5a9a50'); p.rect(x + 4, 2, 4, 9, '#f0e8d0'); }
    p.rect(2, 10, 64, 2, '#3d6e38');
    p.rect(3, 24, 62, 16, P.wood); p.rect(3, 24, 62, 2, P.woodLight); p.rect(3, 38, 62, 2, P.woodDark);
    p.rect(10, 15, 7, 9, '#c8643a'); p.rect(9, 15, 9, 2, '#a84a2a'); p.ell(13, 13, 3, 2.4, '#6a9a4a');          // Blumentopf
    p.rect(25, 14, 6, 10, '#e8c84a'); p.rect(24, 13, 8, 2, P.woodDark); p.rect(27, 11, 2, 2, P.woodDark);      // Laterne
    p.ell(42, 20, 5, 4, '#d4889a'); p.ell(42, 19, 3.6, 2.6, '#e8a0b8');                                       // Kissen
    p.rect(51, 15, 6, 9, '#4a7a96'); p.rect(53, 12, 2, 3, '#4a7a96'); p.rect(52, 10, 4, 3, '#d8493a');       // Vase mit Blume
    p.outline(P.line); return KG.mk(p, 34, 42);
  }
  function dekorTeile() {
    var out = {}, p;
    p = new Pix(14, 14); p.rect(3, 6, 8, 7, '#c8643a'); p.rect(2, 6, 10, 2, '#a84a2a'); p.ell(7, 4, 4, 3, '#6a9a4a'); p.set(6, 3, '#d8493a'); p.set(8, 4, '#e8c84a'); p.outline(P.line); out.blumentopf = KG.mk(p, 7, 13);
    p = new Pix(14, 14); p.rect(4, 4, 6, 9, '#e8c84a'); p.rect(5, 5, 4, 3, '#fff6c8'); p.rect(3, 3, 8, 2, P.woodDark); p.rect(6, 0, 2, 3, P.woodDark); p.outline(P.line); out.laterne = KG.mk(p, 7, 13);
    p = new Pix(14, 14); p.ell(7, 8, 6, 4.4, '#d4889a'); p.ell(7, 7, 4.6, 3, '#e8a0b8'); p.set(4, 6, '#f8d0dc'); p.outline(P.line); out.kissen = KG.mk(p, 7, 12);
    p = new Pix(14, 14); p.rect(4, 6, 6, 7, '#4a7a96'); p.rect(6, 3, 2, 4, '#4a7a96'); p.rect(5, 0, 4, 4, '#d8493a'); p.set(6, 1, '#f08a7a'); p.outline(P.line); out.vase = KG.mk(p, 7, 13);
    p = new Pix(14, 14); p.rect(1, 1, 12, 11, P.woodDark); p.rect(2, 2, 10, 9, '#a8c8d8'); p.tri = null; p.ell(7, 8, 4, 2.4, '#6a9a4a'); p.rect(9, 3, 2, 2, '#e8c84a'); p.outline(P.line); out.bilderrahmen = KG.mk(p, 7, 13);
    p = new Pix(18, 14); p.rect(1, 5, 16, 8, P.woodDark); p.rect(2, 6, 14, 6, P.wood); p.rect(1, 3, 16, 3, P.woodLight); p.rect(1, 5, 16, 1, P.woodDark); p.rect(8, 7, 2, 3, P.yellow); p.outline(P.line); out.kiste = KG.mk(p, 9, 13);
    return out;
  }
  function capyFig(o) { var c = KG.Gfx3.capyBust(o); return { c: c, w: c.width, h: c.height, ax: 14, ay: c.height - 1 }; }

  var FUR = { hell: { b: '#c8a070', d: '#98703e', l: '#e0c090' }, grau: { b: '#9a9088', d: '#6e665e', l: '#b8b0a8' }, braun: { b: '#a8764a', d: '#7a5030', l: '#c89a6a' } };

  // Kleine Bilder für den Vorrat (Gemüse und Obst), 16 x 16
  function foodIcons() {
    var out = {}, p, L = P.line;
    p = new Pix(16, 16); p.tri = null;                               // Möhre
    for (var i = 0; i < 10; i++) p.rect(7 - Math.floor(i / 5) + (i > 6 ? 1 : 0), 4 + i, 4 - Math.floor(i / 3), 1, '#e8802a');
    p.rect(6, 4, 5, 2, '#e8802a'); p.rect(7, 7, 1, 1, '#c8641a'); p.rect(9, 9, 1, 1, '#c8641a');
    p.rect(6, 1, 1, 3, '#5a9a3a'); p.rect(8, 0, 1, 4, '#7ab84a'); p.rect(10, 1, 1, 3, '#5a9a3a');
    p.outline(L); out.karotte = p;
    p = new Pix(16, 16); p.ell(8, 9, 6.4, 6, '#6a9a4a'); p.ell(8, 8, 5.4, 5, '#8ab070'); p.ell(8, 8, 3.2, 3, '#a8c88a');   // Kohl
    p.rect(8, 4, 1, 8, '#6a9a4a'); p.rect(4, 8, 8, 1, '#6a9a4a'); p.set(6, 6, '#cfe4b8'); p.outline(L); out.kohl = p;
    p = new Pix(16, 16); p.ell(8, 9, 7, 5.6, '#c8641a'); p.ell(8, 9, 5, 5.6, '#e0802a'); p.ell(8, 9, 2.2, 5.6, '#e8982e');   // Kürbis
    p.rect(7, 2, 2, 3, '#5a7a2a'); p.rect(9, 3, 2, 1, '#5a9a3a'); p.set(5, 7, '#f4b860'); p.outline(L); out.kuerbis = p;
    p = new Pix(16, 16); p.ell(8, 9, 5.6, 5.8, '#d8302e'); p.rect(5, 12, 6, 2, '#d8302e');                                // Erdbeere
    [[6, 8], [9, 7], [7, 11], [10, 10], [8, 9]].forEach(function (c) { p.set(c[0], c[1], '#f8e088'); });
    p.rect(5, 3, 6, 2, '#5a9a3a'); p.rect(7, 2, 2, 2, '#7ab84a'); p.set(6, 6, '#f08a7a'); p.outline(L); out.erdbeere = p;
    p = new Pix(16, 16); p.ell(8, 9, 6, 5.6, '#d8392e'); p.ell(6, 8, 1.6, 1.6, '#f08a7a'); p.rect(8, 2, 1, 3, '#5a3a1a'); p.rect(9, 2, 3, 2, '#5a9a3a'); p.outline(L); out.apfel = p;   // Apfel
    p = new Pix(16, 16); p.ell(8, 11, 5.4, 4.6, '#c8c040'); p.ell(8, 6, 3.2, 4, '#c8c040'); p.ell(7, 10, 1.6, 1.6, '#e8e070');   // Birne
    p.rect(8, 1, 1, 3, '#5a3a1a'); p.rect(9, 1, 2, 2, '#5a9a3a'); p.outline(L); out.birne = p;
    p = new Pix(16, 16); p.ell(8, 9, 6, 5.8, '#f09a20'); p.ell(6, 7, 1.6, 1.4, '#f8c860'); p.rect(8, 2, 3, 2, '#5a9a3a'); p.set(8, 4, '#5a3a1a');   // Orange
    p.set(10, 11, '#d07a10'); p.set(5, 11, '#d07a10'); p.outline(L); out.orange = p;
    return out;
  }
  function init() {
    var spr = KG.spr;
    var fi = foodIcons(); Object.keys(fi).forEach(function (k) { spr.icons['food_' + k] = KG.mk(fi[k], 8, 15).c.toDataURL(); });
    spr.wegweiserSumpf = wegSumpf(); Object.keys(KG.HOUSE_ROOF).forEach(function (k) { spr['haus_' + k] = haus(KG.HOUSE_ROOF[k]); }); spr.bett = bett(); spr.sockel = sockel(); spr.anbau = anbau(); spr.vitrine = vitrine(); spr.schilf = schilf(); spr.seerose = seerose(); spr.pokalMini = pokalMini();
    KG.GEMS.forEach(function (g) { spr['gem_' + g.id] = gem(g, 23); (function () { var o = spr['gem_' + g.id], c = document.createElement('canvas'); c.width = o.c.width; c.height = o.c.height; var x = c.getContext('2d'); x.globalAlpha = 0.5; x.drawImage(o.c, 0, 0); spr['gemGhost_' + g.id] = { c: c, w: o.w, h: o.h, ax: o.ax, ay: o.ay }; })(); spr.icons['gem_' + g.id] = gem(g, 7).c.toDataURL(); });
    var pk = pickups4(); Object.keys(pk).forEach(function (k) { spr.pickup[k] = pk[k]; });
    KG.GEMS.forEach(function (g) { spr.pickup['gem_' + g.id] = spr.pickup.glitzer; });
    var dt = dekorTeile(); Object.keys(dt).forEach(function (k) { spr.pickup[k] = dt[k]; });
    spr.npc.maus = maus(); spr.icons.maus = spr.npc.maus.c.toDataURL(); KG.Text.addSpeaker('maus', { name: 'Frau Maus', cls: 'sp-npc', icon: 'maus' });
    spr.npc.murmel = murmel(); spr.icons.murmel = spr.npc.murmel.c.toDataURL(); KG.Text.addSpeaker('murmel', { name: 'Herr Murmel', cls: 'sp-npc', icon: 'murmel' });
    spr.hoehleEingang = hoehleEingang();
    spr.dekorstand = dekorstand(); spr.npc.biber = biber(); spr.icons.biber = spr.npc.biber.c.toDataURL();
    KG.Text.addSpeaker('biber', { name: 'Bruno Biber', cls: 'sp-npc', icon: 'biber' });
    var ex = exhibits(); Object.keys(ex).forEach(function (k) { spr['ex_' + k] = ex[k]; });
    spr.npc.igel = igel(); spr.icons.igel = spr.npc.igel.c.toDataURL();
    spr.npc.mama = capyFig({ fur: FUR.hell, ribbon: '#e87a9a' });
    spr.npc.opa = capyFig({ fur: FUR.grau, glasses: true });
    spr.npc.schwester = capyFig({ fur: FUR.braun, band: '#e87a9a', ribbon: '#fff6c8' });
    ['mama', 'opa', 'schwester'].forEach(function (id) { spr.icons['fam_' + id] = spr.npc[id].c.toDataURL(); });
    KG.Text.addSpeaker('igel', { name: 'Herr Igel', cls: 'sp-npc', icon: 'igel' });
    ['mama', 'opa', 'schwester'].forEach(function (id) { KG.Text.addSpeaker(id, { name: KG.FAMILY[id].name, cls: 'sp-npc', icon: 'fam_' + id }); });
  }
  KG.Gfx4 = { init: init };
})();
