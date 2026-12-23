/* Grundwerte: Kachelgröße, Farben, Zufall. Wird nach profile.js geladen. */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};

  var m = /[?&]spieler=([\w-]+)/.exec(location.search);
  KG.PLAYER_ID = m ? m[1] : 'p1';
  // Name des Spielers (so wie beim Anlegen eingegeben). Feste "Piet"-Texte im Spiel werden damit ersetzt.
  KG.playerName = function () { var n = KG.Profile && KG.Profile.nameOf ? KG.Profile.nameOf(KG.PLAYER_ID) : ''; return n || 'Piet'; };
  KG.pn = function (s) { var n = KG.playerName(); return typeof s === 'string' && n !== 'Piet' ? s.replace(/Piet/g, function () { return n; }) : s; };
  KG.SAVE_KEY = 'kapibara-spieler-' + KG.PLAYER_ID;   // jeder Spieler hat seinen eigenen Spielstand
  KG.T = 16;               // Kachelgröße in Pixeln (wird hochskaliert)
  KG.SAVE_VERSION = 1;
  KG.FAMILY_TOTAL = 9;

  // Farbpalette "Moos" (ruhig, erdig). Nur Früchte/Blumen leuchten ein bisschen.
  KG.P = {
    line: '#3b2a1a',
    grass: '#6f8a4f', grassSpot: '#667f48', grassLight: '#7f9a5a',
    forest0: '#243d24', forest1: '#35502e', forest2: '#4a6a3a', forest3: '#5d7f48',
    roof: '#8a4a38', roofDark: '#6e382a', roofLight: '#a05c46',
    wood: '#8a6238', woodDark: '#6b4a2a', woodLight: '#a67c4a', woodDeep: '#4a3320',
    water: '#4a7a96', waterDark: '#3d6a84', waterLight: '#6a9ab2',
    sand: '#b89868', sandDark: '#a2844f', sandLight: '#c8aa7c',
    stone: '#8a8a80', stoneDark: '#6e6e66', stoneLight: '#a4a49a',
    soilDry: '#7d6347', soilDryDark: '#6b5239',
    soil: '#5a4030', soilDark: '#463024', soilLight: '#6d4e38',
    soilWet: '#3e2c20', soilWetDark: '#2e2018', soilWetLight: '#4c382a',
    capy: '#9a6b3f', capyDark: '#7a5230', capyLight: '#b88a56', capyDeep: '#5e3f24',
    nose: '#3a2616', eye: '#1a120a', white: '#ece4d0',
    red: '#d8493a', redDark: '#8a2a22', redLight: '#f08a7a',
    orange: '#e0802a', yellow: '#e8c84a', pink: '#d4889a', blue: '#8aa6d8',
    leaf: '#8ab04a', leafDark: '#5a8a3a', cabbage: '#8ab070', cabbageLight: '#a8c88a',
    hay: '#c8aa4a', hayDark: '#a88a30'
  };
  // Zufall mit festem Startwert (damit die Welt immer gleich aussieht)
  KG.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  KG.hash = function (x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; };
  KG.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
})();
