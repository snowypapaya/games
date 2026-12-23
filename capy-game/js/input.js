/* Eingabe: Pfeiltasten + Leertaste (Mac) und Steuerkreuz + runder Knopf (iPad). */
(function () {
  'use strict';
  var KG = window.KG;

  var held = { up: false, down: false, left: false, right: false };
  var order = [];                 // zuletzt gedrückte Richtung steht hinten
  var actionPressed = false, menuPressed = false, bookPressed = false, mapPressed = false, todoPressed = false;
  var touchMode = false;
  var keymap = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

  function press(d) { if (!held[d]) { held[d] = true; order.push(d); } }
  function release(d) { held[d] = false; var i = order.indexOf(d); if (i >= 0) order.splice(i, 1); }
  function releaseAll() { ['up', 'down', 'left', 'right'].forEach(release); }

  function showTouch() {
    if (touchMode) return;
    touchMode = true; document.body.classList.add('touch');
  }

  window.addEventListener('keydown', function (e) {
    if (keymap[e.code] || keymap[e.key]) {
      e.preventDefault();
      if (!e.repeat) press(keymap[e.code] || keymap[e.key]);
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
    var d = keymap[e.code] || keymap[e.key];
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
