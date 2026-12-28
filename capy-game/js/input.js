/* Eingabe: Pfeiltasten + Leertaste (Mac) und Steuerkreuz + runder Knopf (iPad). */
(function () {
  'use strict';
  var KG = window.KG;

  var held = { up: false, down: false, left: false, right: false };
  var order = [];                 // zuletzt gedrückte Richtung steht hinten
  var actionPressed = false, menuPressed = false, bookPressed = false, mapPressed = false, todoPressed = false;
  var touchMode = false;
  // Pfeiltasten und W A S D (physische Tasten, deshalb auch mit deutscher Tastatur richtig)
  var keymap = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyA: 'left', KeyS: 'down', KeyD: 'right' };

  // Doppeltippen: dieselbe Richtung zweimal kurz hintereinander, beim zweiten Mal halten = schneller laufen,
  // bis Piet stehen bleibt oder die Richtung wechselt.
  var DOUBLE_MS = 300, lastTap = { d: null, t: 0 }, dashDir = null;
  function press(d) {
    if (!held[d]) {
      held[d] = true; order.push(d);
      var now = Date.now();
      dashDir = (lastTap.d === d && now - lastTap.t <= DOUBLE_MS) ? d : null;
      lastTap = { d: d, t: now };
    }
  }
  function release(d) {
    held[d] = false; var i = order.indexOf(d); if (i >= 0) order.splice(i, 1);
    if (!order.length || dashDir === d) dashDir = null;
  }
  function releaseAll() { ['up', 'down', 'left', 'right'].forEach(release); }

  function showTouch() {
    if (touchMode) return;
    touchMode = true; document.body.classList.add('touch');
  }

  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;   // Tastenkürzel des Browsers (z. B. Cmd+S) nicht stören
    if (keymap[e.code] || (e.key && e.key.indexOf('Arrow') === 0 ? keymap[e.key] : undefined)) {
      e.preventDefault();
      if (!e.repeat) press(keymap[e.code] || (e.key && e.key.indexOf('Arrow') === 0 ? keymap[e.key] : undefined));
    } else if (e.code === 'Space' || e.code === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) actionPressed = true;
    } else if (e.code === 'KeyB') {
      if (!e.repeat) bookPressed = true;
    } else if (e.code === 'KeyT') {
      if (!e.repeat) todoPressed = true;
    } else if (e.code === 'KeyK') {
      if (!e.repeat) mapPressed = true;
    } else if (e.code === 'Escape') {
      e.preventDefault(); if (!e.repeat) menuPressed = true;
    }
  });
  window.addEventListener('keyup', function (e) {
    var d = keymap[e.code] || (e.key && e.key.indexOf('Arrow') === 0 ? keymap[e.key] : undefined);
    if (d) { e.preventDefault(); release(d); }
  });
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', function () { if (document.hidden) releaseAll(); });

  function bindTouch() {
    var dpad = document.querySelectorAll('#dpad [data-dir]');
    Array.prototype.forEach.call(dpad, function (b) {
      var d = b.getAttribute('data-dir');
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); showTouch(); try { b.setPointerCapture(e.pointerId); } catch (x) { } press(d); b.classList.add('down'); });
      var up = function (e) { e.preventDefault(); release(d); b.classList.remove('down'); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    });
    var act = document.getElementById('btn-action');
    act.addEventListener('pointerdown', function (e) { e.preventDefault(); showTouch(); actionPressed = true; act.classList.add('down'); });
    var upA = function () { act.classList.remove('down'); };
    act.addEventListener('pointerup', upA); act.addEventListener('pointercancel', upA); act.addEventListener('pointerleave', upA);
    document.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') showTouch(); }, true);
    // Kein Zoomen / Markieren / Menü bei langem Drücken
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    if (/[?&]touch=1/.test(location.search) || (navigator.maxTouchPoints > 0 && /iPad|iPhone|Android/.test(navigator.userAgent)) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) showTouch();
  }

  KG.Input = {
    bind: bindTouch,
    // Laufrichtung als Vektor (-1..1)
    vector: function () {
      return { x: (held.right ? 1 : 0) - (held.left ? 1 : 0), y: (held.down ? 1 : 0) - (held.up ? 1 : 0) };
    },
    // Blickrichtung = zuletzt gedrückte gehaltene Taste (oder null)
    // Läuft Piet gerade schnell (Doppeltippen)?
    dash: function () { return !!dashDir && held[dashDir] && order[order.length - 1] === dashDir; },
    facing: function () { return order.length ? order[order.length - 1] : null; },
    takeAction: function () { var a = actionPressed; actionPressed = false; return a; },
    takeMenu: function () { var a = menuPressed; menuPressed = false; return a; },
    takeBook: function () { var a = bookPressed; bookPressed = false; return a; },
    takeTodo: function () { var a = todoPressed; todoPressed = false; return a; },
    takeMap: function () { var a = mapPressed; mapPressed = false; return a; },
    pressAction: function () { actionPressed = true; },
    isTouch: function () { return touchMode; },
    releaseAll: releaseAll,
    // für Tests
    _press: press, _release: release
  };
})();
