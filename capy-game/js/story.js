/* Alle Texte und Geschichten-Daten.
   Regeln für Texte: kurze Sätze (höchstens 6-8 Wörter), pro Fenster ein Gedanke.
   Platzhalter: {mitLauf} = "den Pfeiltasten" / "dem Steuerkreuz", {drueck} = "drück die Leertaste" / "tipp den runden Knopf" */
(function () {
  'use strict';
  var KG = window.KG;

  KG.Story = {
    // Anfang des Spiels: [Sprecher, Text]
    INTRO: [
      ['schildi', 'Piet! Wach auf!'],
      ['schildi', 'Der Sturm war so groß.'],
      ['schildi', 'Deine Familie ist weg.'],
      ['piet', 'Wo sind alle nur?'],
      ['schildi', 'Wir suchen sie zusammen.'],
      ['schildi', 'Ich bin Schildi. Ich helfe dir.'],
      ['schildi', 'Erst brauchen wir Futter.'],
      ['schildi', 'Laufen geht mit {mitLauf}.'],
      ['schildi', 'Zum Tun: {drueck}.'],
      ['schildi', 'Der Futtergarten ist rechts.']
    ],

    // Tipps von Schildi, jeder nur einmal (merkt sich der Spielstand)
    HINTS: {
      dig: ['Gut gegraben, Piet!', 'Jetzt können wir säen.'],
      sow: ['Die Samen sind drin!', 'Jetzt brauchen sie Wasser.'],
      nowater: ['Das Beet ist trocken.', 'Hol Wasser am Fluss!'],
      getwater: ['Der Eimer ist voll!', 'Gieß damit die Beete.'],
      water: ['Schön nass!', 'Über Nacht wächst es weiter.'],
      harvest: ['Lecker! Das kommt in den Vorrat.', 'Sammle ganz viel.'],
      tree: ['Frisches Obst vom Baum!', 'Morgen wächst neues.'],
      sleephint: ['Wenn du müde bist,', 'geh in deinen Stall.', 'Dort steht dein Bett.']
    },

    // Wiederholbare Sätze (Schildi sagt sie, wenn nichts Neues zu lernen ist)
    TREE_EMPTY: ['Dieser Baum ist leer.', 'Morgen wächst neues Obst.'],
    WATER_FULL: ['Der Eimer ist schon voll.'],
    ALREADY_WET: ['Das Beet ist schon nass.'],

    AREA_INTRO: {
      dorf: ['Das ist das Dorf!', 'Hier wohnen Freunde.', 'Sprich mit den Kindern.'],
      schule: ['Das ist die Schule!', 'Sprich mit Frau Eule.'],
      laden: ['Der Kartenladen!', 'Sprich mit Frau Dachs.'],
      museum: ['Das Museum!', 'Sprich mit Herrn Igel.'],
      steinbruch: ['Der Steinbruch!', 'Große Felsen liegen herum.', 'Sprich mit Herrn Murmel.'],
      hoehle: ['Die Kristallhöhle!', 'Hier leuchten Kristalle.', 'Lies die Tafel an der Wand.'],
      sumpf: ['Der Sumpf! Hier ist es feucht.', 'Ob Opa hier ist?', 'Am Boden glitzert es.', 'Das sind vielleicht Edelsteine!']
    },

    DOOR_ASK: 'Schlafen gehen?',
    DOOR_YES: 'Ja, schlafen',
    DOOR_NO: 'Noch nicht',

    SIGNS: {
      stall: ['Das ist dein Stall.', 'Er ist noch ganz leer.'],
      wegweiserDorf: ['Zum Dorf geht es hier lang.', 'Dort wohnen Freunde.'],
      wegweiserFarm: ['Zurück zur Farm geht es hier.'],
      wegweiserSumpf: ['Hier geht es zum Sumpf.', 'Dort ist es feucht!'],
      garten: ['Das ist der Futtergarten.', 'Hier wächst unser Futter.'],
      karotte: ['Hier wachsen Möhren.'],
      kohl: ['Hier wächst Kohl.'],
      kuerbis: ['Hier wachsen Kürbisse.'],
      erdbeere: ['Hier wachsen Erdbeeren.']
    },

    // Jeden Morgen kommt etwas Neues im Beet dazu (in dieser Reihenfolge, dann von vorn)
    SURPRISES: [
      { id: 'schmetterling', neu: 'Neu im Beet: ein Schmetterling!', pick: ['Ein Schmetterling!', 'Er flattert davon. Tschüss!'] },
      { id: 'marienkaefer', neu: 'Neu im Beet: ein Marienkäfer!', pick: ['Ein Marienkäfer!', 'Er bringt Glück.'] },
      { id: 'pilz', neu: 'Neu im Beet: ein Pilz!', pick: ['Ein roter Pilz!', 'Den lassen wir lieber stehen.'] },
      { id: 'schnecke', neu: 'Neu im Beet: eine Schnecke!', pick: ['Eine Schnecke!', 'Sie ist sehr langsam.'] },
      { id: 'sonnenblume', neu: 'Neu im Beet: eine Sonnenblume!', pick: ['Eine Sonnenblume!', 'Sie sieht aus wie die Sonne.'] },
      { id: 'eichel', neu: 'Neu im Beet: eine Eichel!', pick: ['Eine Eichel!', 'Daraus wird mal ein Baum.'] }
    ],

    MORNING: ['Guten Morgen, Piet!', 'Heute ist Tag {tag}.'],

    MENU: {
      title: 'Menü',
      back: 'Weiterspielen',
      book: 'Capy-Buch',
      save: 'Sicherungsdatei speichern',
      load: 'Sicherungsdatei laden',
      switchPlayer: 'Anderer Spieler',
      reset: 'Neu anfangen',
      resetAsk: 'Wirklich neu anfangen?',
      resetYes: 'Ja, neu anfangen',
      resetNo: 'Nein, weiterspielen',
      loaded: 'Spielstand geladen!',
      saved: 'Sicherungsdatei gespeichert!',
      noSave: 'Speichern im Browser geht hier nicht. Bitte nutze die Sicherungsdatei.'
    }
  };
})();
