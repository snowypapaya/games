/* Die Kapibara-Familie: Daten + was passiert, wenn man sie trifft.
   Namen sind Platzhalter und leicht zu ändern (hier oben). Reihenfolge = Reihenfolge der Suche.
   Gebaut sind bisher: Mama, Opa, Schwester. Die anderen bleiben ein "?" im Capy-Buch. */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T;
  KG.FAMILY_ORDER = ['mama', 'opa', 'schwester', 'oma', 'papa', 'bruder', 'onkel', 'tante', 'baby'];
  KG.FAMILY = {
    mama: { name: 'Mama Mira' }, opa: { name: 'Opa Otto' }, schwester: { name: 'Schwester Sina' },
    oma: { name: 'Oma Olga' }, papa: { name: 'Papa Paul' }, bruder: { name: 'Bruder Ben' },
    onkel: { name: 'Onkel Udo' }, tante: { name: 'Tante Tina' }, baby: { name: 'Baby Bibi' }
  };
  // Wo wer vor dem Stall wohnt (Kachel), und was er sagt, wenn er schon eingezogen ist
  var HOME = { mama: { tx: 23, ty: 13 }, opa: { tx: 18, ty: 13 }, schwester: { tx: 25, ty: 13 } };
  var CHAT = {
    mama: ['Schön, dass wir zusammen sind.', 'Pass gut auf dich auf, Piet.', 'Der Stall ist jetzt gemütlich.'],
    opa: ['Der Sumpf war schön feucht.', 'Im Museum glitzert es sicher!', 'Früher war ich oft am Fluss.'],
    schwester: ['Ich mag Steine sehr gern.', 'Zeig mir mal einen Edelstein!', 'Wir sind wieder zusammen!']
  };

  function G() { return KG.Game; }
  function S() { return KG.Game.state; }
  function has(id, st) { return (st || S()).familyFound.indexOf(id) >= 0; }
  function say(id, lines, done) { G().say(lines.map(function (t) { return [id, t]; }), done); }
  function cnt(s, item) { return (s.fruitTypes && s.fruitTypes[item]) || 0; }
  function got(s, list) { var n = 0; list.forEach(function (i) { if (s.items[i]) n++; }); return n; }

  function join(id) {
    var s = S(); if (!has(id)) s.familyFound.push(id);
    if (KG.Audio) KG.Audio.play('happy');
    G().updateHud(); G().saveNow(); G().refresh();
    G().toast('Familie: ' + s.familyFound.length + ' von ' + KG.FAMILY_TOTAL);
    if (KG.HOUSES && KG.HOUSES[id]) G().say([['schildi', KG.FAMILY[id].name.split(' ')[0] + ' baut ein Häuschen!'], ['schildi', 'Es steht links vom Stall.'], ['schildi', 'Du kannst hineingehen.']]);
  }
  function chat(id) {
    if (KG.Haus && KG.HOUSES[id] && !S().flags['haus_' + id]) return KG.Haus.invite(id);
    var s = S(), n = (s.quests[id + 'Chat'] || 0); s.quests[id + 'Chat'] = n + 1; say(id, [CHAT[id][n % CHAT[id].length]]);
  }

  // Mamas verlorene Sachen (liegen im Dorf, Hinweise zum Lesen) und Opas Perlen (unter Wasser im Sumpf)
  KG.MAMA_ITEMS = ['schal', 'hut', 'brille'];
  KG.OPA_ITEMS = ['alge', 'schilf', 'seerose', 'frosch'];
  KG.OPA_PERLEN = ['perle1', 'perle2', 'perle3'];
  KG.MAMA_FOOD = 6; KG.SINA_KUERBIS = 3;

  // Wie viele der 6 Edelsteine hat Piet gekauft? (Sinas Rätsel beginnt erst mit allen sechs)
  // Sina braucht 4 Steine, die sicher früh zu finden sind (Sumpf). Rubin und Diamant sind freiwillig (Steinbruch, Kristallhöhle).
  KG.SINA_GEMS = ['topas', 'amethyst', 'saphir', 'smaragd'];
  function coreCount(s) { var n = 0; KG.SINA_GEMS.forEach(function (id) { if (s.gems && s.gems[id]) n++; }); return n; }
  function gemCount(s) { var n = 0; KG.GEMS.forEach(function (g) { if (s.gems && s.gems[g.id]) n++; }); return n; }
  function gemHint(s) { return 'Such sie im Sumpf. Sie glitzern am Boden. Der Smaragd kommt beim Tauchen.'; }
  // Wo liegen Opas Sumpf-Dinge? Nennt nur die, die noch fehlen. Der Weg liegt in der Mitte des Sumpfs.
  var OPA_WO = { alge: 'Alge: oben, links vom Weg', schilf: 'Schilf: links, zwischen den Teichen', seerose: 'Seerose: rechts vom Weg, unten', frosch: 'Frosch: ganz oben' };
  function opaWo(s) { var m = KG.OPA_ITEMS.filter(function (k) { return !s.items[k]; }).map(function (k) { return OPA_WO[k]; }); return (m.length ? m.join('. ') + '. ' : '') + 'Sie leuchten gelb.'; }
  KG.Family = {
    has: function (id, s) { return has(id, s); },
    HOME: HOME,
    has: has,
    // Das Museum öffnet, sobald Piet das erste Herz bei einem Freund hat (Herr Igel lädt ihn ein)
    museumOpen: function (s) { return !!(s.museumOpen || s.flags.museumOpen || KG.Social.totalHearts(s) >= 1); },
    // Ausstellungsstücke: Pokal, gekaufte Edelsteine und Geschenke von Opa und den Freunden
    funde: function (s) {
      return [
        { id: 'perlen', name: 'Opas Perlen', have: s.familyFound.indexOf('opa') >= 0 },
        { id: 'bild', name: 'Finas Bild', have: s.friends.fina.h >= 3 },
        { id: 'muschel', name: 'Ottos Muscheln', have: s.friends.otto.h >= 3 },
        { id: 'medaille', name: 'Hannis Medaille', have: s.friends.hanni.h >= 3 }
      ];
    },
    exhibits: function (s) {
      var n = s.pokal ? 1 : 0; KG.GEMS.forEach(function (g) { if (s.gems && s.gems[g.id]) n++; });
      KG.Family.funde(s).forEach(function (f) { if (f.have) n++; });
      return n;
    },
    // Der Freund mit den meisten Herzen (bei Gleichstand der erste in der Reihenfolge)
    bestFriend: function (s) {
      var best = KG.FRIEND_ORDER[0];
      KG.FRIEND_ORDER.forEach(function (id) { if (s.friends[id].h > s.friends[best].h) best = id; });
      return best;
    },
    stage: function (s) { var n = KG.Family.exhibits(s); return n >= 6 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; },

    // Wo steht jeder Schritt? status: 'hidden' | 'sleep' (geh schlafen) | 'todo' | 'done'.
    // Eine Quelle für "Nächstes Ziel" und für das Capy-Buch.
    steps: function (s) {
      var q = s.quests, fl = s.flags, hearts = KG.Social.totalHearts(s), r = {}, n;
      function o(status, text, wo, tired) { return { status: status, text: text || '', wo: wo || '', tired: tired || '' }; }
      // Mama
      if (has('mama', s)) r.mama = o('done');
      else if (hearts < 2) r.mama = o('hidden');
      else if (!fl.mamaHere && !q.mama) r.mama = o('sleep', 'Geh schlafen. Morgen ist im Dorf jemand.', 'Das Bett steht im Stall.', 'Heute ist so viel passiert.');
      else if (!q.mama) r.mama = o('todo', 'Such Mama unter dem alten Baum.', 'Der Baum steht rechts im Dorf.');
      else if (q.mama === 'food' || q.mama === 'asked') r.mama = o('todo', KG.MAMA_FOOD + ' Sachen zu essen für Mama: ' + Math.min(s.fruits, KG.MAMA_FOOD) + ' von ' + KG.MAMA_FOOD + '.', 'Aus dem Garten oder von den Bäumen.');
      else { n = got(s, KG.MAMA_ITEMS); r.mama = o('todo', n < 3 ? 'Finde Mamas Sachen: ' + n + ' von 3.' : 'Bring Mamas Sachen zu ihr.', 'Sprich mit Fina, Hanni und Otto. Jedes Kind verrät etwas, wenn ihr Freunde seid.'); }
      // Opa
      if (has('opa', s)) r.opa = o('done');
      else if (!has('mama', s)) r.opa = o('hidden');
      else if (!fl.sumpfOpen && !q.hintOpa) { var bf = KG.Family.bestFriend(s); r.opa = (s.friends[bf].h >= 2 ? o('todo', 'Sprich mit ' + KG.FRIENDS[bf].name.split(' ')[0] + '. Du erfährst, wo Opa ist.', 'Danach geh schlafen.') : o('todo', 'Hilf einem Freund, dann erfährst du, wo Opa ist: ' + KG.FRIENDS[bf].name.split(' ')[0] + ' hat ' + s.friends[bf].h + ' von 2 Herzen.', 'Jedes Herz ist ein Gefallen im Dorf. Mit 2 Herzen bei einem Kind verrät es dir etwas.')); }
      else if (!fl.sumpfOpen) r.opa = o('sleep', 'Geh schlafen. Morgen ist im Sumpf etwas los.', 'Dann erscheint auf der Farm ein Pfad zum Sumpf.', 'Das war ein langer Tag.');
      else if (!q.opa) r.opa = o('todo', 'Such Opa im Sumpf.', 'Geh auf der Farm zum Fluss (links). Daneben führt ein Pfad nach unten.');
      else if (q.opa === 'run') { n = got(s, KG.OPA_ITEMS); r.opa = o('todo', n < 4 ? 'Finde Sumpf-Dinge für Opa: ' + n + ' von 4.' : 'Bring die Sumpf-Dinge zu Opa.', opaWo(s)); }
      else { n = got(s, KG.OPA_PERLEN); r.opa = o('todo', n < 3 ? 'Tauch nach Perlen: ' + n + ' von 3.' : 'Bring die Perlen zu Opa.', n < 3 ? KG.Perlen.routes(s) : 'Opa wartet im Sumpf.'); }
      // Sina
      var st = KG.Family.stage(s);
      if (has('schwester', s)) r.schwester = o('done');
      else if (!KG.Family.museumOpen(s)) r.schwester = o('hidden');
      else if (st < 2) r.schwester = o('todo', !fl.igelMet ? 'Besuch das Museum. Herr Igel wartet.' : 'Füll das Museum: ' + KG.Family.exhibits(s) + ' von 3 Stücken.', !fl.igelMet ? 'Das Haus rechts oben im Dorf.' : 'Such Edelsteine im Sumpf. Freunde schenken Stücke. Dann kommt Sina: sie braucht 3 Kürbisse und 4 Steine.');
      else if (!fl.sinaHere && !q.schwester) r.schwester = o('sleep', 'Geh schlafen. Im Museum kommt Besuch.', 'Morgen ist jemand im Museum. Sina braucht 3 Kürbisse und 4 Edelsteine.', 'Das Museum glitzert schön.');
      else if (!q.schwester) r.schwester = o('todo', 'Sprich mit Sina im Museum.', 'Sie steht neben Herrn Igel. Sie sagt dir, was sie braucht.');
      else if (q.schwester === 'kuerbis' || q.schwester === 'asked') r.schwester = o('todo', KG.SINA_KUERBIS + ' Kürbisse für Sina: ' + Math.min(cnt(s, 'kuerbis'), KG.SINA_KUERBIS) + ' von ' + KG.SINA_KUERBIS + '. Dazu 4 Edelsteine: ' + coreCount(s) + ' von 4.', 'Kürbisse wachsen im Futtergarten. Die Steine liegen im Sumpf. Dann stellt Sina 4 Rätsel.');
      else r.schwester = coreCount(s) < 4 ? o('todo', 'Finde 4 Edelsteine: ' + coreCount(s) + ' von 4.', gemHint(s)) : o('todo', 'Löse Sinas Stein-Rätsel.', 'Lies die Vitrinen an der Wand. Dort steht jede Farbe.');
      return r;
    },

    // Beim Aufwachen: wer ist über Nacht angekommen? Gibt Schildis Sätze zurück.
    morning: function (s) {
      var lines = [], fl = s.flags, hearts = KG.Social.totalHearts(s);
      if (hearts >= 2 && !fl.mamaHere) { fl.mamaHere = true; lines.push('Schau mal im Dorf!', 'Unter dem alten Baum sitzt jemand.'); }
      if (has('mama', s) && s.quests.hintOpa && !fl.sumpfOpen) { fl.sumpfOpen = true; lines.push('Am Fluss ist ein neuer Pfad!', 'Er führt auf der Farm nach unten.', 'Im Sumpf raschelt es.'); }
      if (has('opa', s) && !fl.steinbruchOpen) { fl.steinbruchOpen = true; if (KG.Game.forgetGround) KG.Game.forgetGround('dorf'); lines.push('Opa hat einen neuen Weg gefunden!', 'Im Dorf führt er rechts in den Wald.', 'Dort ist ein Steinbruch. Er hat einen Stern: ★.'); }
      if (KG.Family.stage(s) >= 2 && !fl.sinaHere) { fl.sinaHere = true; lines.push('Im Museum ist Besuch gekommen.'); }
      return lines;
    },

    // Wer steht wo? Wird beim Aufbau eines Ortes aufgerufen.
    addObjects: function (w, area, state) {
      function npc(id, tx, ty) {
        w.add({ kind: 'npc', npc: id, x: tx * T + 8, y: (ty + 1) * T, phase: tx });
        w.block(tx, ty); w.setInter(tx, ty, { type: 'npc', id: id });
      }
      if (KG.Haus) KG.Haus.addObjects(w, area, state);
      var fl = state.flags, q = state.quests;
      if (area === 'dorf' && !has('mama', state) && (fl.mamaHere || q.mama)) npc('mama', 37, 19);
      if (area === 'sumpf' && !has('opa', state) && fl.sumpfOpen) npc('opa', 14, 10);
      if (area === 'museum' && !has('schwester', state) && (fl.sinaHere || q.schwester)) npc('schwester', 12, 7);
      if (area === 'farm') {
        // Jedes Mitglied baut sich ein eigenes kleines Haus (Plätze in KG.HOUSES, haus.js)
        Object.keys(KG.HOUSES || {}).forEach(function (id) {
          if (!has(id, state)) return;
          var H = KG.HOUSES[id];
          w.add({ kind: 'deco', spr: 'haus_' + id, x: (H.tx + 1.5) * T, y: (H.ty + 3) * T });
          for (var yy = H.ty; yy < H.ty + 3; yy++) for (var xx = H.tx; xx < H.tx + 3; xx++) w.block(xx, yy);
          if (!KG.Haus || KG.Haus.isOpen(state, id)) {
            w.solid[(H.ty + 2) * w.W + H.tx + 1] = false; delete w.occupied[(H.ty + 2) * w.W + H.tx + 1];
            w.addExit(H.tx + 1, H.ty + 2, H.tx + 1, H.ty + 2, 'haus_' + id, undefined, undefined, 'up');
          } else w.setInter(H.tx + 1, H.ty + 2, { type: 'text', lines: ['Die Tür ist zu.', 'Sprich mit ' + KG.FAMILY[id].name.split(' ')[0] + '.', 'Es gibt ein Rätsel.'] });
          npc(id, H.tx + 2, H.ty + 3);
        });
      }
    }
  };

  KG.Npc = KG.Npc || {};

  // Was möchte wer gerade von Piet? Für das Capy-Buch. Liste { id, name, text, open }.
  KG.Wishes = function (s) {
    var out = [];
    function add(id, name, text) { out.push({ id: id, name: name, text: text || 'Gerade nichts', open: !!text }); }
    function foodName(item, n) { return KG.FOOD && KG.FOOD[item] ? KG.FOOD[item][n === 1 ? 0 : 1] : item; }
    KG.FRIEND_ORDER.forEach(function (id) {
      var F = KG.FRIENDS[id], st = s.friends[id], first = F.name.split(' ')[0], fv = st.h < 3 ? F.favors[st.h] : null, t = null;
      if (fv) {
        if (!st.asked) t = st.day === s.day && st.h > 0 ? 'Komm morgen wieder.' : 'Sprich mit ' + first + '.';
        else if (fv.type === 'bring') t = fv.n + ' ' + foodName(fv.item, fv.n) + ': ' + Math.min(cnt(s, fv.item), fv.n) + ' von ' + fv.n;
        else if (fv.type === 'find') t = 'Finde: ' + KG.PICKUPS[fv.item].name + (s.items[fv.item] ? ' (gefunden, bring es hin)' : '');
        else t = 'Ein Rätsel lösen.';
      }
      add(id, F.name, t);
    });
    var r = KG.Family.steps(s);
    KG.FAMILY_ORDER.forEach(function (id) {
      var x = r[id]; if (!x || x.status === 'hidden') return;
      var t = x.status === 'done' ? (KG.HOUSES[id] && !s.flags['haus_' + id] ? 'Besuch mein Haus: ein Rätsel lösen.' : null) : x.text;
      add(id, KG.FAMILY[id].name, t);
    });
    if (KG.Haus && KG.Haus.anyOpen(s) && !s.flags.dekorOpen) add('biber', 'Bruno Biber', !s.quests.bruno ? 'Sprich mit Bruno im Dorf.' : (!s.items.kiste ? 'Seine Werkzeugkiste finden.' : 'Die Kiste zu Bruno bringen.'));
    return out;
  };

  // ---- Mama: sitzt im Dorf unter dem alten Baum. Drei Schritte über zwei Tage --------------
  KG.Npc.mama = function () {
    var s = S(), q = s.quests;
    if (has('mama')) return chat('mama');
    if (!q.mama) {
      q.mama = 'food'; G().saveNow();
      return say('mama', ['Piet! Mein Schatz!', 'Der Sturm hat uns getrennt.', 'Ich habe so Hunger.', 'Bringst du mir ' + KG.MAMA_FOOD + ' Sachen zu essen?']);
    }
    if (q.mama === 'food' || q.mama === 'asked') {
      if (s.fruits < KG.MAMA_FOOD) return say('mama', ['Ich brauche ' + KG.MAMA_FOOD + ' Sachen zu essen.', 'Aus Garten oder Baum, bitte.']);
      G().takeAnyFruits(KG.MAMA_FOOD); q.mama = 'search'; G().saveNow(); G().refresh();
      return say('mama', ['Mmmh, das tut gut!', 'Danke, mein Schatz!', 'Piet, ich habe etwas verloren.', 'Meinen Schal, meinen Hut', 'und meine Brille.', 'Frag die Kinder im Dorf.', 'Sie haben vielleicht etwas gesehen.']);
    }
    if (q.mama === 'rest') q.mama = 'search';
    var n = got(s, KG.MAMA_ITEMS);
    if (n < 3) {
      return say('mama', ['Du hast ' + n + ' von 3 gefunden.', 'Frag die Freunde im Dorf.', 'Sie haben etwas gesehen.']);
    }
    s.flags.mamaJoinDay = s.day;
    say('mama', ['Mein Schal, mein Hut, meine Brille!', 'Danke, mein Schatz!', 'Ich ziehe auf die Farm.', 'Ich baue mir ein Häuschen!', 'Opa ist bestimmt auch irgendwo.', 'Ich spüre es. Schlaf gut!'], function () { join('mama'); });
  };

  // ---- Opa: im Sumpf. Erst vier Sumpf-Dinge, am nächsten Tag drei Perlen unter Wasser --------
  KG.Npc.opa = function () {
    var s = S(), q = s.quests;
    if (has('opa')) return chat('opa');
    if (!q.opa) {
      q.opa = 'run'; G().saveNow();
      return say('opa', ['Piet! Mein Enkel!', 'Ich sammle Sumpf-Dinge.', 'Suche eine Alge, Schilf,', 'eine Seerose und einen Frosch.'], function () { G().refresh(); });
    }
    if (q.opa === 'run') {
      var n = got(s, KG.OPA_ITEMS);
      if (n < 4) return say('opa', ['Du hast ' + n + ' von 4 gefunden.', 'Such weiter im Sumpf!']);
      q.opa = 'perlen'; G().saveNow(); G().refresh();
      return say('opa', ['Das sind alle vier! Danke!', 'Im Sumpf liegen drei Perlen.', 'Sie sind gut versteckt.', 'Ich habe dir den Weg aufgeschrieben.', 'Er steht in deiner Aufgabenliste. Taste T.', 'Start ist das Schild am Eingang.', 'Zähl die Schritte. Dann schwimm hin.', 'Drück dort die Leertaste. Dann tauchst du!']);
    }
    if (q.opa === 'rest') q.opa = 'perlen';
    var p = got(s, KG.OPA_PERLEN);
    if (p < 3) return say('opa', ['Du hast ' + p + ' von 3 Perlen.', 'Lies den Weg in der Aufgabenliste.', 'Taste T. Start ist das Schild am Eingang.']);
    say('opa', ['Drei Perlen! Wunderbar!', 'Ich schenke sie dem Museum.', 'Schau sie dir dort an!', 'Ich baue mir ein Häuschen!'], function () { join('opa'); });
  };

  // ---- Schwester: im Museum. Kürbisse, am nächsten Tag ein Stein-Rätsel -----------------------
  var RAETSEL = [
    { q: 'Welcher Stein ist gelb wie die Sonne?', opts: ['Saphir', 'Topas', 'Amethyst'], right: 1 },
    { q: 'Welcher Stein ist blau wie das Wasser?', opts: ['Saphir', 'Smaragd', 'Topas'], right: 0 },
    { q: 'Welcher Stein ist grün wie ein Blatt?', opts: ['Topas', 'Amethyst', 'Smaragd'], right: 2 },
    { q: 'Welcher Stein ist lila wie Trauben?', opts: ['Amethyst', 'Saphir', 'Topas'], right: 0 }
  ];
  KG.Npc.schwester = function () {
    var s = S(), q = s.quests;
    if (has('schwester')) return chat('schwester');
    if (!q.schwester) {
      q.schwester = 'kuerbis'; G().saveNow(); G().refresh();
      return say('schwester', ['Hallo Piet! Ich bin Sina!', 'Ich liebe dieses Museum.', 'Ich sage dir gleich alles.', 'Erstens: ' + KG.SINA_KUERBIS + ' Kürbisse für mich.', 'Zweitens: 4 Edelsteine fürs Museum.', 'Die findest du im Sumpf.', 'Dann stelle ich dir 4 Rätsel.', 'Es geht um die Farben der Steine.', 'Das steht auch in deinem Capy-Buch.']);
    }
    if (q.schwester === 'kuerbis' || q.schwester === 'asked') {
      if (cnt(s, 'kuerbis') < KG.SINA_KUERBIS) return say('schwester', ['Kürbisse wachsen im Garten.', 'Ich brauche ' + KG.SINA_KUERBIS + ' reife Kürbisse.', 'Dazu 4 Edelsteine aus dem Sumpf.']);
      G().takeFruits('kuerbis', KG.SINA_KUERBIS); q.schwester = 'raetsel'; q.sinaR = 0; G().saveNow(); G().refresh();
      if (coreCount(s) < 4) return say('schwester', ['Mmmh, Kürbis! Danke!', 'Jetzt fehlen nur die Steine.'], function () { gemsFirst(s); });
      return say('schwester', ['Mmmh, Kürbis! Danke!', 'Und alle Steine sind da. Toll!'], raetselIntro);
    }
    if (q.schwester === 'rest') { q.schwester = 'raetsel'; q.sinaR = 0; }
    if (coreCount(s) < 4) return gemsFirst(s);
    if (!q.sinaIntro) return raetselIntro();
    ask2();
  };
  function raetselIntro() {
    var q = S().quests; q.sinaIntro = true; G().saveNow();
    say('schwester', ['Jetzt mein Rätsel!', 'Ich frage nach Farben von Steinen.', 'Die stehen an den Vitrinen.', 'Das sind die Glaskästen an der Wand.', 'Dort steht zum Beispiel:', '"Topas. Gelb wie die Sonne."', 'Lies die vier Steine. Ich warte hier!'], ask2);
  }
  function gemsFirst(s) {
    var n = 4 - coreCount(s);
    say('schwester', ['Für mein Rätsel brauche ich Steine.', 'Dir fehlen noch ' + n + ' von 4.', 'Im Sumpf glitzert es am Boden.', 'Dort liegen Topas, Amethyst und Saphir.', 'Den Smaragd findest du beim Tauchen.']);
  }
  // Erst fragen, ob Piet bereit ist: so kann er vorher in Ruhe die Vitrinen lesen
  function ask2() {
    KG.Text.ask('schwester', 'Bist du bereit fürs Rätsel?', ['Ja, los!', 'Ich lese erst die Vitrinen'], function (k) {
      if (k === 0) return ask();
      say('schwester', ['Gute Idee!', 'Die Vitrinen sind oben an der Wand.', 'Komm dann wieder zu mir.']);
    });
  }
  function ask() {
    var s = S(), q = s.quests, i = q.sinaR || 0, R = RAETSEL[i];
    KG.Text.ask('schwester', R.q, R.opts, function (k) {
      if (k !== R.right) return say('schwester', ['Nicht ganz.', 'Lies noch mal die Vitrinen.', 'Dann komm wieder zu mir.']);
      if (i + 1 < RAETSEL.length) { q.sinaR = i + 1; G().saveNow(); return say('schwester', ['Richtig! Noch eins.'], ask); }
      say('schwester', ['Alles richtig! Du bist schlau.', 'Jetzt komme ich nach Hause.', 'Ich baue mir ein Häuschen!'], function () { join('schwester'); });
    });
  }

  // Freunde helfen bei der Familiensuche. Gibt Sätze zurück oder null. (Aufruf aus social.js)
  var MAMA_HINT = {
    fina: { item: 'schal', lines: ['Ich habe einen roten Schal gesehen!', 'Er liegt bei der Bank.'] },
    hanni: { item: 'hut', lines: ['Hoppla! Ein blauer Hut!', 'Er liegt am Brunnen.'] },
    otto: { item: 'brille', lines: ['Ich habe eine Brille gesehen.', 'Sie liegt beim Marktstand.'] }
  };
  var OPA_HINT = {
    fina: ['Ich habe Opa gesehen!', 'Er sucht etwas im Sumpf.', 'Am Fluss geht ein Pfad hin.', 'Schlaf erst, dann ist er offen.'],
    hanni: ['Hoppla! Ich habe Opa gesehen!', 'Er hüpft... äh, er stapft durch den Sumpf.', 'Am Fluss geht ein Pfad hin.', 'Schlaf erst, dann ist er offen.'],
    otto: ['Platsch! Ich habe Opa gesehen.', 'Er steht im Sumpf im Wasser.', 'Am Fluss geht ein Pfad hin.', 'Schlaf erst, dann ist er offen.']
  };
  KG.Family.friendHint = function (id, s) {
    var q = s.quests, st = s.friends[id];
    var h = MAMA_HINT[id];
    if (h && q.mama === 'search' && st.h >= 1 && !q['hint_' + h.item]) { q['hint_' + h.item] = true; return h.lines; }
    // Noch kein Hinweis möglich: das Kind sagt, was fehlt (einmal pro Herz-Stand)
    if (h && q.mama === 'search' && st.h < 1 && !q['hint_' + h.item] && !q['tease_' + id]) { q['tease_' + id] = true; return ['Ich habe etwas für deine Mama gesehen!', 'Aber hilf mir erst bei einem Gefallen.', 'Dann sage ich es dir.']; }
    if (has('mama', s) && !q.hintOpa && st.h < 2 && q['teaseOpa_' + id] !== st.h) { q['teaseOpa_' + id] = st.h; return ['Ich weiß vielleicht, wo dein Opa ist!', 'Aber dafür müssen wir bessere Freunde sein.', 'Du brauchst 2 Herzen bei mir.', 'Hilf mir bitte noch ein bisschen!']; }
    if (has('mama', s) && !q.hintOpa && st.h >= 2) { q.hintOpa = true; return OPA_HINT[id]; }
    return null;
  };

  // Schildi: Museum-Einladung beim ersten Herz, Geschenke bei drei Herzen, Schlafenszeit beim zweiten
  if (KG.Social) KG.Social.afterHeart = function (id, h) {
    var s = S();
    var GIFT = { fina: 'Fina schenkt dem Museum ein Bild.', hanni: 'Hanni schenkt dem Museum ihre Medaille.', otto: 'Otto schenkt dem Museum seine Muscheln.' };
    if (h === 3 && GIFT[id]) return [['schildi', GIFT[id]], ['schildi', 'Schau im Museum nach!']];
    if (h === 1 && !s.flags.museumInvite) { s.flags.museumInvite = true; return [['igel', 'Hallo Piet! Komm ins Museum!'], ['schildi', 'Das Museum im Dorf ist jetzt offen.']]; }
    if (!has('mama') && !s.flags.mamaHere && !s.flags.mamaHint && KG.Social.totalHearts(s) >= 2) {
      s.flags.mamaHint = true;
      return [['schildi', 'Ich werde müde.'], ['schildi', 'Geh in den Stall. Leg dich ins Bett.'], ['schildi', 'Morgen gibt es Neues.']];
    }
    if (h >= 2 && has('mama') && !s.quests.hintOpa) return [['schildi', KG.FRIENDS[id].name.split(' ')[0] + ' will dir etwas erzählen.'], ['schildi', 'Sprich noch einmal mit ' + KG.FRIENDS[id].name.split(' ')[0] + '.']];
    return [];
  };
})();
