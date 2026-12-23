/* Einfaches Fenster-System für Bildschirme über dem Spiel (Capy-Buch, Karte, Schule, Laden ...).
   Ein Fenster ist ein Objekt: { render(el), onNav(dx,dy), onAction(), onBack(), onClose() }.
   Bedienung: Pfeiltasten, Leertaste/Enter, Esc  -  oder Antippen. */
(function () {
  'use strict';
  var KG = window.KG, root, box, cur = null, lastV = { x: 0, y: 0 };

  function rerender() { if (!cur) return; box.innerHTML = ''; cur.render(box); }
  function open(screen) {
    cur = screen; root.style.display = 'flex'; document.body.classList.add('menu-open');
    KG.Input.releaseAll(); lastV = { x: 0, y: 0 }; rerender();
  }
  function close() {
    if (!cur) return;
    var s = cur; cur = null; root.style.display = 'none'; document.body.classList.remove('menu-open');
    if (s.onClose) s.onClose();
  }
  // wird jedes Bild aufgerufen, solange ein Fenster offen ist
  function update() {
    var I = KG.Input, v = I.vector();
    if ((v.x || v.y) && (v.x !== lastV.x || v.y !== lastV.y) && cur.onNav) cur.onNav(v.x, v.y);
    lastV = v;
    if (I.takeAction()) { if (cur.onAction) cur.onAction(); else close(); }
    if (cur && I.takeMenu()) { if (cur.onBack) cur.onBack(); else close(); }
  }

  KG.UI = {
    bind: function () { root = document.getElementById('ui'); box = document.getElementById('ui-box'); },
    open: open, close: close, rerender: rerender, update: update,
    active: function () { return !!cur; },
    // Hilfen zum Bauen von Fensterinhalt
    el: function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; },
    button: function (text, cls, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.className = cls || ''; b.textContent = text;
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fn(); });
      return b;
    },
    img: function (src, cls) { var i = document.createElement('img'); i.src = src; i.alt = ''; if (cls) i.className = cls; return i; }
  };
})();
