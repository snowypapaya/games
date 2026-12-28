/* Fragen für die Schule - alles als Daten, damit es leicht zu erweitern ist.
   Neue Frage = eine Zeile in einer der Listen unten: { q: 'Frage', opts: ['richtig', 'falsch', 'falsch'] }
   (die erste Antwort ist immer die richtige, das Spiel mischt die Antworten selbst).
   Rechnen, Sachaufgaben und Uhrzeit werden aus Vorlagen erzeugt (Zahlen bis 20, später bis 50). */
(function () {
  'use strict';
  var KG = window.KG;

  // ---- Lesen und Sprache (2. Klasse): Rechtschreibung, Wortarten, Reime, Silben, kleine Lesetexte ----
  var LESEN = [
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Kapibara', 'Kapiebara', 'Kappibara'] },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Schildkröte', 'Schiltkröte', 'Schildkrote'] },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Erdbeere', 'Erdbehre', 'Ärdbeere'] },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Vogel', 'Fogel', 'Vokel'], hint: 'Vogel schreibt man mit V.' },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Stiefel', 'Schtiefel', 'Stiefl'], hint: 'Bei St und Sp sagt man „scht“ und „schp“, schreibt aber s-t und s-p.' },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Wiese', 'Wise', 'Wihse'] },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Käfer', 'Kefer', 'Kääfer'], hint: 'Käfer kommt von Kauen? Nein: merk dir das Ä.' },
    { q: 'Welches Wort ist richtig geschrieben?', opts: ['Sommer', 'Somer', 'Sohmer'], hint: 'Nach einem kurzen Selbstlaut kommt oft ein doppelter Mitlaut.' },
    { q: 'Welches Wort reimt sich auf Haus?', opts: ['Maus', 'Hund', 'Baum'] },
    { q: 'Welches Wort reimt sich auf Fisch?', opts: ['Tisch', 'Fuchs', 'Frosch'] },
    { q: 'Welches Wort reimt sich auf Hase?', opts: ['Nase', 'Hose', 'Haus'] },
    { q: 'Welches Wort reimt sich auf Stein?', opts: ['Bein', 'Blatt', 'Berg'] },
    { q: 'Wie viele Silben hat Ka-pi-ba-ra?', opts: ['4', '3', '5'], hint: 'Klatsche mit: Ka-pi-ba-ra. Das sind vier Klatscher.' },
    { q: 'Wie viele Silben hat Schmetterling?', opts: ['3', '2', '4'], hint: 'Schmet-ter-ling. Klatsch mit!' },
    { q: 'Wie viele Silben hat Eichhörnchen?', opts: ['3', '2', '4'], hint: 'Eich-hörn-chen.' },
    { q: 'Welches Wort ist ein Nomen?', opts: ['Fluss', 'laufen', 'schön'], hint: 'Nomen sind Dinge, Tiere und Menschen. Man schreibt sie groß.' },
    { q: 'Welches Wort ist ein Nomen?', opts: ['Wolke', 'fliegen', 'leise'] },
    { q: 'Welches Wort sagt, was man tut?', opts: ['schwimmen', 'Wasser', 'nass'], hint: 'Tu-Wörter heißen Verben, zum Beispiel laufen oder essen.' },
    { q: 'Welches Wort sagt, was man tut?', opts: ['klettern', 'Baum', 'hoch'] },
    { q: 'Welches Wort beschreibt etwas?', opts: ['groß', 'Gras', 'fressen'], hint: 'Wie-Wörter heißen Adjektive, zum Beispiel groß oder warm.' },
    { q: 'Welches Wort beschreibt, wie etwas ist?', opts: ['weich', 'Wolle', 'streicheln'] },
    { q: 'Das Gegenteil von nass ist ...', opts: ['trocken', 'kalt', 'Wasser'] },
    { q: 'Das Gegenteil von groß ist ...', opts: ['klein', 'dick', 'lang'] },
    { q: 'Das Gegenteil von leise ist ...', opts: ['laut', 'still', 'dunkel'] },
    { q: 'Das Gegenteil von mutig ist ...', opts: ['ängstlich', 'stark', 'schnell'] },
    { q: 'Das Gegenteil von früh ist ...', opts: ['spät', 'hell', 'bald'] },
    { q: 'Welcher Buchstabe fehlt? Kapi_ara', opts: ['b', 'd', 'p'] },
    { q: 'Was ist die Mehrzahl von Apfel?', opts: ['Äpfel', 'Apfels', 'Apfeln'] },
    { q: 'Was ist die Mehrzahl von Maus?', opts: ['Mäuse', 'Mause', 'Mausen'] },
    { q: 'Was ist die Mehrzahl von Baum?', opts: ['Bäume', 'Baume', 'Baums'] },
    { q: 'Was ist die Mehrzahl von Buch?', opts: ['Bücher', 'Buchs', 'Büche'] },
    { q: 'Welcher Satz passt? Piet ___ im Fluss.', opts: ['schwimmt', 'schwimmen', 'schwimmst'] },
    { q: 'Welcher Satz passt? Die Kinder ___ im Garten.', opts: ['spielen', 'spielt', 'spielst'], hint: 'Bei „die Kinder“ (mehrere) endet das Wort auf -en.' },
    { q: 'Welcher Satz passt? Gestern ___ es geregnet.', opts: ['hat', 'wird', 'ist'], hint: 'Gestern ist vorbei: Es HAT geregnet.' },
    { q: 'Welches Satzzeichen steht am Ende einer Frage?', opts: ['?', '.', '!'] },
    { q: 'Welcher Satz ist eine Frage?', opts: ['Wo wohnt der Biber?', 'Der Biber baut einen Damm.', 'Was für ein schöner Tag!'], hint: 'Eine Frage fängt oft mit Wo, Wer, Was oder Wie an.' },
    { q: 'Welcher Satz ist richtig geschrieben?', opts: ['Der Fuchs schleicht durch den Wald.', 'der fuchs schleicht durch den wald.', 'Der fuchs Schleicht durch den Wald.'], hint: 'Satzanfang und Nomen schreibt man groß.' },
    { q: 'Welches Wort passt nicht? Apfel, Birne, Möhre, Kirsche', opts: ['Möhre', 'Apfel', 'Kirsche'], hint: 'Die Möhre ist ein Gemüse, die anderen sind Obst.' },
    { q: 'Welches Wort passt nicht? Hund, Katze, Pferd, Tisch', opts: ['Tisch', 'Hund', 'Pferd'] },
    { q: 'Welches Wort passt nicht? Rot, Blau, Grün, Eimer', opts: ['Eimer', 'Blau', 'Rot'] },
    { q: 'Wie heißt der Oberbegriff? Fuchs, Hase, Otter', opts: ['Tiere', 'Pflanzen', 'Dinge'] },
    { q: 'Wie heißt der Oberbegriff? Tulpe, Rose, Sonnenblume', opts: ['Blumen', 'Bäume', 'Gemüse'] },
    { q: 'Wie heißt der Oberbegriff? Montag, Dienstag, Freitag', opts: ['Wochentage', 'Monate', 'Jahreszeiten'] },
    { q: 'Welches Wort ist zusammengesetzt aus Wasser + Fall?', opts: ['Wasserfall', 'Fallwasser', 'Wasserfal'] },
    { q: 'Sonne + Blume = ?', opts: ['Sonnenblume', 'Blumensonne', 'Sonneblume'] },
    { q: 'Was ist ein Wort für „schnell laufen“?', opts: ['rennen', 'schleichen', 'schlafen'] },
    { q: 'Was bedeutet „riesig“?', opts: ['sehr groß', 'sehr klein', 'sehr leise'] },
    { q: 'Was bedeutet „flink“?', opts: ['schnell', 'langsam', 'müde'] },
    { q: 'Was bedeutet „wohnen“?', opts: ['Dort zu Hause sein', 'Etwas essen', 'Etwas suchen'] },
    { q: 'Lies: „Der Biber nagt an einem Baum. Aus den Ästen baut er einen Damm.“ Was baut der Biber?', opts: ['Einen Damm', 'Ein Boot', 'Eine Brücke'] },
    { q: 'Lies: „Mira sammelt Beeren. Sie legt 6 in den Korb und isst 2.“ Wie viele Beeren liegen im Korb?', opts: ['6', '4', '2'], hint: 'Mira isst nur 2. Die 6 liegen im Korb, bevor sie isst … lies noch mal genau.' },
    { q: 'Lies: „Es regnet. Otto nimmt seinen Schirm und geht zum Fluss.“ Was nimmt Otto mit?', opts: ['Einen Schirm', 'Einen Hut', 'Einen Eimer'] },
    { q: 'Lies: „Im Herbst werden die Blätter bunt und fallen vom Baum.“ Wann fallen die Blätter?', opts: ['Im Herbst', 'Im Frühling', 'Im Sommer'] },
    { q: 'Lies: „Hanni hüpft schnell. Fina geht langsam. Otto schwimmt.“ Wer ist am langsamsten?', opts: ['Fina', 'Hanni', 'Otto'], hint: 'Langsam geht nur Fina.' },
    { q: 'Lies: „Der Stall ist blau. Das Dach ist rot. Die Tür ist gelb.“ Welche Farbe hat das Dach?', opts: ['Rot', 'Blau', 'Gelb'] },
    { q: 'Lies: „Die Nacht war kalt. Am Morgen lag Reif auf dem Gras.“ Wie war die Nacht?', opts: ['Kalt', 'Heiß', 'Laut'] },
    { q: 'Welcher Satz erzählt etwas, das wirklich stimmt?', opts: ['Kapibaras schwimmen gern.', 'Kapibaras fliegen zum Mond.', 'Kapibaras trinken Eis mit Gabeln.'] },
    { q: 'Wie fängt eine Geschichte oft an?', opts: ['Es war einmal ...', 'Ende.', 'Danke fürs Zuhören.'] },
    { q: 'Wo steht ein Wort im Wörterbuch zuerst? Wo kommt „Apfel“ vor „Birne“?', opts: ['A kommt vor B', 'B kommt vor A', 'Sie stehen zusammen'], hint: 'Das Alphabet geht A, B, C, D ...' },
    { q: 'Welches Wort kommt im Alphabet zuerst?', opts: ['Dachs', 'Igel', 'Maus'] },
    { q: 'Welches Wort kommt im Alphabet zuletzt?', opts: ['Zebra', 'Hase', 'Tiger'] }
  ];

  // ---- Sachwissen (2. Klasse): Kapibaras, Tiere, Natur, Körper, Jahreszeiten, Weltall, Wetter ----
  var SACH = [
    { q: 'Wo leben Kapibaras gern?', opts: ['Am Wasser', 'In der Wüste', 'Im Eis'] },
    { q: 'Was ist ein Kapibara?', opts: ['Das größte Nagetier der Welt', 'Eine kleine Maus', 'Ein Vogel'] },
    { q: 'Können Kapibaras schwimmen?', opts: ['Ja, sehr gut', 'Nein', 'Nur im Winter'] },
    { q: 'Was fressen Kapibaras?', opts: ['Gras und Pflanzen', 'Fleisch', 'Steine'] },
    { q: 'Wie leben Kapibaras gern?', opts: ['In einer Gruppe', 'Immer allein', 'Auf Bäumen'] },
    { q: 'Woher kommen Kapibaras?', opts: ['Aus Südamerika', 'Aus Australien', 'Vom Nordpol'] },
    { q: 'Warum haben Kapibaras Augen und Nase oben am Kopf?', opts: ['Sie können im Wasser alles sehen und riechen', 'Das sieht lustig aus', 'Sie schlafen kopfüber'], hint: 'So schauen sie aus dem Wasser, wenn der Rest im Wasser ist.' },
    { q: 'Wie schwer wird ein Kapibara ungefähr?', opts: ['So schwer wie ein großer Hund', 'So schwer wie ein Löwe', 'So leicht wie ein Apfel'] },
    { q: 'Ein Kapibara-Baby heißt ...', opts: ['Jungtier', 'Küken', 'Kalb'], hint: 'Die Babys von Kapibaras kann man einfach Jungtiere nennen.' },
    { q: 'Wofür sitzen kleine Vögel manchmal auf dem Kapibara?', opts: ['Sie picken Käfer aus dem Fell', 'Sie bauen ein Nest', 'Sie wärmen sich am Feuer'] },
    { q: 'Was frisst ein Fuchs gern?', opts: ['Mäuse', 'Gras', 'Steine'] },
    { q: 'Wo wohnt ein Fuchs?', opts: ['In einem Bau in der Erde', 'Im Wasser', 'In einem Nest'] },
    { q: 'Wo wohnt ein Otter gern?', opts: ['Am Wasser', 'In der Wüste', 'Auf dem Berg'] },
    { q: 'Was macht ein Biber mit Bäumen?', opts: ['Er baut damit Dämme', 'Er isst die Blätter im Winter nicht', 'Er malt sie an'] },
    { q: 'Wie viele Beine hat ein Hase?', opts: ['4', '2', '6'] },
    { q: 'Wie viele Beine hat ein Käfer?', opts: ['6', '4', '8'], hint: 'Alle Insekten haben 6 Beine.' },
    { q: 'Wie viele Beine hat eine Spinne?', opts: ['8', '6', '4'] },
    { q: 'Welches Tier legt Eier?', opts: ['Ein Papagei', 'Ein Hase', 'Ein Otter'], hint: 'Vögel legen Eier. Hase und Otter sind Säugetiere.' },
    { q: 'Was ist ein Säugetier?', opts: ['Ein Tier, dessen Baby Milch trinkt', 'Ein Tier, das im Wasser lebt', 'Ein Tier mit Federn'] },
    { q: 'Welches Tier hat einen Panzer?', opts: ['Die Schildkröte', 'Der Hase', 'Der Fuchs'] },
    { q: 'Was wird aus einer Raupe?', opts: ['Ein Schmetterling', 'Ein Käfer', 'Eine Biene'] },
    { q: 'Was wird aus einer Kaulquappe?', opts: ['Ein Frosch', 'Ein Fisch', 'Eine Schlange'] },
    { q: 'Was machen Igel im Winter?', opts: ['Sie halten Winterschlaf', 'Sie schwimmen', 'Sie fliegen nach Süden'] },
    { q: 'Welche Vögel fliegen im Herbst nach Süden?', opts: ['Zugvögel', 'Pinguine', 'Hühner'] },
    { q: 'Was machen Bienen aus Blütenstaub und Nektar?', opts: ['Honig', 'Milch', 'Zucker aus Rüben'] },
    { q: 'Wie nennt man ein Tier, das nur Pflanzen frisst?', opts: ['Pflanzenfresser', 'Fleischfresser', 'Allesfresser'] },
    { q: 'Kapibaras sind ...', opts: ['Pflanzenfresser', 'Fleischfresser', 'Fischfresser'] },
    { q: 'Wozu hat der Hase lange Ohren?', opts: ['Zum guten Hören', 'Zum Fliegen', 'Zum Schwimmen'] },
    { q: 'Was braucht eine Pflanze zum Wachsen?', opts: ['Wasser und Licht', 'Nur Steine', 'Nur Schnee'] },
    { q: 'Was nehmen Pflanzen mit den Wurzeln auf?', opts: ['Wasser', 'Licht', 'Wind'] },
    { q: 'Was ist ein Kürbis?', opts: ['Ein Gemüse', 'Ein Tier', 'Ein Stein'] },
    { q: 'Welche Frucht wächst an einem Baum?', opts: ['Apfel', 'Möhre', 'Kohl'] },
    { q: 'Was wächst unter der Erde?', opts: ['Die Möhre', 'Der Apfel', 'Die Kirsche'] },
    { q: 'In welcher Jahreszeit liegt oft Schnee?', opts: ['Im Winter', 'Im Sommer', 'Im Frühling'] },
    { q: 'In welcher Jahreszeit blühen viele Blumen zum ersten Mal?', opts: ['Im Frühling', 'Im Herbst', 'Im Winter'] },
    { q: 'Wie viele Jahreszeiten gibt es?', opts: ['4', '3', '5'] },
    { q: 'Wie viele Tage hat eine Woche?', opts: ['7', '5', '10'] },
    { q: 'Wie viele Monate hat ein Jahr?', opts: ['12', '10', '14'] },
    { q: 'Welcher Tag kommt nach Mittwoch?', opts: ['Donnerstag', 'Dienstag', 'Freitag'] },
    { q: 'Welcher Monat kommt nach Mai?', opts: ['Juni', 'April', 'Juli'] },
    { q: 'Wann scheint die Sonne?', opts: ['Am Tag', 'Nur nachts', 'Nur im Winter'] },
    { q: 'Was zeigt ein Regenbogen oft?', opts: ['Viele Farben', 'Nur Schwarz', 'Eine Zahl'], hint: 'Er entsteht, wenn Sonne und Regen zusammenkommen.' },
    { q: 'Was ist Regen?', opts: ['Wasser, das aus Wolken fällt', 'Flüssiger Sand', 'Kleine Steine'] },
    { q: 'Wie nennt man gefrorenes Wasser?', opts: ['Eis', 'Dampf', 'Nebel'] },
    { q: 'Wenn Wasser ganz heiß wird, steigt ... auf.', opts: ['Dampf', 'Schnee', 'Staub'] },
    { q: 'Um welchen Stern kreist die Erde?', opts: ['Um die Sonne', 'Um den Mond', 'Um den Mars'] },
    { q: 'Was leuchtet nachts am Himmel und wechselt seine Form?', opts: ['Der Mond', 'Die Sonne', 'Ein Berg'] },
    { q: 'Was brauchen wir zum Atmen?', opts: ['Luft', 'Sand', 'Saft'] },
    { q: 'Womit riechen wir?', opts: ['Mit der Nase', 'Mit den Ohren', 'Mit den Augen'] },
    { q: 'Wie viele Finger hast du an beiden Händen?', opts: ['10', '8', '12'] },
    { q: 'Was ist gut für gesunde Zähne?', opts: ['Zähneputzen', 'Viel Zucker', 'Nie Wasser trinken'] },
    { q: 'Welche Farbe entsteht aus Gelb und Blau?', opts: ['Grün', 'Lila', 'Orange'], hint: 'Probier es mit Wasserfarben: Gelb und Blau gibt Grün.' },
    { q: 'Welche Farbe entsteht aus Rot und Gelb?', opts: ['Orange', 'Grün', 'Braun'] },
    { q: 'Welches Material schwimmt auf dem Wasser?', opts: ['Holz', 'Stein', 'Eisen'] },
    { q: 'Was ist ein Edelstein?', opts: ['Ein seltener, glänzender Stein', 'Ein Stück Holz', 'Eine Art Obst'] },
    { q: 'Was tut ein Magnet?', opts: ['Er zieht Eisen an', 'Er macht Licht', 'Er löst Zucker auf'] },
    { q: 'Welcher Kontinent ist es, wo Kapibaras leben?', opts: ['Südamerika', 'Europa', 'Antarktis'], hint: 'Kapibaras leben in Südamerika, zum Beispiel in Brasilien.' }
  ];

  var ITEMS = ['Möhren', 'Äpfel', 'Beeren', 'Kürbisse', 'Gräser', 'Steine', 'Blumen', 'Muscheln'];
  var NAMES = ['Piet', 'Fina', 'Hanni', 'Otto', 'Schildi'];

  function r(n) { return Math.floor(Math.random() * n); }
  function between(a, b) { return a + r(b - a + 1); }
  function pick(arr) { return arr[r(arr.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = r(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // Zahlen-Antworten: die richtige plus zwei ähnliche falsche
  function numOpts(right, max) {
    var set = [right], tries = 0, steps = max > 20 ? [1, 2, 10, 3, 5] : [1, 2, 3];
    while (set.length < 3 && tries++ < 50) {
      var v = right + pick(steps) * (r(2) ? 1 : -1);
      if (v >= 0 && set.indexOf(v) < 0) set.push(v);
    }
    while (set.length < 3) set.push(right + set.length + 1);
    return set.map(String);
  }

  // ---- Bilder für Bruch- und Münzaufgaben (kleine Zeichnungen, gleicher Stil wie die Uhr) ----
  var INK = '#1c1208', PAPER = '#fffbe8', FILL = '#e8a23a', LEAF = '#7a9a52';
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // eine Form (Torte oder Schokoriegel) in n gleiche Teile, k davon gefärbt; ox/oy = Mitte oder linke Kante
  function drawShape(g, kind, n, k, x, y, size, col) {
    var i;
    g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round';
    if (kind === 'pie') {
      var cx = x + size / 2, cy = y + size / 2, rad = size / 2 - 3;
      for (i = 0; i < n; i++) {
        var a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
        g.fillStyle = i < k ? (col || FILL) : PAPER;
        g.beginPath(); if (n > 1) g.moveTo(cx, cy); g.arc(cx, cy, rad, a0, a1); if (n > 1) g.closePath(); g.fill(); g.stroke();
      }
    } else {
      var w = size * 1.35, h = size * 0.55, y0 = y + (size - h) / 2;
      for (i = 0; i < n; i++) {
        g.fillStyle = i < k ? (col || FILL) : PAPER;
        g.fillRect(x + i * w / n, y0, w / n, h); g.strokeRect(x + i * w / n, y0, w / n, h);
      }
    }
  }
  function fracPic(kind, n, k) {
    var c = canvas(200, 170), g = c.getContext('2d');
    drawShape(g, kind, n, k, kind === 'pie' ? 20 : 8, 8, 160);
    return c.toDataURL();
  }
  // zwei Formen nebeneinander zum Vergleichen
  function comparePic(kind, n1, k1, n2, k2) {
    var c = canvas(340, 170), g = c.getContext('2d');
    drawShape(g, kind, n1, k1, kind === 'pie' ? 6 : 4, 8, 150, FILL);
    drawShape(g, kind, n2, k2, kind === 'pie' ? 180 : 172, 8, 150, LEAF);
    g.fillStyle = INK; g.font = 'bold 22px "Trebuchet MS", Verdana, Arial, sans-serif'; g.textAlign = 'center';
    return c.toDataURL();
  }
  // Gruppe von Dingen als Punkte (z.B. Äpfel), einige umkringelt
  function groupPic(n, groupSize) {
    var c = canvas(300, 130), g = c.getContext('2d'), i, cols = Math.min(n, 10), rows = Math.ceil(n / cols), step = Math.min(28, 280 / cols);
    for (i = 0; i < n; i++) {
      var gx = 20 + (i % cols) * step + 12, gy = 24 + Math.floor(i / cols) * step;
      g.fillStyle = (Math.floor(i / groupSize) % 2) ? '#c8503c' : '#7a9a52'; g.strokeStyle = INK; g.lineWidth = 2;
      g.beginPath(); g.arc(gx, gy, 10, 0, 7); g.fill(); g.stroke();
    }
    return c.toDataURL();
  }
  // Münzen zeigen: Liste mit Werten, Münze = Kreis mit Zahl
  function coinPic(vals) {
    var per = Math.min(vals.length, 6), rows = Math.ceil(vals.length / per), c = canvas(Math.max(120, per * 62 + 20), rows * 62 + 16), g = c.getContext('2d');
    g.font = 'bold 26px "Trebuchet MS", Verdana, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    vals.forEach(function (v, i) {
      var cx = 40 + (i % per) * 62, cy = 38 + Math.floor(i / per) * 62;
      g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, 27, 0, 7); g.fill();
      g.fillStyle = v >= 5 ? '#d9a02e' : v === 2 ? '#e8c050' : '#f2d572'; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fill();
      g.strokeStyle = '#a8761c'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 19, 0, 7); g.stroke();
      g.fillStyle = INK; g.fillText(String(v), cx, cy + 1);
    });
    return c.toDataURL();
  }

  // ---- Brüche (3. Klasse, einfach): Hälfte, Viertel, Drittel, mit Bildern ----
  var BNAME = { '1/2': 'die Hälfte', '1/4': 'ein Viertel', '2/4': 'zwei Viertel', '3/4': 'drei Viertel', '1/3': 'ein Drittel', '2/3': 'zwei Drittel', '1/6': 'ein Sechstel', '1/8': 'ein Achtel' };
  function bl(k, n) { var key = k + '/' + n; return key + ' (' + BNAME[key] + ')'; }
  function bruch() {
    var t = r(8), kind = r(2) ? 'pie' : 'bar', nm = pick(NAMES), a, n, k, res, q, opts;
    if (t === 0) {            // Wie viel ist gefärbt?
      var combos = [[2, 1], [4, 1], [4, 2], [4, 3], [3, 1], [3, 2]]; var cb = pick(combos); n = cb[0]; k = cb[1];
      var right = bl(k, n), wrongSet = [[2, 1], [4, 1], [4, 3], [3, 1], [3, 2], [4, 2]].filter(function (x) { return bl(x[1], x[0]) !== right; });
      opts = [right]; shuffle(wrongSet).slice(0, 2).forEach(function (x) { opts.push(bl(x[1], x[0])); });
      return { q: 'Wie viel ist angemalt?', opts: opts, pic: fracPic(kind, n, k), hint: 'Zähle alle Teile. Das ist der untere Teil des Bruchs. Dann zähle die angemalten Teile.' };
    }
    if (t === 1) {            // Hälfte / Viertel / Drittel von einer Zahl, mit Bild der Gruppe
      var d = pick([2, 2, 3, 4]), nmn = { 2: 'die Hälfte', 3: 'ein Drittel', 4: 'ein Viertel' }[d], unit = d === 3 ? between(2, 5) : d === 4 ? between(2, 5) : between(2, 10);
      a = unit * d; res = unit;
      var it = pick(ITEMS);
      return { q: 'Wie viel ist ' + nmn + ' von ' + a + ' ' + it + '?', opts: numOpts(res, a), pic: a <= 20 ? groupPic(a, unit) : null, hint: 'Teile ' + a + ' in ' + d + ' gleiche Gruppen. Wie viele sind in einer Gruppe?' };
    }
    if (t === 2) {            // Pizza/Kuchen: übrig
      n = pick([4, 4, 2, 3]); k = n === 2 ? 1 : between(1, n - 1); res = n - k;
      var food = pick(['Pizza', 'Torte', 'Kürbiskuchen']);
      return { q: nm + ' hat eine ' + food + ' in ' + n + ' gleiche Stücke geschnitten und isst ' + k + '. Wie viel ist noch da?', opts: shuffleOpts(bl(res, n), n), pic: fracPic('pie', n, res), hint: 'Es waren ' + n + ' Stücke, ' + k + ' sind weg. Zähle, was bleibt.' };
    }
    if (t === 3) {            // Vergleichen
      var pr = pick([[2, 1, 4, 1], [2, 1, 3, 1], [3, 1, 4, 1], [4, 3, 4, 1], [2, 1, 4, 3]]), p = pr;
      var big1 = p[1] / p[0] > p[3] / p[2];
      return { q: 'Welcher Teil ist größer? Links (orange) oder rechts (grün)?', opts: ['Links (orange)', 'Rechts (grün)', 'Gleich groß'], rightIdx: big1 ? 0 : 1, pic: comparePic(kind, p[0], p[1], p[2], p[3]), hint: 'Je mehr Teile ein Ganzes hat, desto kleiner ist jedes Teil.' };
    }
    if (t === 4) {            // Wie viele Teile ergeben ein Ganzes?
      n = pick([2, 3, 4]);
      var nn = { 2: 'Hälften', 3: 'Drittel', 4: 'Viertel' }[n];
      return { q: 'Wie viele ' + nn + ' ergeben ein Ganzes?', opts: numOpts(n, 5), pic: fracPic(kind, n, n), hint: 'Zähle die Teile im Bild. Alle zusammen sind ein Ganzes.' };
    }
    if (t === 5) {            // Zwei Hälften / Viertel
      var which = pick([['zwei Viertel', '1/2 (die Hälfte)', '1/4 (ein Viertel)', '3/4 (drei Viertel)', 'Zwei Viertel sind genauso viel wie eine halbe.'], ['zwei Hälften', '1 Ganzes', '1/2 (die Hälfte)', '2 Ganze', 'Zwei Hälften zusammen sind ein Ganzes.'], ['drei Viertel und noch ein Viertel', '1 Ganzes', '1/2 (die Hälfte)', '2 Ganze', '3 Viertel + 1 Viertel = 4 Viertel = ein Ganzes.']]);
      return { q: which[0].charAt(0).toUpperCase() + which[0].slice(1) + ' sind zusammen ...', opts: [which[1], which[2], which[3]], hint: which[4] };
    }
    if (t === 6) {            // Mehr oder weniger: halbe Stunde, halber Liter ...
      var w = pick([['Wie viele Minuten sind eine halbe Stunde?', '30', '15', '45', 'Eine ganze Stunde hat 60 Minuten. Die Hälfte davon?'], ['Wie viele Minuten sind eine Viertelstunde?', '15', '30', '10', 'Eine Stunde hat 60 Minuten, ein Viertel davon?'], ['Wie viele Minuten sind eine Dreiviertelstunde?', '45', '30', '55', 'Drei Viertel von 60: 15 + 15 + 15.'], ['Wie viele Monate sind ein halbes Jahr?', '6', '4', '3', 'Ein Jahr hat 12 Monate, die Hälfte davon?'], ['Wie viele Monate sind ein Vierteljahr?', '3', '4', '6', 'Ein Jahr hat 12 Monate, ein Viertel davon?'], ['Wie viele Cent sind ein halber Euro?', '50', '25', '75', 'Ein Euro hat 100 Cent. Die Hälfte davon?']]);
      return { q: w[0], opts: [w[1], w[2], w[3]], hint: w[4] };
    }
    // t === 7: Geteilt als Bruch
    a = pick([4, 6, 8, 10, 12]); res = a / 2;
    return { q: nm + ' teilt ' + a + ' Beeren gerecht mit einem Freund. Wie viele Beeren bekommt jeder?', opts: numOpts(res, a), pic: groupPic(a, res), hint: 'Teilen in zwei gleiche Teile heißt: die Hälfte nehmen.' };
  }
  function shuffleOpts(right, n) {
    var all = n === 2 ? ['1/2'] : n === 3 ? ['1/3', '2/3'] : ['1/4', '2/4', '3/4'], out = [right];
    var pool = ['1/2 (die Hälfte)', '1/4 (ein Viertel)', '2/4 (zwei Viertel)', '3/4 (drei Viertel)', '1/3 (ein Drittel)', '2/3 (zwei Drittel)'].filter(function (x) { return x !== right; });
    shuffle(pool); for (var i = 0; i < pool.length && out.length < 3; i++) out.push(pool[i]);
    return out;
  }

  // ---- Münzen (3. Klasse): zählen, bezahlen, Wechselgeld, Hälfte ----
  function muenzen() {
    var t = r(7), vals, sum, res, nm = pick(NAMES), p, have;
    if (t === 0 || t === 1) {         // Wie viel Geld ist das?
      vals = []; var cnt = between(3, 6), pool = [1, 2, 5, 5, 2, 1, 10]; for (var i = 0; i < cnt; i++) vals.push(pick(pool));
      sum = vals.reduce(function (a, b) { return a + b; }, 0);
      return { q: 'Wie viele Münzen sind das zusammen?', opts: numOpts(sum, 50), pic: coinPic(vals), hint: 'Zähle in Schritten: zuerst die größten Münzen, dann die kleinen dazu.' };
    }
    if (t === 2) {                    // Bezahlen: welche Münzen?
      var targets = [{ p: 7, ok: '5 + 2', bad: ['5 + 1', '2 + 2 + 1'] }, { p: 8, ok: '5 + 2 + 1', bad: ['5 + 2', '2 + 2 + 2'] }, { p: 9, ok: '5 + 2 + 2', bad: ['5 + 2 + 1', '5 + 5'] }, { p: 12, ok: '10 + 2', bad: ['10 + 1', '5 + 5 + 1'] }, { p: 15, ok: '10 + 5', bad: ['10 + 2', '5 + 5'] }, { p: 6, ok: '5 + 1', bad: ['2 + 2', '5 + 2'] }, { p: 11, ok: '10 + 1', bad: ['5 + 5', '10 + 2'] }];
      var tg = pick(targets);
      return { q: 'Ein Apfelkuchen kostet ' + tg.p + ' Münzen. Mit welchen Münzen bezahlst du genau?', opts: [tg.ok].concat(tg.bad), hint: 'Rechne die Münzen zusammen. Es muss genau ' + tg.p + ' sein.' };
    }
    if (t === 3) {                    // Wechselgeld
      p = between(3, 9); have = pick([10, 10, 20]); if (have === 20) p = between(11, 19); res = have - p;
      var thing = pick(['eine Mütze', 'ein Buch', 'einen Fußball', 'eine Laterne', 'eine Kette']);
      return { q: nm + ' kauft ' + thing + ' für ' + p + ' Münzen und bezahlt mit ' + have + ' Münzen. Wie viele Münzen bekommt ' + nm + ' zurück?', opts: numOpts(res, 20), hint: 'Rechne ' + have + ' minus ' + p + '. Das ist das Wechselgeld.' };
    }
    if (t === 4) {                    // Hälfte vom Geld
      var h = pick([10, 12, 16, 20, 24, 30, 40]); res = h / 2;
      return { q: nm + ' hat ' + h + ' Münzen und gibt die Hälfte der Schule. Wie viele gibt ' + nm + ' ab?', opts: numOpts(res, h), pic: h <= 30 ? coinPic(coinSplit(h)) : null, hint: 'Die Hälfte ist die Zahl, die zweimal zusammen ' + h + ' ergibt.' };
    }
    if (t === 5) {                    // mehrere gleiche Dinge
      var price = pick([2, 3, 4, 5]), amt = between(2, 5); res = price * amt;
      var gi = pick([['Äpfel', 'Apfel'], ['Karten', 'Karte'], ['Blumen', 'Blume'], ['Beeren-Tüten', 'Beeren-Tüte']]);
      return { q: '1 ' + gi[1] + ' kostet ' + price + ' Münzen. Wie viel kosten ' + amt + ' ' + gi[0] + '?', opts: numOpts(res, 30), hint: 'Rechne ' + price + ' + ' + price + (amt > 2 ? ' + ... ' : '') + ' (' + amt + ' Mal).' };
    }
    // Wer hat mehr?
    var m1 = between(7, 19), m2 = between(7, 19); while (m2 === m1) m2 = between(7, 19);
    var n2 = pick(NAMES.filter(function (x) { return x !== nm; }));
    return { q: nm + ' hat ' + m1 + ' Münzen, ' + n2 + ' hat ' + m2 + ' Münzen. Wie viele Münzen haben beide zusammen?', opts: numOpts(m1 + m2, 50), hint: 'Rechne ' + m1 + ' + ' + m2 + '. Erst die Zehner, dann die Einer.' };
  }
  function coinSplit(total) { var v = [], rest = total; while (rest >= 10) { v.push(10); rest -= 10; } if (rest >= 5) { v.push(5); rest -= 5; } while (rest >= 2) { v.push(2); rest -= 2; } while (rest >= 1) { v.push(1); rest -= 1; } return v; }

  // Geteilt-Aufgaben: immer ganze Zahlen ohne Rest (kleines Einmaleins)
  function teilen(stufe, story) {
    var it = pick(ITEMS), nm = pick(NAMES), b = between(2, stufe >= 2 ? 10 : 5), res = between(2, stufe >= 2 ? 10 : 5), a = b * res, q;
    if (stufe < 2) { while (a > 20) { res = between(2, 5); a = b * res; } }
    if (!story) q = a + ' : ' + b + ' = ?';
    else {
      var k = r(3);
      if (k === 0) q = a + ' ' + it + ' werden auf ' + b + ' Kapibaras verteilt. Alle bekommen gleich viele. Wie viele bekommt jedes?';
      else if (k === 1) q = nm + ' hat ' + a + ' ' + it + ' und packt immer ' + b + ' in einen Korb. Wie viele Körbe sind es?';
      else q = a + ' Kapibaras sitzen in Gruppen zu je ' + b + '. Wie viele Gruppen sind das?';
    }
    return { q: q, opts: numOpts(res, 12), hint: 'Teilen ist das Gegenteil von Mal. ' + b + ' mal wie viel ist ' + a + '?' };
  }
  function mal(stufe) {
    var f = pick(stufe >= 2 ? [2, 3, 4, 5, 10, 6] : [2, 5, 10, 3]), b = between(2, 10), nm = pick(NAMES), it = pick(ITEMS), res = f * b, q;
    if (r(2)) q = f + ' · ' + b + ' = ?';
    else q = nm + ' hat ' + f + ' Körbe mit je ' + b + ' ' + it + '. Wie viele sind das?';
    return { q: q, opts: numOpts(res, 100), hint: 'Mal ist wiederholtes Plus: ' + b + ' + ' + b + (f > 2 ? ' + ...' : '') + ' (' + f + ' Mal).' };
  }
  function rechnen(stufe) {
    var k = r(10);
    if (k < 3) return teilen(stufe, r(2) === 0);
    if (k < 5) return mal(stufe);
    var max = stufe >= 2 ? 100 : 50, plus = r(2) === 0, story = r(2) === 0, a, b, res, q, it = pick(ITEMS), nm = pick(NAMES);
    if (plus) { a = between(5, max - 5); b = between(1, max - a); res = a + b; }
    else { a = between(10, max); b = between(1, a); res = a - b; }
    if (story) q = plus ? nm + ' hat ' + a + ' ' + it + '. Dazu kommen ' + b + '. Wie viele sind es?' : nm + ' hat ' + a + ' ' + it + '. ' + b + ' werden gegessen. Wie viele bleiben?';
    else q = a + (plus ? ' + ' : ' − ') + b + ' = ?';
    return { q: q, opts: numOpts(res, max), hint: plus ? 'Erst die Zehner zusammen, dann die Einer dazu.' : 'Zähle von ' + b + ' bis ' + a + ' hoch, oder nimm erst die Zehner weg.' };
  }
  function sachaufgabe(stufe) {
    var max = stufe >= 2 ? 100 : 50, kind = r(7), a, b, c, res, q, nm = pick(NAMES), it = pick(ITEMS);
    if (kind === 3) return teilen(stufe, true);
    if (kind === 0) {          // doppelt so viele
      a = between(2, stufe >= 2 ? 40 : 20); res = a * 2;
      q = nm + ' hat ' + a + ' ' + it + '. Mama hat doppelt so viele. Wie viele hat Mama?';
    } else if (kind === 1) {   // dazu und weg
      a = between(10, max - 10); b = between(1, max - a); c = between(1, a + b - 1); res = a + b - c;
      q = nm + ' hat ' + a + ' ' + it + ', dann kommen ' + b + ' dazu. ' + c + ' werden gegessen. Wie viele bleiben?';
    } else if (kind === 2) {   // Gruppen
      var n = between(2, stufe >= 2 ? 10 : 5), per = pick([2, 3, 4, 5]); res = n * per;
      q = n + ' Kapibaras fressen je ' + per + ' Möhren. Wie viele Möhren sind das?';
    } else if (kind === 4) {   // Hälfte im Alltag
      a = between(2, 20) * 2; res = a / 2;
      q = nm + ' hat ' + a + ' ' + it + ' und schenkt die Hälfte einem Freund. Wie viele hat ' + nm + ' danach noch?';
    } else if (kind === 5) {   // Zeit
      a = pick([2, 3, 4, 5]); res = a * 60;
      return { q: 'Ein Film dauert ' + a + ' Stunden. Wie viele Minuten sind das?', opts: numOpts(res, 300), hint: 'Eine Stunde hat 60 Minuten. ' + a + ' mal 60.' };
    } else {                   // Münz-Geschichte
      a = between(3, 9); b = between(2, 9); res = a + b;
      q = nm + ' verdient in der Schule ' + a + ' Münzen und auf dem Markt ' + b + ' Münzen. Wie viele sind es zusammen?';
    }
    return { q: q, opts: numOpts(res, max), hint: 'Lies die Aufgabe noch mal genau. Was ist gegeben und was wird gefragt?' };
  }

  function uhrLabel(h, m) {
    var h12 = h % 12 === 0 ? 12 : h % 12, next = (h + 1) % 12 === 0 ? 12 : (h + 1) % 12;
    if (m === 0) return h12 + ' Uhr';
    if (m === 30) return 'halb ' + next;
    if (m === 15) return 'Viertel nach ' + h12;
    return 'Viertel vor ' + next;
  }
  function uhr(stufe) {
    var mins = stufe >= 2 ? [0, 30, 15, 45] : [0, 30], h = between(1, 12), m = pick(mins);
    var right = uhrLabel(h, m), opts = [right], tries = 0;
    while (opts.length < 3 && tries++ < 60) {
      var l = uhrLabel(r(2) ? h : between(1, 12), r(3) ? pick(mins) : m);
      if (opts.indexOf(l) < 0) opts.push(l);
    }
    return { q: 'Wie spät ist es?', opts: opts, clock: { h: h, m: m }, hint: 'Der kurze Zeiger zeigt die Stunde, der lange die Minuten. „Halb“ heißt: eine halbe Stunde vor der nächsten Stunde.' };
  }

  KG.Fragen = {
    ANZAHL: 6,
    FAECHER: {
      rechnen: { name: 'Rechnen', gen: rechnen },
      lesen: { name: 'Lesen', pool: LESEN },
      sachkunde: { name: 'Wissen', pool: SACH },
      uhr: { name: 'Uhrzeit', gen: uhr },
      sachaufgaben: { name: 'Sachaufgaben', gen: sachaufgabe },
      bruch: { name: 'Brüche', gen: bruch },
      muenzen: { name: 'Münzen', gen: muenzen }
    },
    FACH_ORDER: ['rechnen', 'lesen', 'sachkunde', 'uhr', 'sachaufgaben', 'bruch', 'muenzen'],

    // Stufe 1 = Zahlen bis 20, Stufe 2 = bis 50 (nach 3 guten Rechen-Arbeiten)
    stufe: function (state) {
      var g = (state.school && state.school.good) || {};
      return ((g.rechnen || 0) + (g.sachaufgaben || 0) + (g.bruch || 0) + (g.muenzen || 0)) >= 3 ? 2 : 1;
    },

    // n Fragen für ein Fach; Antworten gemischt: { q, opts, right (Nummer), clock? }
    make: function (fach, stufe, n) {
      var F = KG.Fragen.FAECHER[fach], list = [], i, q, seen = {};
      if (F.pool) list = shuffle(F.pool.slice()).slice(0, n).map(function (x) { return { q: x.q, opts: x.opts.slice(), hint: x.hint }; });
      else for (i = 0; i < n * 3 && list.length < n; i++) { q = F.gen(stufe); var key = q.q + (q.clock ? q.clock.h + ':' + q.clock.m : ''); if (!seen[key]) { seen[key] = 1; list.push(q); } }
      return list.map(function (x) {
        var right = x.rightIdx !== undefined ? x.opts[x.rightIdx] : x.opts[0], opts = x.rightIdx !== undefined ? x.opts.slice() : shuffle(x.opts.slice());
        return { q: KG.pn(x.q), opts: opts.map(KG.pn), right: opts.indexOf(right), clock: x.clock, pic: x.pic, hint: x.hint };
      });
    },
    pickTwo: function () { return shuffle(KG.Fragen.FACH_ORDER.slice()).slice(0, 2); },
    // eine Rechenfrage ohne Bild, für Rätsel im Spiel (Felsen usw.)
    plain: function (stufe, fachs) {
      var F = KG.Fragen, tries = 0, q;
      do { q = F.make(pick(fachs || ['rechnen', 'bruch', 'muenzen']), stufe, 1)[0]; } while ((q.pic || q.clock) && tries++ < 40);
      return q;
    },

    // Note aus der Zahl der falschen Antworten, und Münzen dazu (Note 1 = 6 Münzen, Note 4 = 2 Münzen)
    NOTEN: [
      { wrong: 0, note: 1, coins: 6, text: 'Sehr gut!' },
      { wrong: 1, note: 2, coins: 5, text: 'Gut gemacht!' },
      { wrong: 2, note: 3, coins: 3, text: 'Ganz ordentlich!' },
      { wrong: 3, note: 4, coins: 2, text: 'Geht so. Üb noch mal!' },
      { wrong: 99, note: 5, coins: 0, text: 'Das war schwer. Versuch es noch mal!' }
    ],
    noteFor: function (wrong) {
      var N = KG.Fragen.NOTEN; for (var i = 0; i < N.length; i++) if (wrong <= N[i].wrong) return N[i];
      return N[N.length - 1];
    }
  };
})();
