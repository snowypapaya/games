/* Ton: leise Effekte und ruhige Hintergrundmusik, alles per Web Audio im Code erzeugt (keine Dateien).
   Der Browser erlaubt Ton erst nach der ersten Taste oder dem ersten Tippen - dann startet alles.
   Einstellungen (Musik und Effekte getrennt: aus / leise / normal) merkt sich der Browser. */
(function () {
  'use strict';
  var KG = window.KG, KEY = 'kapibara-ton-v1';
  var LEVELS = [{ name: 'aus', v: 0 }, { name: 'leise', v: 0.5 }, { name: 'normal', v: 1 }];
  var set = { music: 1, sfx: 1 };          // Standard: leise
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o.music === 'number') { set.music = o.music; set.sfx = o.sfx; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} }

  var ctx = null, master, musicGain, sfxGain, musicBus, noiseBuf, started = false, timer = null, nextChord = 0, chordIx = 0, melIx = 2, lastStep = 0;
  var MUSIC_BASE = 0.2, SFX_BASE = 0.45;

  function init() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.connect(master);
    musicGain = ctx.createGain(); musicGain.connect(master);
    // Musik: weicher Filter + sanftes Echo (wie ein kleiner Raum)
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700; lp.Q.value = 0.3; lp.connect(musicGain);
    var d = ctx.createDelay(1.5); d.delayTime.value = 0.42; var fb = ctx.createGain(); fb.gain.value = 0.34; var dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 1200;
    d.connect(dl); dl.connect(fb); fb.connect(d); dl.connect(musicGain);
    musicBus = ctx.createGain(); musicBus.connect(lp); musicBus.connect(d);
    var len = ctx.sampleRate; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var ch = noiseBuf.getChannelData(0); for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    applyVol();
    return true;
  }
  function applyVol() {
    if (!ctx) return;
    var t = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(t); musicGain.gain.setTargetAtTime(MUSIC_BASE * LEVELS[set.music].v, t, 0.3);
    sfxGain.gain.cancelScheduledValues(t); sfxGain.gain.setTargetAtTime(SFX_BASE * LEVELS[set.sfx].v, t, 0.05);
  }

  // ---- Bausteine -------------------------------------------------------------------------------
  function tone(f, dur, o) {      // weicher Ton: sinus/dreieck, sanfter Anfang, langes Ausklingen
    o = o || {}; var t0 = ctx.currentTime + (o.at || 0), g = ctx.createGain(), os = ctx.createOscillator();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t0);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    var a = o.attack || 0.012, v = o.vol === undefined ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    os.connect(g); g.connect(o.bus || sfxGain); os.start(t0); os.stop(t0 + dur + 0.05);
  }
  function noise(dur, freq, o) {  // weiches Rauschen (Schritt, Wasser, Papier)
    o = o || {}; var t0 = ctx.currentTime + (o.at || 0), g = ctx.createGain(), s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(freq, t0); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + dur); f.Q.value = o.q || 0.7;
    var v = o.vol === undefined ? 0.2 : o.vol;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + (o.attack || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
  }
  var N = { C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5 };

  // ---- Effekte (alle kurz, leise, rund) --------------------------------------------------------
  var FX = {
    step: function () { noise(0.07, 420, { vol: 0.12 }); tone(110 + Math.random() * 20, 0.06, { vol: 0.08 }); },
    swim: function () { noise(0.22, 900, { to: 400, vol: 0.1, type: 'bandpass', q: 1.2 }); },
    tick: function () { tone(900, 0.04, { vol: 0.05 }); },
    dig: function () { noise(0.16, 700, { to: 250, vol: 0.28 }); tone(95, 0.12, { vol: 0.16, to: 60 }); },
    sow: function () { for (var i = 0; i < 4; i++) tone(1400 + i * 120, 0.03, { at: i * 0.05, vol: 0.05 }); noise(0.12, 1500, { vol: 0.07, type: 'bandpass' }); },
    water: function () { for (var i = 0; i < 5; i++) tone(500 + Math.random() * 500, 0.1, { at: i * 0.07, to: 900 + Math.random() * 400, vol: 0.09 }); noise(0.35, 2200, { vol: 0.05, type: 'bandpass' }); },
    splash: function () { noise(0.3, 1800, { to: 500, vol: 0.18, type: 'bandpass', q: 0.8 }); tone(300, 0.15, { to: 150, vol: 0.08 }); },
    harvest: function () { tone(520, 0.14, { vol: 0.18, to: 700 }); tone(1040, 0.2, { at: 0.09, vol: 0.1 }); },
    pick: function () { tone(N.E5, 0.2, { vol: 0.14 }); tone(N.A5, 0.3, { at: 0.08, vol: 0.12 }); tone(N.E6, 0.4, { at: 0.16, vol: 0.06 }); },
    coin: function () { tone(N.G5, 0.12, { type: 'triangle', vol: 0.16 }); tone(N.C6, 0.45, { at: 0.07, type: 'triangle', vol: 0.14 }); },
    card: function () { noise(0.18, 3000, { to: 1200, vol: 0.12, type: 'highpass' }); tone(N.E6, 0.5, { at: 0.1, vol: 0.08 }); tone(N.C6, 0.5, { at: 0.18, vol: 0.08 }); },
    door: function () { tone(150, 0.35, { type: 'triangle', to: 100, vol: 0.12 }); noise(0.3, 600, { to: 300, vol: 0.06 }); tone(80, 0.2, { at: 0.32, vol: 0.14, to: 55 }); },
    right: function () { tone(N.C5, 0.18, { vol: 0.16 }); tone(N.E5, 0.18, { at: 0.1, vol: 0.16 }); tone(N.G5, 0.4, { at: 0.2, vol: 0.16 }); },
    wrong: function () { tone(N.E4, 0.25, { type: 'triangle', vol: 0.12 }); tone(N.D4, 0.4, { at: 0.15, type: 'triangle', vol: 0.1 }); },
    sleep: function () { [N.A5, N.E5, N.C5, N.A4].forEach(function (f, i) { tone(f, 1.2, { at: i * 0.35, vol: 0.12, attack: 0.05 }); }); },
    happy: function () { [N.C5, N.E5, N.G5, N.C6].forEach(function (f, i) { tone(f, 0.5, { at: i * 0.11, vol: 0.12, type: 'triangle' }); }); }
  };

  // ---- Musik: langsam, pentatonisch, Akkorde als weiche Flächen, selten ein Glockenton ---------
  var CHORDS = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];   // Am F C G
  var PENT = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6];
  function pad(f, at, dur) {
    var t0 = at, g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = 'sine'; o2.type = 'triangle'; o1.frequency.value = f; o2.frequency.value = f * 1.003;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.1, t0 + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    o1.connect(g); o2.connect(g); g.connect(musicBus); o1.start(t0); o2.start(t0); o1.stop(t0 + dur + 0.1); o2.stop(t0 + dur + 0.1);
  }
  function bell(f, at) {
    var t0 = at, g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.01; g2.gain.value = 0.18;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.12, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(musicBus); o.start(t0); o2.start(t0); o.stop(t0 + 3.4); o2.stop(t0 + 3.4);
  }
  var CHORD_LEN = 9;
  function schedule() {
    if (!ctx || set.music === 0) return;
    while (nextChord < ctx.currentTime + 2) {
      var c = CHORDS[chordIx % CHORDS.length], t = nextChord;
      c.forEach(function (f) { pad(f, t, CHORD_LEN + 2); }); pad(c[0] / 2, t, CHORD_LEN + 2);
      // 3 bis 4 ruhige Glockentöne, kleine Schritte auf der Tonleiter, manchmal Pause
      var n = 3 + (Math.random() < 0.5 ? 1 : 0), at = t + 1.2 + Math.random();
      for (var i = 0; i < n; i++) {
        if (Math.random() < 0.82) { melIx = Math.max(0, Math.min(PENT.length - 1, melIx + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)])); bell(PENT[melIx], at); }
        at += 1.6 + Math.random() * 1.4;
      }
      chordIx++; nextChord += CHORD_LEN;
    }
  }
  function startMusic() { if (timer || !ctx) return; nextChord = ctx.currentTime + 0.3; schedule(); timer = setInterval(schedule, 500); }
  function stopMusic() { if (timer) { clearInterval(timer); timer = null; } }

  KG.Audio = {
    // beim ersten Tastendruck oder Tippen aufrufen
    start: function () {
      if (started) { if (ctx && ctx.state === 'suspended') ctx.resume(); return; }
      if (!init()) return; started = true; ctx.resume();
      if (set.music) startMusic();
    },
    play: function (name) {
      if (!ctx || !set.sfx || ctx.state !== 'running' || !FX[name]) return;
      try { FX[name](); } catch (e) {}
    },
    // Schritte: nur alle 0.3 s
    stepTick: function (dt, swim) {
      lastStep += dt; if (lastStep > (swim ? 0.55 : 0.3)) { lastStep = 0; KG.Audio.play(swim ? 'swim' : 'step'); }
    },
    state: function () { return ctx ? ctx.state + ':' + (timer ? 'music' : 'nomusic') : 'none'; },
    label: function (what) { return (what === 'music' ? 'Musik: ' : 'Effekte: ') + LEVELS[set[what]].name; },
    cycle: function (what) {
      set[what] = (set[what] + 1) % LEVELS.length; save(); applyVol();
      if (what === 'music') { if (set.music) startMusic(); else stopMusic(); }
      if (what === 'sfx') KG.Audio.play('coin');
    }
  };

  // Ton erst nach dem ersten Klick, Tippen oder Tastendruck starten (Browser-Regel, auch iPad)
  ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { window.addEventListener(ev, function () { KG.Audio.start(); }, { passive: true }); });
  document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
})();
