/* Freunde im Dorf (Fina, Hanni, Otto) und Fundstücke.
   Alles Wichtige steht als Daten oben: Namen, Lieblingsessen, Hobby, die drei kleinen Gefallen.
   Texte: kurze Sätze (höchstens 6-8 Wörter), freundlich. */
(function () {
  'use strict';
  var KG = window.KG, T = KG.T;

  // Sorte -> [Einzahl, Mehrzahl]; hier ergänzen, wenn neues Essen dazukommt
  KG.FOOD = { karotte: ['Möhre', 'Möhren'], kohl: ['Kohl', 'Kohl'], kuerbis: ['Kürbis', 'Kürbisse'], erdbeere: ['Erdbeere', 'Erdbeeren'], apfel: ['Apfel', 'Äpfel'], birne: ['Birne', 'Birnen'], orange: ['Orange', 'Orangen'] };
  KG.FOOD_ORDER = ['karotte', 'kohl', 'kuerbis', 'erdbeere', 'apfel', 'birne', 'orange'];
  KG.FRUIT_NAMES = { karotte: 'Möhre', kohl: 'Kohl', kuerbis: 'Kürbis', erdbeere: 'Erdbeere', apfel: 'Apfel', birne: 'Birne', orange: 'Orange' };

  // Ein Gefallen ist 'bring' (etwas bringen), 'find' (etwas finden) oder 'raetsel' (kleines Rätsel).
  KG.FRIENDS = {
    fina: {
      name: 'Fina Fuchs', area: 'dorf', tx: 17, ty: 17, food: 'Erdbeeren', hobby: 'Malen',
      favors: [
        { type: 'bring', item: 'erdbeere', n: 4,
          ask: ['Hallo Piet! Ich bin Fina.', 'Ich habe so Hunger.', 'Bringst du mir 4 Erdbeeren?'],
          remind: ['Erdbeeren wachsen im Futtergarten.', 'Du brauchst 4 reife Erdbeeren.'],
          thanks: ['Mmmh, lecker!', 'Danke, Piet!'] },
        { type: 'find', item: 'pinsel',
          ask: ['Ich male so gern.', 'Aber mein Pinsel ist weg!', 'Suchst du ihn für mich?'],
          remind: ['Such im Dorf nach dem Pinsel.', 'Er glitzert vielleicht.'],
          thanks: ['Mein Pinsel! Du bist toll!'] },
        { type: 'raetsel', ask: ['Ich habe ein Rätsel für dich!'],
          pool: [
            { q: 'Was ist rot und wächst im Garten?', opts: ['Erdbeere', 'Stein', 'Eimer'], right: 0 },
            { q: 'Ich mische Gelb und Blau. Welche Farbe male ich?', opts: ['Orange', 'Grün', 'Lila'], right: 1 },
            { q: 'Ich male 8 Blumen. Die Hälfte ist rot. Wie viele sind rot?', opts: ['2', '4', '6'], right: 1 },
            { q: 'Ich habe 4 Farbstifte und kaufe 3 dazu. Wie viele sind es?', opts: ['7', '6', '8'], right: 0 }
          ],
          q: 'Was ist rot und wächst im Garten?', opts: ['Erdbeere', 'Stein', 'Eimer'], right: 0,
          wrong: ['Fast! Denk noch mal nach.'], ok: ['Richtig! Du bist schlau.'],
          thanks: ['Jetzt sind wir beste Freunde!'] }
      ],
      chat: ['Ich male dir bald ein Bild.', 'Erdbeeren sind die besten!', 'Schön, dass du da bist.']
    },
    hanni: {
      name: 'Hanni Hase', area: 'dorf', tx: 11, ty: 15, food: 'Möhren', hobby: 'Seilspringen',
      favors: [
        { type: 'bring', item: 'karotte', n: 5,
          ask: ['Hoppla! Hallo, Piet!', 'Ich bin Hanni.', 'Bringst du mir 5 Möhren?'],
          remind: ['Möhren wachsen im Futtergarten.', 'Du brauchst 5 reife Möhren.'],
          thanks: ['Knack! So lecker!', 'Danke, Piet!'] },
        { type: 'find', item: 'springseil',
          ask: ['Ich springe so gern Seil.', 'Aber mein Seil ist weg!', 'Findest du es für mich?'],
          remind: ['Such das Seil beim Weg zur Schule.'],
          thanks: ['Mein Seil! Hoppla, danke!'] },
        { type: 'raetsel', ask: ['Ich habe ein Rätsel!'],
          pool: [
            { q: 'Ich hüpfe 3 Mal und noch 2 Mal. Wie oft?', opts: ['4 Mal', '5 Mal', '6 Mal'], right: 1 },
            { q: 'Ich habe 10 Möhren und gebe die Hälfte ab. Wie viele bleiben?', opts: ['4', '5', '6'], right: 1 },
            { q: 'Ein Hase hat 2 Ohren. Wie viele Ohren haben 4 Hasen?', opts: ['6', '8', '10'], right: 1 },
            { q: 'Was knabbere ich gern, es ist orange und wächst unter der Erde?', opts: ['Kürbis', 'Möhre', 'Apfel'], right: 1 }
          ],
          q: 'Ich hüpfe 3 Mal und noch 2 Mal. Wie oft?', opts: ['4 Mal', '5 Mal', '6 Mal'], right: 1,
          wrong: ['Nicht ganz. Zähl noch mal.'], ok: ['Genau! Das stimmt.'],
          thanks: ['Wir sind beste Freunde!'] }
      ],
      chat: ['Hüpf mit mir! Hoppla!', 'Möhren sind mein Lieblingsessen.', 'Ich zähle gern beim Springen.']
    },
    otto: {
      name: 'Otto Otter', area: 'dorf', tx: 24, ty: 15, food: 'Äpfel', hobby: 'Muscheln sammeln',
      favors: [
        { type: 'bring', item: 'apfel', n: 5,
          ask: ['Hallo, ich bin Otto.', 'Ich mag Äpfel so gern.', 'Bringst du mir 5 Äpfel?'],
          remind: ['Äpfel hängen an den Bäumen.', 'Pflück 5 Äpfel für Otto.'],
          thanks: ['Knuspriger Apfel! Danke!'] },
        { type: 'find', item: 'muschel',
          ask: ['Ich sammle Muscheln.', 'Eine Muschel ist verloren.', 'Sie liegt am Fluss, glaube ich.'],
          remind: ['Such am Fluss bei der Farm.'],
          thanks: ['Meine Muschel! Wie schön!'] },
        { type: 'raetsel', ask: ['Hier kommt mein Rätsel!'],
          pool: [
            { q: 'Wer lebt im Wasser und hat Flossen?', opts: ['Ein Hase', 'Ein Fisch', 'Ein Baum'], right: 1 },
            { q: 'Wer baut Dämme im Fluss?', opts: ['Der Biber', 'Der Fuchs', 'Der Hase'], right: 0 },
            { q: 'Eine Muschel hat 2 Hälften. Wie viele Hälften haben 3 Muscheln?', opts: ['5', '6', '8'], right: 1 },
            { q: 'Ein Viertel von 8 Muscheln: Wie viele sind das?', opts: ['4', '2', '1'], right: 1 }
          ],
          q: 'Wer lebt im Wasser und hat Flossen?', opts: ['Ein Hase', 'Ein Fisch', 'Ein Baum'], right: 1,
          wrong: ['Hm, nicht ganz. Versuch noch mal.'], ok: ['Ja! Ein Fisch!'],
          thanks: ['Du bist mein bester Freund!'] }
      ],
      chat: ['Platsch! Ich liebe Wasser.', 'Äpfel sind sooo gut.', 'Schau, meine Muschel glänzt!']
    }
  };
  KG.FRIEND_ORDER = ['fina', 'hanni', 'otto'];

  // Fundstücke: sichtbar nur, wenn der passende Gefallen gerade offen ist
  KG.PICKUPS = {
    pinsel: { area: 'dorf', tx: 32, ty: 12, name: 'Pinsel', pick: ['Ein Pinsel! Der gehört Fina.'] },
    springseil: { area: 'dorf', tx: 7, ty: 14, name: 'Springseil', pick: ['Ein Springseil! Das ist Hannis.'] },
    muschel: { area: 'farm', tx: 7, ty: 19, name: 'Muschel', pick: ['Eine schöne Muschel!', 'Die gehört Otto.'] },
    // Mamas verlorene Sachen (erst sichtbar, wenn Mama danach gefragt hat)
    schal: { area: 'dorf', tx: 16, ty: 13, name: 'Schal', pick: ['Mamas roter Schal!'], visible: function (s) { return s.quests.mama === 'search' && s.quests.hint_schal && !s.items.schal; } },
    hut: { area: 'dorf', tx: 23, ty: 16, name: 'Hut', pick: ['Mamas blauer Hut!'], visible: function (s) { return s.quests.mama === 'search' && s.quests.hint_hut && !s.items.hut; } },
    brille: { area: 'dorf', tx: 26, ty: 17, name: 'Brille', pick: ['Mamas Brille!'], visible: function (s) { return s.quests.mama === 'search' && s.quests.hint_brille && !s.items.brille; } }
  };

  function S() { return KG.Game.state; }
  function favorOf(id) { var st = S().friends[id], F = KG.FRIENDS[id]; return st.h < 3 ? F.favors[st.h] : null; }

  KG.Social = {
    pickupVisible: function (pid, state) {
      var P = KG.PICKUPS[pid];
      if (!P || state.items[pid]) return false;
      if (P.visible) return P.visible(state);
      for (var i = 0; i < KG.FRIEND_ORDER.length; i++) {
        var id = KG.FRIEND_ORDER[i], st = state.friends[id], F = KG.FRIENDS[id];
        if (st.asked && st.h < 3 && F.favors[st.h].type === 'find' && F.favors[st.h].item === pid) return true;
      }
      return false;
    },

    // Wird beim Laden eines Ortes aufgerufen: Freunde, Fundstücke (und später Familie) hinstellen
    addObjects: function (w, area, state) {
      KG.FRIEND_ORDER.forEach(function (id) {
        var F = KG.FRIENDS[id];
        if (F.area !== area) return;
        w.add({ kind: 'npc', npc: id, hearts: true, x: F.tx * T + 8, y: (F.ty + 1) * T, phase: F.tx });
        w.block(F.tx, F.ty); w.setInter(F.tx, F.ty, { type: 'npc', id: id });
      });
      Object.keys(KG.PICKUPS).forEach(function (pid) {
        var P = KG.PICKUPS[pid];
        if (P.area !== area || !KG.Social.pickupVisible(pid, state)) return;
        w.add({ kind: 'pickup', pickup: pid, x: P.tx * T + 8, y: (P.ty + 1) * T - 2 });
        w.setInter(P.tx, P.ty, { type: 'pickup', id: pid });
      });
      if (KG.Family) KG.Family.addObjects(w, area, state);
    },

    pick: function (pid) {
      var G = KG.Game, P = KG.PICKUPS[pid];
      if (KG.Audio) KG.Audio.play('pick'); G.state.items[pid] = true; G.saveNow(); G.refresh();
      if (P.onPick) P.onPick();
      G.schildi(P.pick);
    },

    talk: function (id) {
      var G = KG.Game, state = G.state, F = KG.FRIENDS[id], st = state.friends[id];
      function say(lines, done) { G.say(lines.map(function (t) { return [id, t]; }), done); }
      var tip = KG.Family && KG.Family.friendHint ? KG.Family.friendHint(id, state) : null;
      if (tip) { G.saveNow(); G.refresh(); say(tip); return; }
      if (st.h >= 3) {
        var c = F.chat[(st.chat || 0) % F.chat.length]; st.chat = (st.chat || 0) + 1; G.saveNow();
        say([c]); return;
      }
      var fv = F.favors[st.h];
      if (!st.asked && st.h > 0 && st.day === state.day) { say(['Danke für heute!', 'Ich muss kurz nachdenken.', 'Komm morgen wieder!']); return; }
      function success(lines) {
        st.h++; st.asked = false; st.day = state.day;
        G.saveNow(); G.refresh(); G.updateHud();
        var after = KG.Social.afterHeart ? KG.Social.afterHeart(id, st.h) : [];
        say(lines.concat(fv.thanks), function () {
          G.toast(F.name.split(' ')[0] + ': ' + st.h + ' von 3 Herzen');
          if (after && after.length) G.say(after);
        });
      }
      function riddle() {
        var rq = fv.pool ? fv.pool[Math.floor(Math.random() * fv.pool.length)] : fv;
        KG.Text.ask(id, rq.q, rq.opts, function (i) {
          if (i === rq.right) success(fv.ok); else say(fv.wrong);
        });
      }
      if (!st.asked) {
        st.asked = true; G.saveNow();
        say(fv.ask, function () {
          if (fv.type === 'find') G.refresh();
          if (fv.type === 'raetsel') riddle();
        });
        return;
      }
      if (fv.type === 'bring') {
        if ((state.fruitTypes[fv.item] || 0) >= fv.n) { G.takeFruits(fv.item, fv.n); success([]); }
        else say(fv.remind);
      } else if (fv.type === 'find') {
        if (state.items[fv.item]) success([]); else say(fv.remind);
      } else riddle();
    },

    totalHearts: function (state) {
      var n = 0; KG.FRIEND_ORDER.forEach(function (id) { n += state.friends[id].h; }); return n;
    }
  };
})();
