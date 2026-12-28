/* Das Spiel selbst: Start, Spielschleife, Kamera, Figur, Zeichnen, Aktionen, Menü. */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T, P = KG.P, World = KG.World, Garden = KG.Garden, Story = KG.Story, Text = KG.Text, Input = KG.Input, Save = KG.Save;

  var canvas, ctx, S = 3, lw = 320, lh = 180, sx = 1, sy = 1;
  var state, ground = [], time = 0, busy = false, menuOpen = false, menuMode = 'main', menuIndex = 0, menuMsg = '';
  var cam = { x: 0, y: 0 };
  var player = { x: 0, y: 0, dir: 'down', anim: 0, moving: false };
  var SPEED = 64;                     // Pixel pro Sekunde
  var DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var el = {};

  // ------------------------------------------------------------------ Spielstand
  // Leerer Spielstand (ohne Welt zu brauchen)
  function blankState() {
    var friends = {};
    KG.FRIEND_ORDER.forEach(function (id) { friends[id] = { h: 0, asked: false }; });
    return {
      v: KG.SAVE_VERSION, day: 1, fruits: 0, fruitTypes: {}, water: 0, coins: 0,
      area: 'farm', pos: { x: 21 * T, y: 13 * T + 4, dir: 'down' },
      plots: Garden.newPlots(), trees: KG.FRUIT_TREES.map(function () { return true; }),
      surprises: [], surpriseCount: 0, found: [], flags: {},
      friends: friends, items: {}, familyFound: [], visited: { farm: true }, quests: {},
      cards: {}, school: { good: {}, done: 0 }, pokal: false, gems: {}, museumOpen: false, deko: {}, clock: 0
    };
  }
  function newState() {
    var s = blankState();
    World.load('farm', s); addSurprise(s);
    return s;
  }
  function fixState(s) {   // fehlende Teile ergänzen (z. B. wenn später Neues dazukommt)
    var d = blankState();
    Object.keys(d).forEach(function (k) { if (s[k] === undefined) s[k] = d[k]; });
    KG.FRIEND_ORDER.forEach(function (id) { if (!s.friends[id]) s.friends[id] = { h: 0, asked: false }; });
    while (s.plots.length < d.plots.length) s.plots.push(d.plots[s.plots.length]);
    while (s.trees.length < d.trees.length) s.trees.push(true);
    if (!s.visited.farm) s.visited.farm = true;
    // Alte Spielstände: die Ruhetage bei Mama, Opa und Sina gibt es nicht mehr
    var q = s.quests, fl = s.flags;
    if (q.mama === 'rest') q.mama = 'search';
    if (q.opa === 'rest') q.opa = 'perlen';
    if (q.schwester === 'rest') { q.schwester = 'raetsel'; q.sinaR = 0; }
    // Alte Spielstände mit Münzen: Erklärung und Kartenladen sind schon da
    if (!fl.storyV2) {   // nur einmal, beim ersten Laden nach dem Umbau
      fl.storyV2 = true;
      if (fl.ladenMet || fl.coinsSeen || s.coins > 0 || (s.school && s.school.done > 0)) { fl.muenzenErklaert = true; fl.ladenOpen = true; }
    }
    if (typeof s.clock !== 'number') s.clock = 0;
    return s;
  }
  function addSurprise(s) {
    if (s.surprises.length >= 8) return null;
    var spots = Garden.freeSpots(s); if (!spots.length) return null;
    var def = Story.SURPRISES[s.surpriseCount % Story.SURPRISES.length];
    var r = KG.rng(s.day * 131 + s.surpriseCount * 17 + 5)();
    var sp = spots[Math.floor(r * spots.length)];
    s.surprises.push({ id: def.id, tx: sp[0], ty: sp[1] });
    s.surpriseCount++;
    return def;
  }
  function saveNow() {
    state.pos = { x: Math.round(player.x), y: Math.round(player.y), dir: player.dir };
    state.area = World.areaId || state.area;
    Save.save(state);
  }
  function applyState(s) {
    state = fixState(s);
    if (!KG.Areas[state.area]) { state.area = 'farm'; state.pos = { x: 21 * T, y: 13 * T + 4, dir: 'down' }; }
    World.load(state.area, state); ensureGround(state.area);
    player.x = state.pos.x; player.y = state.pos.y; player.dir = state.pos.dir || 'down'; player.anim = 0; player.moving = false;
    updateHud();
  }

  // ------------------------------------------------------------------ Anzeige oben
  // Tageszeit als Symbol (Sonne, Abendsonne, Mond), kleine SVG-Bilder
  function svg(body) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' + body + '</svg>'); }
  var RAYS = [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<rect x="14.5" y="1.5" width="3" height="6" rx="1.5" fill="#f4c43a" transform="rotate(' + a + ' 16 16)"/>'; }).join('');
  var DAYIC = {
    Morgen: svg(RAYS + '<circle cx="16" cy="16" r="7" fill="#ffd95a" stroke="#c8962a" stroke-width="1.5"/>'),
    Tag: svg(RAYS + '<circle cx="16" cy="16" r="7" fill="#ffd95a" stroke="#c8962a" stroke-width="1.5"/>'),
    Abend: svg('<circle cx="16" cy="20" r="8" fill="#f08a3a" stroke="#b8501e" stroke-width="1.5"/><rect x="0" y="20" width="32" height="12" fill="#3b2a3a"/><rect x="2" y="21" width="28" height="2.5" rx="1.2" fill="#f4b46a"/><rect x="6" y="26" width="20" height="2.5" rx="1.2" fill="#f08a3a"/>'),
    Nacht: svg('<path d="M21 4a12 12 0 1 0 7 20A10 10 0 0 1 21 4z" fill="#f4eac0" stroke="#b8a860" stroke-width="1.5"/><circle cx="26" cy="7" r="1.3" fill="#f4eac0"/><circle cx="29" cy="14" r="1" fill="#f4eac0"/>')
  };
  function updateHud() {
    el.family.textContent = 'Familie: ' + state.familyFound.length + ' von ' + KG.FAMILY_TOTAL;
    el.coinsText.textContent = String(state.coins);
    el.coinsChip.style.display = (state.coins > 0 || state.flags.coinsSeen) ? 'flex' : 'none';
    el.fruit.textContent = '';
    var any = false;
    KG.FOOD_ORDER.forEach(function (k) {
      var n = state.fruitTypes[k] || 0; if (!n) return; any = true;
      var c = document.createElement('span'); c.className = 'vchip';
      var im = document.createElement('img'); im.src = KG.spr.icons['food_' + k]; im.alt = KG.FOOD[k][1]; c.appendChild(im);
      c.appendChild(document.createTextNode(String(n))); el.fruit.appendChild(c);
    });
    if (!any) el.fruit.textContent = 'Vorrat: leer';
    if (KG.Ziel) KG.Ziel.refresh(state);
    var ph = KG.Tag ? KG.Tag.phase(state) : 'Tag';
    drawDayClock();
    el.waterText.textContent = String(state.water);
    el.waterChip.style.display = state.water > 0 ? 'flex' : 'none';
  }
  // Uhr oben: zeigt die Tageszeit (Zeiger + Zahl); der farbige Rand zeigt, wann es Abend und dunkel wird
  var lastClockMin = -1;
  function drawDayClock() {
    var mins = KG.Gfx3.dayMinutes(state.clock || 0), ph = KG.Tag ? KG.Tag.phase(state) : 'Tag';
    lastClockMin = mins;
    el.dayImg.src = KG.Gfx3.dayClock(state.clock || 0);
    var hh = Math.floor(mins / 60), mm = mins % 60, t = hh + ':' + (mm < 10 ? '0' : '') + mm;
    el.dayImg.alt = el.dayImg.title = 'Tag ' + state.day + ' · ' + t + ' Uhr · ' + ph;
    if (el.dayText) el.dayText.textContent = 'Tag ' + state.day + ' · ' + t;
  }
  var toastTimer = null;
  function toast(text) {
    el.toast.textContent = text; el.toast.className = 'show';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.toast.className = ''; }, 1600);
  }

  // ------------------------------------------------------------------ Texte
  function sayLines(pairs, done) {
    if (!pairs.length) { if (done) done(); return; }
    var first = pairs[0], rest = pairs.slice(1);
    Text.say(first[0], [first[1]], function () { sayLines(rest, done); });
  }
  function schildi(lines, done) { sayLines(lines.map(function (t) { return ['schildi', t]; }), done); }
  // Tipp nur beim ersten Mal; sonst nichts (oder 'then')
  function hint(key, then) {
    if (state.flags[key]) { if (then) then(); return false; }
    state.flags[key] = true;
    schildi(Story.HINTS[key], function () {
      if (then) then();
      else if ((key === 'water' || key === 'harvest' || key === 'tree') && !state.flags.sleephint) hint('sleephint');
    });
    return true;
  }

  // ------------------------------------------------------------------ Ziele und Aktionen
  function surpriseAt(tx, ty) {
    for (var i = 0; i < state.surprises.length; i++) if (state.surprises[i].tx === tx && state.surprises[i].ty === ty) return state.surprises[i];
    return null;
  }
  function targetAt(tx, ty) {
    var s = surpriseAt(tx, ty);
    if (s) return { type: 'surprise', s: s, tx: tx, ty: ty };
    var it = World.interactAt(tx, ty);
    if (it) return { type: it.type, it: it, tx: tx, ty: ty };
    var pi = World.plotAt(tx, ty);
    if (pi >= 0) return { type: 'plot', idx: pi, tx: tx, ty: ty };
    if (World.groundAt(tx, ty) === 'w' || World.groundAt(tx, ty) === 's') return { type: 'water', tx: tx, ty: ty };
    return null;
  }
  function currentTarget() {
    var d = DIRV[player.dir];
    var tx = Math.floor((player.x + d[0] * 10) / T), ty = Math.floor((player.y - 3 + d[1] * 10) / T);
    var t = targetAt(tx, ty);
    if (!t) {   // steht Piet selbst auf einem Beet oder auf einer Überraschung?
      var fx = Math.floor(player.x / T), fy = Math.floor((player.y - 3) / T);
      var here = surpriseAt(fx, fy);
      if (here) t = { type: 'surprise', s: here, tx: fx, ty: fy };
      else if (World.plotAt(fx, fy) >= 0) t = { type: 'plot', idx: World.plotAt(fx, fy), tx: fx, ty: fy };
    }
    return t;
  }

  function act() {
    if (KG.Perlen && KG.Perlen.active(state) && state.area === 'sumpf' && player.swim) {   // im Teich tauchen: Opas Perlen
      var tt0 = currentTarget();
      if (!tt0 || tt0.type === 'water') { KG.Perlen.dive(Math.floor(player.x / T), Math.floor((player.y - 3) / T)); return; }
    }
    var t = currentTarget(); if (!t) return;
    if (t.type === 'water') {
      if (state.water >= Garden.WATER_MAX) { toast('Der Eimer ist schon voll.'); return; }
      state.water = Garden.WATER_MAX; updateHud(); saveNow(); if (KG.Audio) KG.Audio.play('water');
      if (!hint('getwater')) toast('Eimer gefüllt!');
    } else if (t.type === 'plot') {
      var res = Garden.plotAction(state, t.idx);
      updateHud(); saveNow();
      if (KG.Audio) KG.Audio.play({ dug: 'dig', sown: 'sow', watered: 'water', harvest: 'harvest', nowater: 'wrong', alreadywet: 'tick' }[res] || 'tick');
      if (res === 'dug') hint('dig');
      else if (res === 'sown') hint('sow');
      else if (res === 'watered') hint('water');
      else if (res === 'harvest') { if (!hint('harvest')) { var cn = KG.FOOD[World.plots[t.idx].crop]; toast('+1 ' + (cn ? cn[0] : 'Ernte')); } }
      else if (res === 'nowater') { if (!hint('nowater')) toast('Kein Wasser. Hol welches am Fluss!'); }
      else if (res === 'alreadywet') toast('Das Beet ist schon nass.');
    } else if (t.type === 'tree') {
      var tree = World.trees[t.it.id];
      if (state.trees[t.it.id]) {
        state.trees[t.it.id] = false; state.fruits += 2;
        state.fruitTypes[tree.fruit] = (state.fruitTypes[tree.fruit] || 0) + 2; if (KG.Audio) KG.Audio.play('harvest');
        updateHud(); saveNow();
        if (!hint('tree')) toast('+2 ' + (KG.FOOD[tree.fruit] ? KG.FOOD[tree.fruit][1] : 'Obst'));
      } else if (!state.flags.treeEmpty) { state.flags.treeEmpty = true; schildi(Story.TREE_EMPTY); }
      else toast('Der Baum ist leer.');
    } else if (t.type === 'door' || t.type === 'bett') {
      Text.ask('schildi', Story.DOOR_ASK, [Story.DOOR_YES, Story.DOOR_NO], function (i) { if (i === 0) sleep(); });
    } else if (t.type === 'sign') {
      schildi(Story.SIGNS[t.it.id] || ['Hallo!']);
    } else if (t.type === 'surprise') {
      var def = Story.SURPRISES.filter(function (d) { return d.id === t.s.id; })[0];
      state.surprises.splice(state.surprises.indexOf(t.s), 1);
      state.found.push({ id: t.s.id, day: state.day });
      saveNow();
      schildi(def ? def.pick : ['Schau mal!']);
    } else if (KG.Handlers[t.type]) KG.Handlers[t.type](t);
  }

  // ------------------------------------------------------------------ Orte wechseln
  var groundCache = {};
  function ensureGround(id) { if (!groundCache[id]) groundCache[id] = KG.Gfx.buildGround(World); }
  function forgetGround(id) { delete groundCache[id]; }   // Boden neu zeichnen (z. B. wenn ein neuer Weg dazukommt)
  // Gleicher Ort, neu aufbauen (z. B. wenn jemand eingezogen ist oder ein Fundstück erscheint)
  function refresh() { World.load(state.area, state); ensureGround(state.area); }
  function enterArea(id, x, y, dir) {
    if (/^(haus_|schule|laden|museum|stall)/.test(id) || /^(haus_|schule|laden|museum|stall)/.test(state.area)) if (KG.Audio) KG.Audio.play('door');
    busy = true; Input.releaseAll(); el.fade.className = 'on';
    setTimeout(function () {
      var A = KG.Areas[id];
      if (x === undefined) { x = A.entry.x; y = A.entry.y; dir = A.entry.dir; }
      state.area = id; World.load(id, state); ensureGround(id);
      player.x = x; player.y = y; player.dir = dir || 'down'; player.moving = false;
      var first = !state.visited[id]; state.visited[id] = true;
      saveNow(); updateHud();
      el.fade.className = '';
      setTimeout(function () {
        busy = false;
        if (first && Story.AREA_INTRO[id]) schildi(Story.AREA_INTRO[id]);
      }, 600);
    }, 600);
  }
  function takeFruits(item, n) {
    state.fruitTypes[item] = Math.max(0, (state.fruitTypes[item] || 0) - n); state.fruits = Math.max(0, state.fruits - n); updateHud();
  }
  function takeAnyFruits(n) {   // n Stück abgeben, von den häufigsten zuerst
    for (var k = 0; k < n; k++) {
      var best = null; Object.keys(state.fruitTypes).forEach(function (f) { if (state.fruitTypes[f] > 0 && (!best || state.fruitTypes[f] > state.fruitTypes[best])) best = f; });
      if (best) state.fruitTypes[best]--;
    }
    state.fruits = Math.max(0, state.fruits - n); updateHud();
  }
  function addCoins(n, announce) {
    state.coins += n; state.flags.coinsSeen = true; updateHud(); if (KG.Audio) KG.Audio.play('coin');
    if (announce) toast('+' + n + ' Münzen');
  }

  // Schlafen: neuer Tag
  function sleep() {
    if (KG.Audio) KG.Audio.play('sleep');
    busy = true; Input.releaseAll();
    el.fade.className = 'on';
    setTimeout(function () {
      state.day++; state.flags.slept = true; state.clock = 0;
      Garden.night(state);
      state.trees = state.trees.map(function () { return true; });
      var def = addSurprise(state);
      updateHud(); saveNow();
      el.fade.className = '';
      setTimeout(function () {
        busy = false;
        var lines = [['schildi', Story.MORNING[0]], ['schildi', Story.MORNING[1].replace('{tag}', state.day)]];
        if (def) lines.push(['schildi', def.neu]);
        if (KG.Family) KG.Family.morning(state).forEach(function (t) { lines.push(['schildi', t]); });
        if (state.flags.muenzenErklaert && !state.flags.ladenOpen) {   // der Kartenladen macht über Nacht auf
          state.flags.ladenOpen = true; forgetGround('dorf');
          lines.push(['schildi', 'Im Dorf steht ein neues Haus!'], ['schildi', 'Der Kartenladen hat aufgemacht.'], ['schildi', 'Frau Dachs wartet dort auf dich.']);
        }
        if (KG.Markt && KG.Markt.isDay(state)) lines.push(['schildi', 'Heute ist Markttag im Dorf!'], ['schildi', 'Frau Maus kauft dein Gemüse.']);
        saveNow(); refresh();
        var zz = KG.Ziel ? KG.Ziel.current(state) : null;
        if (zz) { lines.push(['schildi', 'Dein Ziel:']); lines.push(['schildi', zz.text]); state.flags.goalSeen = zz.id; }
        sayLines(lines);
      }, 800);
    }, 900);
  }

  // ------------------------------------------------------------------ Bewegung
  function blocked(x, y) {
    var hw = 6, top = y - 5, bot = y - 0.01;
    return World.isSolid(Math.floor((x - hw) / T), Math.floor(top / T)) || World.isSolid(Math.floor((x + hw) / T), Math.floor(top / T)) ||
      World.isSolid(Math.floor((x - hw) / T), Math.floor(bot / T)) || World.isSolid(Math.floor((x + hw) / T), Math.floor(bot / T));
  }
  // Türen sind nur eine Kachel breit: wer ungefähr davor steht und weiterläuft, wird sanft zur Tür geschoben
  function doorAssist(dy, step) {
    var row = Math.floor((player.y + dy * 3 - (dy < 0 ? 5 : 0)) / T), col = Math.floor(player.x / T), best = null;
    World.exits.forEach(function (e) {
      if (row >= e.y0 && row <= e.y1 && col >= e.x0 - 1 && col <= e.x1 + 1 && (!e.cond || e.cond(state))) {
        var cx = (e.x0 + e.x1 + 1) * T / 2; if (!best || Math.abs(cx - player.x) < Math.abs(best - player.x)) best = cx;
      }
    });
    if (best === null) return;
    var d = best - player.x; if (Math.abs(d) < 0.5) return;
    var mv = Math.sign(d) * Math.min(step, Math.abs(d));
    if (!blocked(player.x + mv, player.y)) player.x += mv;
  }
  function move(dt) {
    var v = Input.vector(), f = Input.facing();
    player.swim = World.groundAt(Math.floor(player.x / T), Math.floor((player.y - 3) / T)) === 's';
    if (!v.x && !v.y) { player.moving = false; player.anim = 0; return; }
    if (f) player.dir = f;
    player.swim = World.groundAt(Math.floor(player.x / T), Math.floor((player.y - 3) / T)) === 's';
    var len = Math.sqrt(v.x * v.x + v.y * v.y), step = SPEED * (player.swim ? 0.7 : 1) * (Input.dash() ? 1.6 : 1) * dt;
    var dx = v.x / len * step, dy = v.y / len * step;
    if (dx && !blocked(player.x + dx, player.y)) player.x += dx;
    if (dy && !blocked(player.x, player.y + dy)) player.y += dy;
    else if (dy && !dx) doorAssist(dy, step);
    player.moving = true; player.anim += dt * (Input.dash() ? 1.5 : 1); if (KG.Audio) KG.Audio.stepTick(dt, player.swim);
  }

  // ------------------------------------------------------------------ Menü
  function menuItems() {
    var M = Story.MENU;
    if (menuMode === 'confirm') return [{ t: M.resetYes, f: doReset }, { t: M.resetNo, f: function () { menuMode = 'main'; menuIndex = 0; renderMenu(); } }];
    return [
      { t: M.back, f: closeMenu },
      { t: M.book, f: function () { closeMenu(); KG.Buch.open(); } },
      { t: M.save, f: function () { saveNow(); Save.exportFile(state); menuMsg = M.saved; renderMenu(); } },
      { t: M.load, f: function () { el.file.value = ''; el.file.click(); } },
      { t: KG.Audio ? KG.Audio.label('music') : 'Musik', f: function () { KG.Audio.cycle('music'); renderMenu(); } },
      { t: KG.Audio ? KG.Audio.label('sfx') : 'Effekte', f: function () { KG.Audio.cycle('sfx'); renderMenu(); } },
      { t: M.switchPlayer, f: function () { saveNow(); location.href = 'index.html'; } },
      { t: M.reset, f: function () { menuMode = 'confirm'; menuIndex = 1; renderMenu(); } }
    ];
  }
  function renderMenu() {
    var items = menuItems(), M = Story.MENU;
    el.menuTitle.textContent = menuMode === 'confirm' ? M.resetAsk : M.title + ' – ' + (KG.Profile.nameOf(KG.PLAYER_ID) || '');
    el.menuList.innerHTML = '';
    items.forEach(function (it, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = it.t; b.className = i === menuIndex ? 'sel' : '';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); menuIndex = i; it.f(); });
      el.menuList.appendChild(b);
    });
    var note = menuMsg;
    if (!note && !Save.works()) note = M.noSave;
    el.menuMsg.textContent = note;
  }
  function openMenu() { menuOpen = true; menuMode = 'main'; menuIndex = 0; menuMsg = ''; Input.releaseAll(); el.menu.style.display = 'flex'; document.body.classList.add('menu-open'); renderMenu(); }
  function closeMenu() { menuOpen = false; el.menu.style.display = 'none'; document.body.classList.remove('menu-open'); }
  function doReset() {
    Save.clear(); closeMenu();
    applyState(newState()); saveNow(); startIntro();
  }
  var lastMV = { x: 0, y: 0 };
  function menuUpdate() {
    var items = menuItems(), v = Input.vector();
    if ((v.x || v.y) && (v.x !== lastMV.x || v.y !== lastMV.y)) {
      menuIndex = (menuIndex + ((v.x > 0 || v.y > 0) ? 1 : items.length - 1)) % items.length; renderMenu();
    }
    lastMV = v;
    if (Input.takeAction()) { items[menuIndex].f(); }
    if (Input.takeMenu()) closeMenu();
  }

  // ------------------------------------------------------------------ Zeichnen
  function resize() {
    var W = window.innerWidth, H = window.innerHeight;
    S = Math.max(2, Math.floor(Math.min(W / 320, H / 176)));
    var dbg = /[?&]s=(\d)/.exec(location.search); if (dbg) S = +dbg[1];   // nur zum Testen
    lw = Math.ceil(W / S); lh = Math.ceil(H / S);
    var dpr = window.devicePixelRatio || 1;
    canvas.style.width = (lw * S) + 'px'; canvas.style.height = (lh * S) + 'px';
    canvas.width = Math.round(lw * S * dpr); canvas.height = Math.round(lh * S * dpr);
    sx = canvas.width / lw; sy = canvas.height / lh;
  }

  function drawPlots(g) {
    var spr = KG.spr, i, p, w;
    for (i = 0; i < World.plots.length; i++) {
      w = World.plots[i]; p = state.plots[i];
      var x = w.tx * T - cam.x, y = w.ty * T - cam.y;
      if (x < -T || y < -T || x > lw || y > lh) continue;
      g.drawImage(p.dug ? (p.wet ? spr.soil.wet : spr.soil.dug) : spr.soil.untilled, x, y);
      if (p.crop) {
        g.drawImage(spr.crop[p.crop][p.stage], x, y);
        if (p.stage === 3 && Math.floor(time * 2) % 2 === 0) { g.fillStyle = '#fff6c8'; g.fillRect(x + 2, y + 2, 1, 1); g.fillRect(x + 13, y + 5, 1, 1); }
      }
    }
  }

  function objSprite(o) {
    var spr = KG.spr;
    switch (o.kind) {
      case 'stall': return spr.stall;
      case 'fence': return spr.fence[o.mask];
      case 'sign': return spr.sign[o.sign];
      case 'tree': return state.trees[o.tree] ? spr.treeFruit[o.fruit] : spr.treeBare;
      case 'forest': return spr.treeForest;
      case 'bush': case 'stone': case 'deco': case 'building': return o.spr === 'pickupDeko' ? spr.pickup[o.item] : spr[o.spr];
      case 'tree2': return spr.treeBare;
      case 'npc': return spr.npc[o.npc];
      case 'pickup': return spr.pickup[o.pickup];
      case 'vitrine': case 'objekt': return KG.objSprite ? KG.objSprite(o, state) : null;
      case 'hay': return spr.hay;
      case 'barrel': return spr.barrel;
    }
    return null;
  }

  function drawPlayer(g) {
    var spr = KG.spr.piet, f = 0;
    if (player.moving) f = [1, 0, 2, 0][Math.floor(player.anim / 0.13) % 4];
    var img = spr.frames[player.dir][f][state.water > 0 ? 1 : 0];
    var x = Math.round(player.x - cam.x), y = Math.round(player.y - cam.y);
    if (player.swim) {   // Schwimmen: nur Kopf und Rücken über Wasser, wippt, Wellenringe
      var bob = Math.round(Math.sin(time * (player.moving ? 8 : 3)) * 1), t = time * 2;
      g.save(); g.beginPath(); g.rect(x - 30, y - 70, 60, 70 - 5); g.clip();
      g.drawImage(img, x - spr.ax, y - spr.ay + 4 + bob); g.restore();
      g.strokeStyle = 'rgba(220,240,250,0.8)'; g.lineWidth = 1;
      for (var k = 0; k < 2; k++) { var r = 7 + ((t + k * 0.5) % 1) * 7; g.globalAlpha = 1 - ((t + k * 0.5) % 1); g.beginPath(); g.ellipse(x, y - 3, r, r * 0.38, 0, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = 'rgba(220,240,250,0.9)';
      if (player.moving) { g.fillRect(x - 11, y - 5, 3, 1); g.fillRect(x + 8, y - 4, 3, 1); }
      return;
    }
    g.fillStyle = 'rgba(30,20,10,0.28)';
    g.beginPath(); g.ellipse(x, y - 2, 13, 3.5, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(img, x - spr.ax, y - spr.ay);
  }

  function drawHearts(g, n, cx, y) {   // Herzen über Freunden: 3 Plätze
    var h = KG.spr.heartSm, x0 = cx - 13;
    for (var i = 0; i < 3; i++) g.drawImage((i < n ? h.full : h.empty).c, x0 + i * 9, y - 8);
  }

  function drawTarget(g) {
    var t = currentTarget(); if (!t) return;
    var x = t.tx * T - cam.x, y = t.ty * T - cam.y, a = 0.75 + 0.25 * Math.sin(time * 6);
    g.globalAlpha = a; g.fillStyle = '#fff6c8';
    [[0, 0, 1, 1], [T - 4, 0, -1, 1], [0, T - 4, 1, -1], [T - 4, T - 4, -1, -1]].forEach(function (c) {
      var bx = x + c[0], by = y + c[1];
      g.fillRect(bx, by, 4, 1); g.fillRect(bx, by, 1, 4);
      if (c[2] < 0) { g.fillRect(bx + 3, by, 1, 4); }
      if (c[3] < 0) { g.fillRect(bx, by + 3, 4, 1); }
      if (c[2] < 0 && c[3] < 0) { g.fillRect(bx + 3, by + 3, 1, 1); }
    });
    g.globalAlpha = 1;
  }

  function draw() {
    var g = ctx;
    g.setTransform(sx, 0, 0, sy, 0, 0); g.imageSmoothingEnabled = false;
    // Kamera folgt Piet
    var maxX = World.PX_W - lw, maxY = World.PX_H - lh;
    cam.x = maxX <= 0 ? Math.round(maxX / 2) : KG.clamp(Math.round(player.x - lw / 2), 0, maxX);
    cam.y = maxY <= 0 ? Math.round(maxY / 2) : KG.clamp(Math.round(player.y - 10 - lh / 2), 0, maxY);
    g.fillStyle = World.bg; g.fillRect(0, 0, lw, lh);
    var gi = Math.floor(time / 0.7) % 2, gc = groundCache[World.areaId][gi];
    var sx0 = Math.max(0, cam.x), sy0 = Math.max(0, cam.y), sw = Math.min(lw, gc.width - sx0), sh = Math.min(lh, gc.height - sy0);
    if (sw > 0 && sh > 0) g.drawImage(gc, sx0, sy0, sw, sh, sx0 - cam.x, sy0 - cam.y, sw, sh);
    if (World.plots.length) drawPlots(g);

    var list = [], i, o, s;
    for (i = 0; i < World.objs.length; i++) {
      o = World.objs[i];
      if (o.x < cam.x - 80 || o.x > cam.x + lw + 80 || o.y < cam.y - 10 || o.y > cam.y + lh + 110) continue;
      list.push({ y: o.y, o: o });
    }
    state.surprises.forEach(function (sp) { list.push({ y: (sp.ty + 1) * T - 1, sp: sp }); });
    list.push({ y: player.y, player: true });
    list.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < list.length; i++) {
      var it = list[i];
      if (it.player) drawPlayer(g);
      else if (it.sp) {
        var fr = KG.spr.surprise[it.sp.id], idx = it.sp.id === 'schmetterling' ? Math.floor(time * 4) % 2 : 0;
        var hover = it.sp.id === 'schmetterling' ? -3 + Math.sin(time * 3) * 2 : 0;
        g.drawImage(fr[idx].c, Math.round(it.sp.tx * T + 8 - 7 - cam.x), Math.round(it.sp.ty * T + 14 - 13 + hover - cam.y));
      } else {
        s = objSprite(it.o);
        if (s) {
          var bob = 0;
          if (it.o.kind === 'pickup') {   // Fundstücke haben einen weichen, pulsierenden Lichtkreis: so findet man sie leichter
            var pul = 0.35 + 0.25 * Math.sin(time * 4); g.save(); g.globalAlpha = pul; g.fillStyle = '#fff2a0';
            g.beginPath(); g.ellipse(Math.round(it.o.x - cam.x), Math.round(it.o.y - cam.y) - 2, 9, 5, 0, 0, 6.3); g.fill(); g.restore();
          }
          if (it.o.kind === 'npc') bob = (Math.floor(time * 1.6 + (it.o.phase || 0)) % 2 === 0) ? 0 : -1;
          var dx = Math.round(it.o.x - s.ax - cam.x), dy = Math.round(it.o.y - s.ay - cam.y) + bob;
          g.drawImage(s.c, dx, dy);
          if (it.o.hearts) drawHearts(g, state.friends[it.o.npc].h, Math.round(it.o.x - cam.x), dy - 2);
          if (it.o.kind === 'pickup' && Math.floor(time * 3) % 2 === 0) { g.fillStyle = '#fff6c8'; g.fillRect(dx - 1, dy + 1, 1, 1); g.fillRect(dx + s.w, dy + 4, 1, 1); g.fillRect(dx + 4, dy - 2, 1, 1); }
        }
      }
    }
    if (KG.Tag) KG.Tag.draw(g, state, state.area, lw, lh, cam, World.objs, time);
    if (!Text.isActive() && !menuOpen && !busy) drawTarget(g);
  }

  // ------------------------------------------------------------------ Schleife
  var last = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    update(dt); draw();
    requestAnimationFrame(frame);
  }
  function update(dt) {
    if (Text.isActive()) { Text.update(); Input.takeMenu(); Input.takeBook(); Input.takeMap(); Input.takeTodo(); return; }
    if (KG.UI.active()) { KG.UI.update(); Input.takeBook(); Input.takeMap(); Input.takeTodo(); return; }
    if (menuOpen) { menuUpdate(); return; }
    if (busy) { Input.takeAction(); Input.takeMenu(); Input.takeBook(); Input.takeMap(); Input.takeTodo(); return; }
    if (Input.takeMenu()) { openMenu(); return; }
    move(dt);
    var ex = World.exitAt(Math.floor(player.x / T), Math.floor((player.y - 3) / T), state);
    if (ex) { enterArea(ex.to, ex.x, ex.y, ex.dir); return; }
    var zn = World.zoneAt(Math.floor(player.x / T), Math.floor((player.y - 3) / T)); if (zn) { zn.fn(player, state); if (Text.isActive()) return; }
    if (KG.Tag && state.flags.intro) {
      var ph = state.area, changed = KG.Tag.tick(state, dt, ph);
      if (changed) updateHud(); else if (KG.Gfx3.dayMinutes(state.clock || 0) !== lastClockMin) drawDayClock();
    }
    if (KG.Ziel && state.flags.intro) { var before = Text.isActive(); KG.Ziel.idle(state, sayLines); if (!before && Text.isActive()) return; }
    if (KG.Tag && state.flags.intro && KG.Tag.idle(state, state.area, sayLines)) return;
    if (Input.takeBook()) { KG.Buch.open(); return; }
    if (Input.takeMap() && KG.Karte) { KG.Karte.open(); return; }
    if (Input.takeTodo() && KG.Aufgaben) { KG.Aufgaben.open(); return; }
    if (Input.takeAction()) act();
  }

  // ------------------------------------------------------------------ Start
  function startIntro() {
    busy = true; el.fade.className = 'on';
    setTimeout(function () {
      el.fade.className = '';
      setTimeout(function () {
        busy = false;
        sayLines(Story.INTRO, function () { state.flags.intro = true; saveNow(); });
      }, 900);
    }, 300);
  }

  function boot() {
    canvas = document.getElementById('game'); ctx = canvas.getContext('2d');
    ['family', 'fruit', 'day', 'toast', 'fade', 'menu', 'file'].forEach(function (k) { el[k] = document.getElementById(k === 'family' || k === 'fruit' || k === 'day' ? 'hud-' + k + '-text' : k); });
    el.dayImg = document.getElementById('ic-day'); el.dayText = document.getElementById('hud-day-text'); el.waterChip = document.getElementById('hud-water'); el.waterText = document.getElementById('hud-water-text');
    el.menuTitle = document.getElementById('menu-title'); el.menuList = document.getElementById('menu-list'); el.menuMsg = document.getElementById('menu-msg');
    KG.Gfx.init();
    el.coinsChip = document.getElementById('hud-coins'); el.coinsText = document.getElementById('hud-coins-text');
    document.getElementById('ic-coin').src = KG.spr.icons.coin;
    KG.UI.bind();
    document.getElementById('btn-buch').addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Text.isActive() && !busy && !menuOpen && !KG.UI.active()) KG.Buch.open(); });
    document.getElementById('goal').addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Text.isActive() && !busy && !menuOpen && !KG.UI.active()) KG.Aufgaben.open(); });
    el.fruit.parentNode.classList.add('tap');
    el.fruit.parentNode.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Text.isActive() && !busy && !menuOpen && !KG.UI.active()) KG.Buch.open('vorrat'); });
    document.getElementById('ic-heart').src = KG.spr.icons.heart;
    document.getElementById('ic-fruit').src = KG.spr.icons.fruit;
    document.getElementById('ic-water').src = KG.spr.icons.water;
    Text.bind(); Input.bind();
    document.getElementById('btn-menu').addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Text.isActive() && !busy && !menuOpen) openMenu(); });
    el.file.addEventListener('change', function () {
      var f = el.file.files && el.file.files[0]; if (!f) return;
      Save.importFile(f, function (err, s) {
        if (err) { menuMsg = err; renderMenu(); return; }
        applyState(s); saveNow(); menuMsg = Story.MENU.loaded; renderMenu(); toast(Story.MENU.loaded);
      });
    });
    window.addEventListener('resize', resize); window.addEventListener('orientationchange', function () { setTimeout(resize, 200); });
    resize();

    var saved = Save.load();
    var isNew = !saved;
    World.load('farm', blankState());
    applyState(saved || newState());
    if (isNew || !state.flags.intro) { saveNow(); startIntro(); } else el.fade.className = '';
    setInterval(function () { if (!menuOpen) saveNow(); }, 10000);
    window.addEventListener('pagehide', saveNow);
    document.addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });
    document.getElementById('loading').style.display = 'none';
    requestAnimationFrame(frame);
  }

  KG.Handlers = KG.Handlers || {};
  KG.Handlers.text = function (t) { schildi(t.it.lines); };
  KG.Handlers.npc = function (t) {
    if (KG.FRIENDS[t.it.id]) KG.Social.talk(t.it.id); else if (KG.Npc && KG.Npc[t.it.id]) KG.Npc[t.it.id](t);
  };
  KG.Handlers.pickup = function (t) { KG.Social.pick(t.it.id); };

  KG.Game = {
    boot: boot, say: sayLines, schildi: schildi, toast: toast, refresh: refresh, updateHud: updateHud, enterArea: enterArea,
    takeFruits: takeFruits, takeAnyFruits: takeAnyFruits, ensureGround: ensureGround, forgetGround: forgetGround, addCoins: addCoins, hint: hint,
    // für Tests
    get state() { return state; }, player: player, act: act, update: update, draw: draw, sleep: sleep, currentTarget: currentTarget,
    set time(v) { time = v; }, get busy() { return busy; }, saveNow: saveNow, openMenu: openMenu, resize: resize
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
