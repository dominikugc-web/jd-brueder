'use strict';
/* Preis-Konfigurator JD Brüder
   ------------------------------------------------------------------
   Ablauf: Fahrzeug → Paket oder selbst zusammenstellen (Aufbereitung: Innen und/oder Außen, Folierung) → Noch etwas dazu? → Angebot → WhatsApp.

   ALLE PREISE STEHEN HIER OBEN (PAKETE, SITZE, SCHMUTZ, RABATT, INNEN, AUSSEN, FOLIE, WEITERE). Brutto inkl. MwSt., immer „ab“.
   p: 440                 = ein Preis für alle Fahrzeuggrößen
   p: [60, 85, 85, 95]    = [Kleinwagen, Kompakt/Mittelklasse, Oberklasse/Sportwagen, SUV/Van/Bus]
   p: null                = „auf Anfrage“ (wird nicht mitgerechnet)
   q: Herkunft des Preises (sieht nur ihr unter konfigurator.html?preise)
      'L' = Lexware-Artikel (Export 25.11.2026)
      'A' = so in euren Lexware-Angeboten AG0051–AG0079 berechnet
      'W' = bisherige Website / Firmenprofil
      'J' = von euch genannt (09.12.2026)
      'V' = Vorschlag, bitte prüfen
   Prüfansicht für die Inhaber: konfigurator.html?preise
*/

const WA_NUMMER = '4926849572269';

const GROESSEN = [
  { name: 'Kleinwagen', bsp: 'z. B. VW Polo, Opel Corsa, Fiat 500', bild: 'klein' },
  { name: 'Kompakt- und Mittelklasse', bsp: 'z. B. VW Golf, Audi A4, BMW 3er', bild: 'mittel' },
  { name: 'Oberklasse und Sportwagen', bsp: 'z. B. BMW 5er, Mercedes E-Klasse, Porsche', bild: 'ober' },
  { name: 'SUV, Van und Bus', bsp: 'z. B. VW Tiguan, BMW X5, VW Touran', bild: 'suv' },
];

// Rabatte. Sie werden nicht addiert: Mit Referenzauto gilt nur der Referenzauto-Rabatt.
const RABATT = {
  kombi: 0.10,     // Selbst zusammengestellt, Innen UND Außen gewählt: 10 % auf Innen und Außen        q: V
  zugabe: 0.20,    // Nur Innen gewählt → Außenwäsche 20 % günstiger, nur Außen gewählt → Saugen 20 % günstiger  q: V
  referenz: 0.20,  // Referenzauto (Aktion auf der Startseite)
};

// Verschmutzung: Aufschlag auf den Reinigungsanteil (innen: Innenraum und Sitze, außen: die Wäsche)
const SCHMUTZ = {
  innen: [
    { name: 'Normal', text: 'Staub, Krümel, leichte Gebrauchsspuren', faktor: 1 },
    { name: 'Mittel', text: 'Flecken auf Teppich und Sitzen, Tierhaare, Sand', faktor: 1.25 },        // q: V
    { name: 'Stark', text: 'Viele Flecken, festgetretener Schmutz, Gerüche', faktor: 1.5 },          // q: V
  ],
  aussen: [
    { name: 'Sauber', text: 'Staub und leichter Straßenschmutz', faktor: 1 },
    { name: 'Mittel', text: 'Insekten, Vogelkot, Bremsstaub, Dreck an den Seiten', faktor: 1.2 },   // q: V
    { name: 'Sehr dreckig', text: 'Lehm und Matsch, lange nicht gewaschen', faktor: 1.4 },           // q: V
  ],
};

// Polster- und Sitzaufbereitung: Preis je Sitz
const SITZE = [
  { id: 'stoff', name: 'Stoffsitze shampoonieren', kurz: 'Stoffsitze', p: 25, q: 'J' },
  { id: 'teilleder', name: 'Teilledersitze reinigen', kurz: 'Teilledersitze', p: 30, q: 'J' },
  { id: 'leder', name: 'Ledersitze reinigen', kurz: 'Ledersitze', p: 25, q: 'J' },
  { id: 'lederpflege', name: 'Ledersitze reinigen und pflegen', kurz: 'Ledersitze mit Pflege', p: 27.5, q: 'J' },
  { id: 'alcantara', name: 'Alcantara-Sitze reinigen', kurz: 'Alcantara-Sitze', p: 30, q: 'J' },
];

// Die drei Pakete. anteil = Reinigungsanteil, auf den der Verschmutzungs-Aufschlag gerechnet wird.
const PAKETE = [
  {
    id: 'p1', name: 'Innenraum', kurz: 'Nur innen, gründlich mit Trockeneis', dauer: 'ca. 3 bis 4 Std.',
    p: [199, 226, 249, 269], q: 'L', innen: true, aussen: false,
    anteil: { innen: [199, 226, 249, 269] },
    innenInhalt: ['Gründlich saugen, auch Kofferraum und Fußmatten', 'Kunststoffe reinigen und pflegen', 'Trockeneis für Ritzen, Lüftung und Sitzschienen', 'Scheiben innen'],
    aussenInhalt: [],
  },
  {
    id: 'p2', name: 'Innen & Außen', kurz: 'Mit Handwäsche und Finish-Politur', dauer: 'ca. 8 bis 10 Std.', badge: 'Beliebt',
    p: [440, 440, 490, 490], q: 'L', innen: true, aussen: true,
    anteil: { innen: [129, 149, 169, 179], aussen: [60, 85, 85, 95] },
    karte: ['Innenraum saugen, Kunststoffe reinigen und pflegen', 'Intensive Handwäsche mit Reinigungsknete', 'One-Step: einstufige Finish-Politur für Glanz', 'Sprühversiegelung', 'Glas und Kunststoffe außen'],
    innenInhalt: ['Innenraumreinigung: saugen, Kunststoffe reinigen und pflegen', 'Scheiben und Kunststoffe innen'],
    aussenInhalt: ['Intensive Handwäsche', 'Felgen und Radkästen', 'Lackreinigung mit Knete', 'One-Step: einstufige Finish-Politur für Glanz', 'Sprühversiegelung', 'Glas und Kunststoffe außen'],
  },
  {
    id: 'p3', name: 'Große Aufbereitung', kurz: '1,5-Step-Politur, Leder, Wachs', dauer: 'ca. 15 bis 17 Std.',
    p: [970, 970, 1020, 1020], q: 'L', innen: true, aussen: true, leder: true,
    karte: ['Innenraum, Handwäsche und Knete wie bei „Innen & Außen“', '1,5-Step-Politur: Kratzer weg, Hochglanz', 'Carnauba-Wachs für Tiefenglanz', 'Leder- und Teilledersitze reinigen und pflegen', 'Reifen- und Gummipflege'],
    anteil: { innen: [129, 149, 169, 179], aussen: [60, 85, 85, 95] },
    innenInhalt: ['Innenraumreinigung: saugen, Kunststoffe reinigen und pflegen', 'Scheiben und Kunststoffe innen', 'Leder- und Teilledersitze reinigen und pflegen'],
    aussenInhalt: ['Intensive Handwäsche', 'Felgen und Radkästen', 'Lackreinigung mit Knete', '1,5-Step-Politur: Kratzer weg, Hochglanz', 'Carnauba-Wachs für Tiefenglanz', 'Reifen- und Gummipflege'],
  },
];

const s = {
  groesse: null, start: null, selbst: new Set(), aufb: '', mehr: new Set(), wahl: {}, zugabe: new Set(),
  schmutz: { innen: 0, aussen: 0 }, sitzArt: '', sitzAnzahl: 5, referenz: false, name: '', auto: '', ort: '', notiz: '',
};
const hat = (_, g, id) => !!s.wahl[g]?.has(id);
const paket = () => PAKETE.find((p) => p.id === s.start);
const selbst = () => s.start === 'selbst';
const aufb = (...arten) => selbst() && s.selbst.has('aufb') && arten.includes(s.aufb);
const mitInnen = () => !!paket() || aufb('beides', 'innen');
const mitAussen = () => !!paket()?.aussen || aufb('beides', 'aussen');
const mitFolie = () => selbst() && s.selbst.has('folie');
const mitInterieur = () => selbst() && s.selbst.has('interieur');
const mitPpf = () => selbst() && s.selbst.has('ppf');
const ppfGross = () => hat(s, 'ppf', 'pf') || hat(s, 'ppf', 'pff') || hat(s, 'ppf', 'pk');
const ppfKomplett = () => hat(s, 'ppf', 'pk');
const LEDER = ['teilleder', 'leder', 'lederpflege'];
// Politurpreise: von euch genannt für Mittelklasse (300 / 630 / 900 / 1.200 €), andere Größen abgestuft
const POLITUR = {
  p1: [270, 300, 345, 345],
  p15: [565, 630, 725, 725],
  p2: [810, 900, 1035, 1035],
  p3: [1080, 1200, 1380, 1380],
};
const POLITUR_STUFE = { p0: 0, p1: 1, p15: 2, p2: 3, p3: 4 };
const politurAb = (n) => () => {
  const st = POLITUR_STUFE[[...(s.wahl.politur || [])][0]] ?? 0;
  return st >= n ? '' : n === 1 ? 'nur mit Politur' : 'erst ab der 1,5-Step-Politur';
};

const INNEN = {
  id: 'innen', name: 'Innenraum', icon: 'innen',
  titel: 'Innenraum',
  text: 'Wählen Sie, wie gründlich, welche Sitze wir aufbereiten und wie verschmutzt der Innenraum ist.',
  gueltig: () => !!paket() || !hat(s, 'innen', 'inur') || !!s.sitzArt || !!s.wahl['innen-plus']?.size,
  gruppen: [
    { id: 'innen-paket', typ: 'paket', bereich: 'innen', zeig: () => !!paket() },
    {
      id: 'innen', typ: 'eins', pflicht: true, zeig: selbst, titel: 'Umfang', schmutz: 'innen', items: [
        { id: 'isaug', name: 'Schnell: aussaugen und auswischen', info: 'Saugen mit Fußmatten, Kunststoffe feucht abwischen', p: [95, 110, 120, 130], q: 'JV' },
        { id: 'igr', name: 'Gründliche Innenreinigung', info: 'Saugen bis in die Ritzen, Kunststoffe reinigen und pflegen, Scheiben innen', p: [130, 155, 170, 185], q: 'JV' },
        { id: 'inur', name: 'Nur Polster und Sitze', p: 0, q: '' },
      ],
    },
    {
      id: 'sitze', typ: 'sitze', titel: 'Polster- und Sitzaufbereitung',
      text: 'Bei Ledersitzen reinigen wir das Lenkrad kostenlos mit. Ab zwei Ledersitzen reinigen wir auch die Türverkleidungen mit Lederreiniger in der Tiefe, wenn sie mit Leder bezogen sind.',
    },
    { id: 'schmutz-innen', typ: 'schmutz', bereich: 'innen', titel: 'Wie verschmutzt ist der Innenraum?', text: 'Teppich, Sitze und Kunststoffe zusammen betrachtet. Unsicher? Wir sehen es auf Ihren Fotos.' },
    {
      id: 'innen-plus', typ: 'mehr', titel: 'Dazu buchen', items: [
        {
          id: 'ozon', name: 'Ozonbehandlung gegen Gerüche', info: 'Neutralisiert Gerüche, z. B. von Rauch oder Tieren. Nur zusammen mit der größten Innenaufbereitung: gründliche Reinigung und alle Sitze mit dem Sprühextraktionsgerät. Sonst bleibt der Geruch in Polstern und Teppich.', p: 100, q: 'J',
          braucht: () => ((paket() || hat(s, 'innen', 'igr')) && s.sitzArt ? '' : 'nur mit gründlicher Reinigung und Sitzaufbereitung'),
        },
      ],
    },
  ],
};

const AUSSEN = {
  id: 'aussen', name: 'Außen', icon: 'waesche',
  titel: 'Außen',
  text: 'Nur waschen oder mit Politur für mehr Glanz. Je mehr Polierstufen, desto mehr Kratzer verschwinden und desto stärker glänzt Ihr Auto.',
  gruppen: [
    { id: 'aussen-paket', typ: 'paket', bereich: 'aussen', zeig: () => !!paket() },
    {
      id: 'waesche', typ: 'eins', pflicht: true, zeig: selbst, titel: 'Wäsche', schmutz: 'aussen',
      text: 'Vor einer Politur reicht die einfache Handwäsche, wenn das Auto nicht stark verschmutzt ist.',
      items: [
        { id: 'hw', name: 'Einfache Handwäsche', info: 'Vorwäsche mit Schaum, Handwäsche, Felgen von außen, trocknen', p: [55, 65, 70, 80], q: 'JV', braucht: () => (!politurAb(1)() && s.schmutz.aussen === 2 ? 'Bei sehr dreckigem Auto ist vor der Politur die intensive Wäsche nötig' : '') },
        { id: 'hw3', name: 'Intensive Handwäsche', info: '3-Eimer-Methode mit Reinigungsknete, Teer und Insektenreste weg', p: [110, 130, 145, 155], q: 'JV' },
        { id: 'hwf', name: 'Intensive Handwäsche mit Flugrostentfernung', info: 'Pflicht, wenn der Lack Flugrost hat und poliert werden soll', p: [150, 175, 195, 210], q: 'JV' },
      ],
    },
    {
      id: 'politur', typ: 'eins', pflicht: true, zeig: selbst, titel: 'Politur',
      text: 'Hat der Lack Flugrost, polieren wir nur zusammen mit der Wäsche mit Flugrostentfernung.',
      items: [
        { id: 'p0', stufe: 0, name: 'Nur waschen, keine Politur', p: 0, q: '' },
        { id: 'p1', key: 'politur', stufe: 1, name: 'One-Step: einstufige Finish-Politur', info: 'Frischt den Lack auf und bringt Glanz. Entfernt keine tieferen Kratzer, höchstens leichte Kratzer aus der Waschstraße.', p: POLITUR.p1, q: 'JV' },
        { id: 'p15', key: 'politur', stufe: 2, name: '1,5-Step-Politur', info: 'Entfernt Kratzer und bringt Hochglanz', p: POLITUR.p15, q: 'JV' },
        { id: 'p2', key: 'politur', stufe: 3, name: '2-Step-Politur', info: 'Noch mehr Kratzer weg, noch mehr Glanz', p: POLITUR.p2, q: 'JV' },
        { id: 'p3', key: 'politur', stufe: 4, name: '3-Step-Politur: Ultraglanz', info: 'Maximale Tiefe und Spiegelung', p: POLITUR.p3, q: 'JV' },
      ],
    },
    {
      id: 'versiegelung', typ: 'eins', pflicht: true, zeig: selbst, titel: 'Schutz für den Lack',
      text: 'Sprühversiegelung geht bei jeder Wäsche. Wachs ab der One-Step-Politur, Keramik ab der 1,5-Step-Politur.',
      standard: () => 'v0',
      items: [
        { id: 'v0', name: 'Ohne Versiegelung', p: 0, q: '' },
        { id: 'vspray', name: 'Sprühversiegelung', info: 'schneller Glanz und Abperleffekt für einige Wochen', p: [25, 30, 35, 35], q: 'JV' },
        { id: 'vwachs', name: 'Hochwertiges Carnauba-Wachs', info: 'warmer Tiefenglanz, hält ca. 3 bis 6 Monate', p: [149, 169, 189, 189], q: 'V', braucht: politurAb(1) },
        { id: 'vker', name: 'Keramikversiegelung', info: 'Labocosmetica, hält bis zu 4 Jahre', p: [690, 770, 890, 890], q: 'JV', braucht: politurAb(2) },
      ],
    },
    { id: 'schmutz-aussen', typ: 'schmutz', bereich: 'aussen', titel: 'Wie dreckig ist das Auto außen?', text: 'Gilt für die Wäsche. Politur und Versiegelung hängen vom Lackzustand ab, nicht vom Dreck. Bei Stufe 3 ist vor einer Politur die intensive Wäsche nötig.' },
    {
      id: 'aussen-plus', typ: 'mehr', titel: 'Dazu buchen', items: [
        { id: 'scheiben', name: 'Scheiben putzen, innen und außen', p: 30, q: 'J', inkl: () => !!paket() },
        { id: 'felgenab', name: 'Felgen abbauen und Unterbodenwäsche', info: 'Kein Felgenreiniger in der Bremsanlage, Unterboden gegen Rost gereinigt', p: 238, q: 'L' },
        { id: 'motor', exkl: 'motor', name: 'Motorwäsche mit Shampoo', info: 'Hinweis: Bei der Motorwäsche mit Wasser haften wir nicht für Schäden an Motor und Elektrik. Schonender ist Trockeneis.', p: 80, q: 'J' },
        { id: 'motoreis', exkl: 'motor', name: 'Motorwäsche mit Trockeneis', info: 'Ohne Chemie und ohne Wasser, schonend für Motor und Elektrik', p: 110, q: 'J' },
      ],
    },
  ],
};

// Folierung: nur Farbfolie (neue Farbe). Steinschlagschutzfolie (PPF) ist ein eigener Bereich, siehe PPF.
const FOLIE = {
  id: 'folie', name: 'Folierung', icon: 'folie',
  titel: 'Folierung mit Farbfolie',
  text: 'Neue Farbe für Ihr Auto, ganz oder in Teilen. Vor jeder Folierung waschen wir das Auto gründlich, damit kein Staubkorn unter die Folie kommt.',
  gueltig: () => !hat(s, 'voll', 'vk') || !!s.wahl.teil?.size || !!s.wahl.toenung?.size,
  gruppen: [
    {
      id: 'folie-vor', typ: 'fest', titel: 'Vorbereitung, immer dabei', items: [
        { id: 'fvw', key: 'folievor', zeile: 'Vorbereitung: gründliche 3-Eimer-Handwäsche, Knete, Entfetten', name: 'Gründliche 3-Eimer-Handwäsche, Knete, Entfetten', info: 'damit die Folie sauber hält und kein Staubkorn darunter kommt', p: 416.5, q: 'L' },
      ],
    },
    {
      id: 'folie-art', typ: 'eins', pflicht: true, titel: 'Welche Oberfläche?', items: [
        { id: 'fa-glanz', name: 'Glänzend', p: 0, q: '' },
        { id: 'fa-matt', name: 'Matt oder satin', p: 0, q: '' },
      ],
    },
    {
      id: 'voll', typ: 'eins', pflicht: true, titel: 'Ganzes Auto oder Teile?', items: [
        { id: 'vf', name: 'Vollfolierung Farbwechsel', info: 'alle lackierten Flächen in Ihrer Wunschfarbe', p: [1890, 2290, 2990, 3490], q: 'L' },
        { id: 'vk', name: 'Nur einzelne Teile', info: 'unten auswählen', p: 0, q: '' },
        { id: 've', name: 'Chrom-, Effekt- oder Sonderfolie', info: 'Preis je nach Folie', p: null, q: 'L' },
      ],
    },
    {
      id: 'teil', typ: 'mehr', titel: 'Einzelne Teile', items: [
        { id: 'tspiegel', name: 'Spiegelkappen, Paar', p: 129, q: 'L', inkl: () => hat(s, 'voll', 'vf') },
        { id: 'tdach', name: 'Dach', p: 349, q: 'L', inkl: () => hat(s, 'voll', 'vf') },
        { id: 'thaube', name: 'Motorhaube', p: 349, q: 'L', inkl: () => hat(s, 'voll', 'vf') },
        { id: 'tchrom', name: 'Chrome Delete', info: 'Fensterleisten in Schwarz', p: 399, q: 'L' },
      ],
    },
    {
      id: 'folie-politur', typ: 'eins', pflicht: true, zeig: () => hat(s, 'folie-art', 'fa-glanz'), titel: 'Vorher polieren? Sie entscheiden',
      text: 'Bei glänzender Folie können Sie den Lack vorher polieren lassen. Bei matter Folie ist das nicht nötig.',
      items: [
        { id: 'fp0', stufe: 0, name: 'Ohne Politur', p: 0, q: '' },
        { id: 'fp1', key: 'politur', stufe: 1, zeile: 'Politur vor der Folie: One-Step', name: 'One-Step: einstufige Finish-Politur', p: POLITUR.p1, q: 'JV' },
        { id: 'fp15', key: 'politur', stufe: 2, zeile: 'Politur vor der Folie: 1,5-Step', name: '1,5-Step-Politur', p: POLITUR.p15, q: 'JV' },
        { id: 'fp2', key: 'politur', stufe: 3, zeile: 'Politur vor der Folie: 2-Step', name: '2-Step-Politur', p: POLITUR.p2, q: 'JV' },
        { id: 'fp3', key: 'politur', stufe: 4, zeile: 'Politur vor der Folie: 3-Step', name: '3-Step-Politur: Ultraglanz', p: POLITUR.p3, q: 'JV' },
      ],
    },
    {
      id: 'folie-plus', typ: 'mehr', titel: 'Dazu buchen', items: [
        { id: 'fker', key: 'folieker', zeile: 'Folie keramisch versiegeln', name: 'Folie keramisch versiegeln', info: 'Schmutz haftet schlechter, die Folie bleibt länger schön', p: 500, q: 'J' },
      ],
    },
    {
      id: 'toenung', typ: 'mehr', titel: 'Scheiben', items: [
        { id: 'ttoen', name: 'Scheibentönung hinten', info: 'Seiten- und Heckscheibe, mit Prüfzeichen', p: 220, q: 'W' },
        { id: 'tkeil', name: 'Blendstreifen Frontscheibe (SunTek)', p: 166.6, q: 'L' },
      ],
    },
  ],
};

// Steinschlagschutzfolie (PPF): eigener Bereich. Lexware-Preise gelten für Hochglanz-PPF,
// matt und eingefärbt mit Aufschlag (Vorschlag, bitte prüfen).
const PPF_AUFSCHLAG = { 'pa-glanz': 1, 'pa-matt': 1.15, 'pa-farbe': 1.4 }; // q: V
const ppfMal = (preise) => () => {
  const f = PPF_AUFSCHLAG[[...(s.wahl['ppf-art'] || [])][0]] ?? 1;
  const mal = (x) => (f === 1 ? x : Math.round((x * f) / 10) * 10);
  return Array.isArray(preise) ? preise.map(mal) : mal(preise);
};
const PPF = {
  id: 'ppf', name: 'Steinschlagschutzfolie', icon: 'ppf',
  titel: 'Steinschlagschutzfolie (PPF)',
  text: 'Durchsichtige oder eingefärbte Schutzfolie gegen Steinschläge, Kratzer und Insekten. Vorher waschen wir das Auto immer gründlich.',
  gueltig: () => !hat(s, 'ppf', 'pt') || !!s.wahl['ppf-teile']?.size,
  gruppen: [
    {
      id: 'ppf-vor', typ: 'fest', titel: 'Vorbereitung, immer dabei', items: [
        { id: 'pvw', key: 'folievor', zeile: 'Vorbereitung: gründliche 3-Eimer-Handwäsche, Knete, Entfetten', name: 'Gründliche 3-Eimer-Handwäsche, Knete, Entfetten', info: 'damit kein Staubkorn unter die Folie kommt', p: () => (ppfKomplett() ? 416.5 : 216.5), q: 'A' },
      ],
    },
    {
      id: 'ppf-art', typ: 'eins', pflicht: true, titel: 'Welche PPF?', items: [
        { id: 'pa-glanz', name: 'Hochglanz', info: 'durchsichtig, der Lack glänzt wie neu', p: 0, q: '' },
        { id: 'pa-matt', name: 'Matt', info: 'durchsichtig, macht glänzenden Lack matt', p: 0, q: '' },
        { id: 'pa-farbe', name: 'Eingefärbte PPF', info: 'Schutzfolie und neue Farbe in einem, die teuerste Variante', p: 0, q: '' },
      ],
    },
    {
      id: 'ppf', typ: 'eins', pflicht: true, titel: 'Umfang', bild: 'ppf', items: [
        { id: 'pf', zeile: 'Steinschlagschutzfolie Frontpaket', name: 'Frontpaket', info: 'Stoßfänger, Motorhaube vorn, Kotflügelkanten, Spiegel', p: ppfMal([990, 1090, 1190, 1190]), q: 'L' },
        { id: 'pff', zeile: 'Steinschlagschutzfolie Full Front', name: 'Full Front', info: 'Motorhaube und Kotflügel ganz, Stoßfänger, Spiegel, Scheinwerfer', p: ppfMal([1990, 2190, 2390, 2390]), q: 'L' },
        { id: 'pk', zeile: 'Steinschlagschutzfolie, komplettes Auto', name: 'Komplettes Auto', info: 'alle lackierten Flächen', p: ppfMal([4990, 4990, 5990, 5990]), q: 'L' },
        { id: 'pt', name: 'Nur einzelne Teile', info: 'unten auswählen', p: 0, q: '' },
      ],
    },
    {
      id: 'ppf-teile', typ: 'mehr', titel: 'Einzelne Teile', items: [
        { id: 'ps', name: 'Scheinwerfer, Paar', p: ppfMal(199), q: 'L', inkl: () => hat(s, 'ppf', 'pff') || ppfKomplett() },
        { id: 'pl', name: 'Ladekante', p: ppfMal(199), q: 'L', inkl: ppfKomplett },
        { id: 'ph', name: 'Stoßstange hinten', p: ppfMal(714), q: 'L', inkl: ppfKomplett },
      ],
    },
    {
      id: 'ppf-politur', typ: 'eins', pflicht: true, zeig: () => hat(s, 'ppf-art', 'pa-glanz'), titel: 'Vorher polieren? Sie entscheiden',
      text: 'Unter Hochglanz-PPF sieht man den Lack, wie er ist. Mit Politur vorher glänzt Ihr Auto unter der Folie stärker. Möglich ab der 1,5-Step-Politur.',
      items: [
        { id: 'pp0', stufe: 0, name: 'Ohne Politur', p: 0, q: '' },
        { id: 'pp15', key: 'politur', stufe: 2, zeile: 'Politur vor der PPF: 1,5-Step', name: '1,5-Step-Politur', info: 'Kratzer weg, Hochglanz', p: POLITUR.p15, q: 'JV' },
        { id: 'pp2', key: 'politur', stufe: 3, zeile: 'Politur vor der PPF: 2-Step', name: '2-Step-Politur', p: POLITUR.p2, q: 'JV' },
        { id: 'pp3', key: 'politur', stufe: 4, zeile: 'Politur vor der PPF: 3-Step', name: '3-Step-Politur: Ultraglanz', p: POLITUR.p3, q: 'JV' },
      ],
    },
    {
      id: 'ppf-plus', typ: 'mehr', titel: 'Dazu buchen', items: [
        { id: 'pker', zeile: 'PPF keramisch versiegeln', name: 'Folie keramisch versiegeln', info: 'auf jeder PPF möglich, Schmutz haftet schlechter', p: 500, q: 'J' },
      ],
    },
  ],
};

// Interieur-Veredelung: eigener Bereich unter „Selbst zusammenstellen“
// Preise: Mitte aus Lexware (Sternenhimmel 1.290 €, Ambiente 890 €), Abstufung nach Marktpreisen deutscher Einbauer (Dez. 2026)
const INTERIEUR = {
  id: 'interieur', name: 'Interieur-Veredelung', icon: 'stern',
  titel: 'Interieur-Veredelung',
  text: 'Sternenhimmel, Ambientebeleuchtung und Zierteile. Wir bauen alles sauber ein, Kabel unsichtbar verlegt.',
  gueltig: () => ['sternenhimmel', 'ambiente'].some((g) => [...(s.wahl[g] || [])].some((id) => !id.endsWith('0'))) || !!s.wahl['interieur-plus']?.size,
  gruppen: [
    {
      id: 'sternenhimmel', typ: 'eins', pflicht: true, titel: 'Sternenhimmel',
      text: 'Wie viele Sterne passen? Faustregel: 100 bis 150 Sterne pro Quadratmeter Dach. Kleinwagen etwa 150 bis 225, Kompakt- und Mittelklasse 200 bis 300, SUV und Kombi 250 bis 450 Sterne.',
      items: [
        { id: 'sh0', name: 'Kein Sternenhimmel', p: 0, q: '' },
        { id: 'sh1', zeile: 'Sternenhimmel Klassik', name: 'Klassik', info: 'ca. 200 Sterne in Weiß, dimmbar, mit Fernbedienung', p: [790, 890, 990, 1090], q: 'V' },
        { id: 'sh2', zeile: 'Sternenhimmel Premium RGB', name: 'Premium RGB', info: 'ca. 300 bis 450 Sterne, Farben und Funkeln per App', p: [1190, 1290, 1390, 1490], q: 'L' },
        { id: 'sh3', zeile: 'Sternenhimmel Deluxe mit Sternschnuppen', name: 'Deluxe mit Sternschnuppen', info: 'ca. 500 bis 800 Sterne, Sternschnuppen-Effekt, Musik-Modus', p: [1690, 1790, 1990, 2190], q: 'V' },
        { id: 'shx', zeile: 'Sternenhimmel mit eigenem Motiv oder Logo', name: 'Eigenes Motiv oder Logo', info: 'z. B. Sternbild oder Firmenlogo im Himmel', p: null, q: '' },
      ],
    },
    {
      id: 'ambiente', typ: 'eins', pflicht: true, titel: 'Ambientebeleuchtung',
      items: [
        { id: 'am0', name: 'Keine Ambientebeleuchtung', p: 0, q: '' },
        { id: 'am1', zeile: 'Ambientebeleuchtung Basis', name: 'Basis', info: 'Lichtleisten in Armaturenbrett und vorderen Türen, Farbe wählbar', p: [490, 590, 690, 690], q: 'V' },
        { id: 'am2', zeile: 'Digitale RGB-Ambientebeleuchtung', name: 'Digitale RGB', info: 'Armaturenbrett und alle Türen, 64 Farben, Farbverläufe per App', p: [790, 890, 990, 990], q: 'L' },
        { id: 'am3', zeile: 'Ambientebeleuchtung komplett', name: 'Komplett', info: 'wie Digitale RGB, dazu Fußraum, Mittelkonsole und Luftdüsen', p: [1290, 1490, 1690, 1690], q: 'V' },
      ],
    },
    {
      id: 'interieur-plus', typ: 'mehr', titel: 'Dazu buchen', items: [
        { id: 'interior', name: 'Zierleisten innen folieren', info: 'z. B. in Klavierlack-Schwarz, Carbon- oder Holzoptik', p: 250, q: 'L' },
      ],
    },
  ],
};

// Zugabe mit 20 %: wird im Angebot angeboten, wenn nur Innen oder nur Außen gebucht ist
const ZUGABE = {
  hw: { bereich: 'Außen', name: 'Handwäsche außen', p: AUSSEN.gruppen[1].items[0].p, frage: 'Außen gleich mitwaschen?' },
  isaug: { bereich: 'Innenraum', name: 'Innenraum aussaugen und auswischen', p: INNEN.gruppen[1].items[0].p, frage: 'Innen gleich mitmachen?' },
};

// „Noch etwas dazu?“
const WEITERE = [
  {
    id: 'felgen', name: 'Felgen', kurz: 'Polieren und keramisch versiegeln', icon: 'felgen',
    titel: 'Felgen',
    text: 'Wir bauen die Felgen ab, damit wir überall hinkommen und kein Reiniger in die Bremsen gelangt.',
    gruppen: [
      {
        id: 'felgen-plus', typ: 'eins', pflicht: true, titel: 'Was soll gemacht werden?', items: [
          { id: 'fpk', zeile: 'Felgen abbauen, polieren und keramisch versiegeln, 4 Räder à 85 €', name: 'Abbauen, polieren und keramisch versiegeln', info: '85 € je Rad, für alle 4 Räder', p: 340, q: 'J' },
          { id: 'fneu', zeile: 'Neue Felgen keramisch versiegeln, 4 Räder à 50 €', name: 'Neue Felgen: nur keramisch versiegeln', info: '50 € je Rad, für alle 4 Räder', p: 200, q: 'J' },
        ],
      },
    ],
  },
  {
    id: 'cabrio', name: 'Cabrio-Verdeck', kurz: 'Reinigen und imprägnieren', icon: 'extras',
    titel: 'Cabrio-Verdeck',
    text: 'Ein Stoffverdeck braucht mindestens zwei gründliche Wäschen, bevor wir es imprägnieren. Danach perlt Wasser wieder ab.',
    gruppen: [
      {
        id: 'cabrio-fest', typ: 'fest', titel: 'Das ist dabei', items: [
          { id: 'cw', zeile: 'Cabrio-Verdeck gründlich waschen, 2 Durchgänge, zzgl. Material', name: 'Verdeck gründlich waschen, 2 Durchgänge', info: 'zzgl. Material nach Verbrauch', p: 120, q: 'J' },
          { id: 'ci', zeile: 'Cabrio-Verdeck imprägnieren', name: 'Verdeck imprägnieren', p: 200, q: 'J' },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */

const ICONS = {
  paket: '<path d="M4 7.5 12 3.5l8 4v9l-8 4-8-4z"/><path d="M4 7.5l8 4 8-4M12 11.5v9"/>',
  waesche: '<path d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z"/><path d="M9.2 14.5a2.8 2.8 0 0 0 2.8 2.8"/>',
  lack: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.4 2.4M15.3 15.3l2.4 2.4M6.3 17.7l2.4-2.4M15.3 8.7l2.4-2.4"/>',
  felgen: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.3"/><path d="M12 3.5v6.2M12 14.3v6.2M3.5 12h6.2M14.3 12h6.2"/>',
  innen: '<path d="M8.5 3.5h5a2 2 0 0 1 2 2v8h-7z"/><path d="M6 13.5h12l-1.2 4H7.2zM8 17.5v3M16 17.5v3"/>',
  ppf: '<path d="M12 3.2 19 6v5.2c0 4.6-3 8-7 9.6-4-1.6-7-5-7-9.6V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  folie: '<path d="M4 7.5 12 3.5l8 4-8 4z"/><path d="m4 12 8 4 8-4M4 16.5l8 4 8-4"/>',
  druck: '<path d="M7 8.5V3.5h10v5"/><path d="M7 17H4.5v-7.5h15V17H17"/><path d="M7 14h10v6.5H7z"/>',
  extras: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
  stern: '<path d="m12 3.5 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

// Seitenansichten der vier Fahrzeuggrößen (Zeichnung, kein Foto)
const AUTOS = {
  klein: { d: 'M16 37V28q1-6 9-7l11-9q3-2 8-2h20q7 0 11 8l2 3q10 1 12 7v9z', r: [[32, 37], [84, 37]] },
  mittel: { d: 'M6 37v-9q1-5 13-6l15-10q4-2 10-2h22q7 0 13 8l2 3 17 2q8 2 8 7v7z', r: [[26, 37], [90, 37]] },
  ober: { d: 'M2 37v-8q2-4 15-5l18-10q5-2 12-2h22q8 0 14 7l2 3 21 3q8 1 8 6v6z', r: [[24, 37], [96, 37]] },
  suv: { d: 'M6 37V22q1-5 10-6l12-9q3-2 9-2h46q7 0 11 8l2 4 12 2q6 1 6 7v11z', r: [[28, 37], [90, 37]], gross: 1 },
};
const autoSvg = (k) => {
  const a = AUTOS[k];
  const rr = a.gross ? 8.5 : 7.5;
  return `<svg class="kf-car" viewBox="0 0 120 48" aria-hidden="true"><path d="${a.d}" fill="currentColor" opacity=".22" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    + a.r.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#000" stroke="currentColor" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${rr / 2.6}" fill="currentColor"/>`).join('') + '</svg>';
};

// Glanzgrad: Lackfläche mit Spiegelung. Mehr Stufen = schärfere Spiegelung, weniger Kratzerkreise.
const glanzSvg = (stufe) => {
  const blur = [7, 5, 3, 1.5, .4][stufe];
  const swirls = [.5, .32, .18, .07, 0][stufe];
  const id = 'g' + stufe + Math.random().toString(36).slice(2, 7);
  const kreise = swirls ? [[22, 26, 9], [40, 18, 12], [52, 30, 7], [30, 12, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width=".5" stroke-dasharray="2 1.6" opacity="${swirls}"/>`).join('') : '';
  return `<svg class="kf-glanz" viewBox="0 0 64 44" aria-hidden="true"><defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}"/></filter>`
    + `<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient></defs>`
    + `<rect width="64" height="44" rx="6" fill="url(#${id}l)"/>`
    + `<g filter="url(#${id})"><path d="M-4 30 L30 -4 L40 -4 L6 30z" fill="#fff" opacity="${.35 + stufe * .12}"/><path d="M20 48 L56 12 L60 12 L24 48z" fill="#fff" opacity="${.15 + stufe * .08}"/></g>`
    + kreise + '</svg>';
};
const glanzPunkte = (stufe) => `<span class="kf-dots" aria-label="Glanz ${stufe} von 4">${[1, 2, 3, 4].map((i) => `<i class="${i <= stufe ? 'on' : ''}"></i>`).join('')}</span>`;

// Schmutzgrad: Sitz als Zeichnung mit mehr oder weniger Flecken
const schmutzSvg = (g) => {
  const krumen = [[30, 62], [52, 66], [41, 70], [60, 60], [24, 68]].slice(0, 2 + g * 1).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#c9b48a"/>`).join('');
  const flecken = g >= 1 ? `<ellipse cx="45" cy="64" rx="${g === 1 ? 6 : 9}" ry="${g === 1 ? 3 : 4.5}" fill="#6b5536" opacity=".85"/><ellipse cx="38" cy="30" rx="${g === 1 ? 4 : 7}" ry="${g === 1 ? 5 : 8}" fill="#6b5536" opacity=".7"/>` : '';
  const haare = g >= 1 ? Array.from({ length: g === 1 ? 6 : 16 }, (_, i) => {
    const x = 22 + ((i * 37) % 40), y = 18 + ((i * 23) % 52);
    return `<path d="M${x} ${y}q3 -2 6 0" stroke="#d8d2c4" stroke-width=".7" fill="none" opacity=".8"/>`;
  }).join('') : '';
  const grau = g === 2 ? '<rect x="18" y="10" width="48" height="74" fill="#5a4a32" opacity=".28"/>' : '';
  return `<svg class="kf-seat" viewBox="0 0 84 92" aria-hidden="true"><defs><clipPath id="sc${g}"><path d="M24 8h30q6 0 6 6v38H20V12q0-4 4-4zM12 52h60q5 0 4 6l-3 18q-1 6-7 6H18q-6 0-7-6l-3-18q-1-6 4-6z"/></clipPath></defs>`
    + '<path d="M24 8h30q6 0 6 6v38H20V12q0-4 4-4zM12 52h60q5 0 4 6l-3 18q-1 6-7 6H18q-6 0-7-6l-3-18q-1-6 4-6z" fill="#3a3a3a" stroke="#575757"/>'
    + '<path d="M28 14v34M40 14v34M52 14v34M22 62h40" stroke="#2c2c2c" stroke-width="1.5"/>'
    + `<g clip-path="url(#sc${g})">${grau}${flecken}${krumen}${haare}</g></svg>`;
};

// PPF: Auto von oben, die geschützten Flächen leuchten golden
const PPF_FLAECHEN = [
  ['fb', 14, 6, 92, 18, 9], ['hlL', 17, 21, 18, 7, 3], ['hlR', 85, 21, 18, 7, 3],
  ['hv', 27, 24, 66, 20, 3], ['hh', 27, 45, 66, 39, 3],
  ['kvL', 10, 24, 16, 20, 4], ['kvR', 94, 24, 16, 20, 4], ['khL', 10, 45, 16, 43, 3], ['khR', 94, 45, 16, 43, 3],
  ['spL', 1, 92, 9, 8, 3], ['spR', 110, 92, 9, 8, 3],
  ['ws', 24, 86, 72, 21, 4, 'glas'], ['dach', 26, 108, 68, 52, 4],
  ['tL', 10, 90, 14, 72, 3], ['tR', 96, 90, 14, 72, 3], ['hw', 26, 161, 68, 15, 4, 'glas'],
  ['hfL', 10, 163, 14, 44, 3], ['hfR', 96, 163, 14, 44, 3], ['hk', 26, 177, 68, 29, 3],
  ['lk', 26, 207, 68, 4, 1], ['hb', 14, 211, 92, 18, 9],
];
const ppfZonen = (s) => {
  const z = new Set();
  const add = (...a) => a.forEach((x) => z.add(x));
  if (hat(s, 'ppf', 'pf')) add('fb', 'hv', 'kvL', 'kvR', 'spL', 'spR');
  if (hat(s, 'ppf', 'pff')) add('fb', 'hv', 'hh', 'kvL', 'kvR', 'khL', 'khR', 'spL', 'spR', 'hlL', 'hlR');
  if (hat(s, 'ppf', 'pk')) PPF_FLAECHEN.forEach((f) => { if (!f[6]) z.add(f[0]); });
  if (hat(s, 'ppf-teile', 'ps')) add('hlL', 'hlR');
  if (hat(s, 'ppf-teile', 'pl')) add('lk');
  if (hat(s, 'ppf-teile', 'ph')) add('hb');
  return z;
};
const ppfSvg = (s) => {
  const z = ppfZonen(s);
  return '<svg class="kf-ppf" viewBox="-2 0 124 236" role="img" aria-label="Auto von oben, foliert werden die goldenen Flächen">'
    + PPF_FLAECHEN.map(([id, x, y, w, h, r, glas]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${glas ? 'glas' : z.has(id) ? 'on' : 'off'}"/>`).join('')
    + '<text x="60" y="3.5" text-anchor="middle">vorn</text></svg>';
};


// Außen-Verschmutzung: Auto von der Seite, sauber bis voller Matsch
const dreckSvg = (g) => {
  const a = AUTOS.mittel;
  const punkte = [[20, 31], [34, 33], [48, 30], [61, 34], [72, 31], [84, 33], [100, 31], [108, 29], [14, 29], [56, 27], [42, 35], [79, 28], [95, 35], [27, 27]];
  const n = [0, 7, 14][g];
  const spritzer = punkte.slice(0, n).map(([x, y], i) => `<circle cx="${x}" cy="${y - (i % 3)}" r="${g === 2 ? 1.8 : 1.1}" fill="#8a7350"/>`).join('');
  const matsch = g === 2 ? '<path d="M0 30q8-3 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0V48H0z" fill="#6b5536" opacity=".9"/>' : '';
  const insekten = g >= 1 ? '<circle cx="114" cy="27" r=".9" fill="#1a1a1a"/><circle cx="112" cy="29" r=".8" fill="#1a1a1a"/><circle cx="115" cy="31" r=".8" fill="#1a1a1a"/>' : '';
  const glanz = g === 0 ? '<path d="M40 14 L72 13" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><path d="M24 24 L60 23" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".3"/>' : '';
  const rad = g === 2 ? '#6b5536' : '#575757';
  return `<svg class="kf-dreck" viewBox="0 0 120 48" aria-hidden="true"><defs><clipPath id="dc${g}"><path d="${a.d}"/></clipPath></defs>`
    + `<path d="${a.d}" fill="#3a3a3a" stroke="#575757" stroke-width="1"/>`
    + `<g clip-path="url(#dc${g})">${glanz}${matsch}${spritzer}${insekten}</g>`
    + a.r.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#111" stroke="${rad}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.8" fill="${rad}"/>`).join('') + '</svg>';
};

/* ---------- Hilfen ---------- */
const params = new URLSearchParams(location.search);
const startBereich = params.get('bereich');
// Aktion Referenzauto (Link von der Startseite): alles normal zusammenstellen, beim Angebot kommen die 20 % von selbst dazu
const refAktion = params.get('aktion') === 'referenzauto';
let refGesetzt = false;
// Direkt-Links von der Startseite: Bereich ist schon gewählt, nach dem Fahrzeug geht es gleich in den Bereich
const AUFB_LINK = { 'innen-aussen': 'beides', innen: 'innen', aussen: 'aussen' };
let direkt = ['innen-aussen', 'innen', 'aussen', 'folie', 'ppf', 'interieur'].includes(startBereich);
if (AUFB_LINK[startBereich]) { s.start = 'selbst'; s.selbst.add('aufb'); s.aufb = AUFB_LINK[startBereich]; } else if (startBereich === 'interieur') { s.start = 'selbst'; s.selbst.add('interieur'); } else if (startBereich === 'ppf' || startBereich === 'folie') { s.start = 'selbst'; s.selbst.add(startBereich); } else if (startBereich && WEITERE.some((b) => b.id === startBereich)) { s.mehr.add(startBereich); s.start = 'selbst'; }

const euro = (n) => Math.round(n).toLocaleString('de-DE') + ' €';
// Preis je Sitz mit Cent, falls nötig (z. B. 27,50 €)
const euroSitz = (n) => (n % 1 ? n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €' : euro(n));
const wert = (p) => (Array.isArray(p) ? p[s.groesse ?? 1] : p);
const KERN = [INNEN, AUSSEN, FOLIE, PPF, INTERIEUR];
const alleGruppen = () => [...KERN, ...WEITERE].flatMap((b) => b.gruppen);
const gruppe = (id) => alleGruppen().find((g) => g.id === id);
const sichtbar = (g) => !g.zeig || g.zeig(s);
const wahl = (gid) => (s.wahl[gid] ||= new Set());
const preisVon = (it) => {
  const p = wert(typeof it.p === 'function' ? it.p(s) : it.p);
  return p == null ? null : Math.round(p);
};
const preisText = (p) => (p == null ? 'auf Anfrage' : p === 0 ? 'inklusive' : 'ab ' + euro(p));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (tag, attrs = {}, html = '') => {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => { if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v); });
  if (html) e.innerHTML = html;
  return e;
};

// Voreinstellung für Pflichtgruppen
const vorbelegen = (b) => b.gruppen.forEach((g) => {
  if (g.typ !== 'eins' || !g.pflicht || !sichtbar(g) || wahl(g.id).size) return;
  const std = g.standard?.(s);
  const it = g.items.find((x) => x.id === std && !x.braucht?.(s)) || g.items.find((x) => !x.braucht?.(s));
  if (it) wahl(g.id).add(it.id);
});

// Nach jeder Änderung: gesperrte oder schon enthaltene Auswahl entfernen
const aufraeumen = () => {
  alleGruppen().forEach((g) => g.items?.forEach((it) => {
    const w = s.wahl[g.id];
    if (!w?.has(it.id)) return;
    if (it.braucht?.(s) || it.inkl?.(s) || (it.mit && !hat(s, it.mit[0], it.mit[1]))) {
      w.delete(it.id);
      if (g.typ === 'eins' && g.pflicht) { w.clear(); vorbelegen({ gruppen: [g] }); }
    }
  }));
  if (mitAussen()) s.zugabe.delete('hw');
  if (mitInnen()) s.zugabe.delete('isaug');
};

/* ---------- Rechnung ---------- */
const rechnung = () => {
  const pos = [], schon = new Set();
  const P = paket();
  const add = (abschnitt, name, preis, extra = {}) => pos.push({ abschnitt, name, preis, ...extra });
  const gruppenZeilen = (b, abschnitt, basis) => b.gruppen.forEach((g) => {
    if (!sichtbar(g) || !g.items) return;
    g.items.forEach((it) => {
      if (!(g.typ === 'fest' || s.wahl[g.id]?.has(it.id))) return;
      const p = preisVon(it);
      if (p === 0 && g.typ !== 'fest') return;
      const k = it.key || it.id;
      if (schon.has(k)) return;
      schon.add(k);
      add(abschnitt, it.zeile || it.name, p);
      if (g.schmutz && p) basis[g.schmutz] += p;
    });
  });
  const basis = { innen: 0, aussen: 0 };

  if (P) {
    add('Paket', `Paket „${P.name}“`, wert(P.p), { paket: true });
    basis.innen += wert(P.anteil.innen || 0);
    basis.aussen += wert(P.anteil.aussen || 0);
  }
  if (mitInnen()) {
    gruppenZeilen(INNEN, 'Innenraum', basis);
    const st = SITZE.find((x) => x.id === s.sitzArt);
    if (st) {
      if (P?.leder && LEDER.includes(st.id)) add('Innenraum', `${st.kurz}, ${s.sitzAnzahl} Sitze, im Paket enthalten`, 0);
      else {
        const p = Math.round(st.p * s.sitzAnzahl);
        add('Innenraum', `${st.name}, ${s.sitzAnzahl} ${s.sitzAnzahl === 1 ? 'Sitz' : 'Sitze'} à ${euroSitz(st.p)}`, p);
        basis.innen += p;
      }
      if (LEDER.includes(st.id)) {
        add('Innenraum', 'Lenkrad reinigen', 0);
        if (s.sitzAnzahl >= 2) add('Innenraum', 'Türverkleidungen aus Leder tiefenreinigen, falls vorhanden', 0);
      }
    }
    const sg = s.schmutz.innen;
    if (sg && basis.innen) add('Innenraum', `Aufschlag Verschmutzung innen: Stufe ${sg + 1}, ${SCHMUTZ.innen[sg].name.toLowerCase()}`, Math.round(basis.innen * (SCHMUTZ.innen[sg].faktor - 1)));
  }
  if (mitAussen()) {
    gruppenZeilen(AUSSEN, 'Außen', basis);
    const sg = s.schmutz.aussen;
    if (sg && basis.aussen) add('Außen', `Aufschlag Verschmutzung außen: Stufe ${sg + 1}, ${SCHMUTZ.aussen[sg].name.toLowerCase()}`, Math.round(basis.aussen * (SCHMUTZ.aussen[sg].faktor - 1)));
  }
  s.zugabe.forEach((k) => { const z = ZUGABE[k]; add(z.bereich, z.name + ' (Zusatzangebot)', Math.round(wert(z.p)), { zugabe: true }); });
  if (mitFolie()) gruppenZeilen(FOLIE, 'Folierung', { innen: 0, aussen: 0 });
  if (mitPpf()) gruppenZeilen(PPF, 'Steinschlagschutzfolie', { innen: 0, aussen: 0 });
  if (mitInterieur()) gruppenZeilen(INTERIEUR, 'Interieur-Veredelung', { innen: 0, aussen: 0 });
  WEITERE.filter((b) => s.mehr.has(b.id)).forEach((b) => gruppenZeilen(b, b.name, { innen: 0, aussen: 0 }));

  const zwischen = pos.reduce((a, x) => a + (x.preis || 0), 0);
  const rabatte = [];
  if (s.referenz && zwischen) rabatte.push({ name: 'Referenzauto-Rabatt 20 %', betrag: Math.round(zwischen * RABATT.referenz) });
  else {
    pos.filter((x) => x.zugabe).forEach((x) => rabatte.push({ name: `20 % auf ${x.name.split(' (')[0]}`, betrag: Math.round(x.preis * RABATT.zugabe) }));
    if (selbst() && mitInnen() && mitAussen()) {
      const b = pos.filter((x) => ['Innenraum', 'Außen'].includes(x.abschnitt) && !x.zugabe).reduce((a, x) => a + (x.preis || 0), 0);
      if (b) rabatte.push({ name: 'Kombi-Rabatt 10 %', betrag: Math.round(b * RABATT.kombi) });
    }
  }
  const gesamt = zwischen - rabatte.reduce((a, r) => a + r.betrag, 0);
  return { pos, zwischen, rabatte, gesamt, offen: pos.filter((x) => x.preis == null).length };
};

/* ---------- Schritte ---------- */
const form = document.querySelector('[data-kf]');
const knopfWeiter = document.querySelector('[data-kf-next]');
const knopfZurueck = document.querySelector('[data-kf-back]');
const gesamtEl = document.querySelector('[data-kf-total]');
const balken = document.querySelector('[data-kf-bar]');
const schrittText = document.querySelector('[data-kf-stepn]');
const fussLeiste = document.querySelector('[data-kf-footer]');

const schritte = () => ['fahrzeug', 'start', ...(mitInnen() ? ['innen'] : []), ...(mitAussen() ? ['aussen'] : []), ...(mitFolie() ? ['folie'] : []), ...(mitPpf() ? ['ppf'] : []), ...(mitInterieur() ? ['interieur'] : []), 'mehr',
  ...WEITERE.filter((b) => s.mehr.has(b.id)).map((b) => b.id), 'angebot', 'anfrage', 'fertig'];
let jetzt = 'fahrzeug';

const kopf = (titel, text) => {
  const f = document.createDocumentFragment();
  f.append(el('h2', { class: 'kf-q', tabindex: '-1' }, esc(titel)));
  if (text) f.append(el('p', { class: 'kf-text' }, esc(text)));
  return f;
};

const renderFahrzeug = () => {
  const f = document.createDocumentFragment();
  f.append(kopf('Was für ein Auto haben Sie?', 'Die Größe bestimmt den Aufwand. Wählen Sie, was am besten passt.'));
  if (refAktion) f.append(el('p', { class: 'kf-note' }, '<strong>Bewerbung als Referenzauto:</strong> Stellen Sie alles zusammen, was Sie möchten. Am Ende ziehen wir 20 % ab. Dafür dürfen wir Fotos und Videos von Ihrem Auto zeigen, ohne lesbares Kennzeichen.'));
  const box = el('div', { class: 'kf-sizes', role: 'radiogroup', 'aria-label': 'Fahrzeuggröße' });
  GROESSEN.forEach((g, i) => {
    const l = el('label', { class: 'kf-size' });
    l.innerHTML = `<input type="radio" name="groesse" value="${i}" ${s.groesse === i ? 'checked' : ''}><span>${autoSvg(g.bild)}<b>${esc(g.name)}</b><small>${esc(g.bsp)}</small></span>`;
    box.append(l);
  });
  f.append(box, el('p', { class: 'kf-fine' }, 'Transporter, Wohnmobil oder Oldtimer? Wählen Sie die ähnlichste Größe und schreiben Sie es am Ende in die Anfrage.'));
  return f;
};

const haken = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';

const renderStart = () => {
  const f = document.createDocumentFragment();
  f.append(kopf('Paket oder selbst zusammenstellen?', `Preise für ${GROESSEN[s.groesse].name}. Im Paket ist alles günstiger als einzeln.`));
  const box = el('div', { class: 'kf-pkgs', role: 'radiogroup', 'aria-label': 'Paket wählen' });
  PAKETE.forEach((P) => {
    const l = el('label', { class: 'kf-pkg' });
    const liste = P.karte || P.innenInhalt;
    l.innerHTML = `<input type="radio" name="start" value="${P.id}" ${s.start === P.id ? 'checked' : ''}>`
      + `<span>${P.badge ? `<i class="kf-badge">${esc(P.badge)}</i>` : ''}<b>${esc(P.name)}</b><small>${esc(P.kurz)}</small>`
      + `<strong class="num">ab ${euro(wert(P.p))}</strong>`
      + `<ul>${liste.map((t) => `<li>${haken}${esc(t)}</li>`).join('')}</ul><small class="kf-dur">${esc(P.dauer)}</small></span>`;
    box.append(l);
  });
  const eigen = el('label', { class: 'kf-pkg kf-pkg-self' });
  eigen.innerHTML = `<input type="radio" name="start" value="selbst" ${selbst() ? 'checked' : ''}><span>${icon('extras')}<b>Selbst zusammenstellen</b>`
    + `<small>Aufbereitung, Interieur-Veredelung, Folierung oder Steinschlagschutzfolie, alles einzeln wählbar und kombinierbar.</small></span>`;
  box.append(eigen);
  f.append(box);
  if (selbst()) {
    const fs = el('fieldset', { class: 'kf-group kf-self' });
    fs.innerHTML = '<legend>Was möchten Sie?</legend>';
    const g = el('div', { class: 'kf-areas' });
    [['aufb', 'Aufbereitung', 'Innen und außen reinigen, polieren, versiegeln', 'waesche'], ['interieur', 'Interieur-Veredelung', 'Sternenhimmel, Ambientelicht', 'stern'], ['folie', 'Folierung', 'Neue Farbe mit Farbfolie', 'folie'], ['ppf', 'Steinschlagschutzfolie', 'PPF matt, Hochglanz oder eingefärbt', 'ppf']].forEach(([v, n, k, ic]) => {
      const l = el('label', { class: 'kf-area' });
      l.innerHTML = `<input type="checkbox" name="selbst" value="${v}" ${s.selbst.has(v) ? 'checked' : ''}><span>${icon(ic)}<b>${n}</b><small>${k}</small></span>`;
      g.append(l);
    });
    fs.append(g);
    f.append(fs);
    if (s.selbst.has('aufb')) {
      const fa = el('fieldset', { class: 'kf-group kf-eins' });
      fa.innerHTML = '<legend>Was soll aufbereitet werden?</legend>';
      const box2 = el('div', { class: 'kf-opts' });
      [['beides', 'Innen und Außen', `${Math.round(RABATT.kombi * 100)} % Kombi-Rabatt auf beides`], ['innen', 'Nur Innenraum', 'Saugen, Sitze, Polster, Leder'], ['aussen', 'Nur Außen', 'Wäsche, Politur, Versiegelung']].forEach(([v, n, k]) => {
        const l = el('label', { class: 'kf-opt' });
        l.innerHTML = `<input type="radio" name="aufb" value="${v}" ${s.aufb === v ? 'checked' : ''}><span class="kf-opt-box"><span class="kf-opt-main"><b>${n}</b><small>${k}</small></span><span class="kf-opt-price"></span></span>`;
        box2.append(l);
      });
      fa.append(box2);
      f.append(fa);
    }
  }
  return f;
};

const renderMehr = () => {
  const f = document.createDocumentFragment();
  f.append(kopf('Noch etwas dazu?', 'Wählen Sie weitere Leistungen oder gehen Sie direkt weiter zum Angebot.'));
  const box = el('div', { class: 'kf-areas' });
  WEITERE.forEach((b) => {
    const l = el('label', { class: 'kf-area' });
    l.innerHTML = `<input type="checkbox" name="mehr" value="${b.id}" ${s.mehr.has(b.id) ? 'checked' : ''}><span>${icon(b.icon)}<b>${esc(b.name)}</b><small>${esc(b.kurz)}</small></span>`;
    box.append(l);
  });
  f.append(box);
  return f;
};

const renderOption = (g, it) => {
  const typ = g.typ === 'eins' ? 'radio' : 'checkbox';
  const gesperrt = it.braucht?.(s) || '';
  const inkl = it.inkl?.(s);
  const an = s.wahl[g.id]?.has(it.id);
  const p = preisVon(it);
  const l = el('label', { class: 'kf-opt' + (gesperrt || inkl ? ' is-off' : '') + (it.stufe != null ? ' has-vis' : '') });
  const vis = it.stufe != null ? `<span class="kf-vis">${glanzSvg(it.stufe)}${glanzPunkte(it.stufe)}</span>` : '';
  const hinweis = gesperrt ? `<em>${esc(gesperrt)}</em>` : inkl ? '<em>im Paket enthalten</em>' : '';
  l.innerHTML = `<input type="${typ}" name="${g.id}" value="${it.id}" ${an ? 'checked' : ''} ${gesperrt || inkl ? 'disabled' : ''}>`
    + `<span class="kf-opt-box">${vis}<span class="kf-opt-main"><b>${esc(it.name)}</b>${it.info ? `<small>${esc(it.info)}</small>` : ''}${hinweis}</span>`
    + `<span class="kf-opt-price num">${inkl || p === 0 ? '' : esc(preisText(p))}</span></span>`;
  return l;
};

const renderGruppe = (g) => {
  if (!sichtbar(g)) return null;
  const fs = el('fieldset', { class: 'kf-group kf-' + g.typ });
  if (g.titel) fs.append(el('legend', {}, esc(g.titel)));
  if (g.text) fs.append(el('p', { class: 'kf-gtext' }, esc(g.text)));
  if (g.typ === 'paket') {
    const P = paket();
    const inhalt = g.bereich === 'innen' ? P.innenInhalt : P.aussenInhalt;
    const box = el('div', { class: 'kf-incl' });
    box.innerHTML = `<p>Im Paket „${esc(P.name)}“ enthalten:</p><ul class="checks">${inhalt.map((t) => `<li>${haken}${esc(t)}</li>`).join('')}</ul>`;
    fs.append(box);
    return fs;
  }
  if (g.typ === 'schmutz') {
    const box = el('div', { class: 'kf-dirt' });
    SCHMUTZ[g.bereich].forEach((x, i) => {
      const l = el('label', { class: 'kf-dirt-opt' });
      const auf = x.faktor > 1 ? `+ ${Math.round((x.faktor - 1) * 100)} %` : 'Grundpreis';
      l.innerHTML = `<input type="radio" name="schmutz-${g.bereich}" value="${i}" ${s.schmutz[g.bereich] === i ? 'checked' : ''}><span>${g.bereich === 'innen' ? schmutzSvg(i) : dreckSvg(i)}<b>${i + 1} · ${esc(x.name)}</b><small>${esc(x.text)}</small><em class="num">${auf}</em></span>`;
      box.append(l);
    });
    fs.append(box);
    return fs;
  }
  if (g.typ === 'sitze') {
    const P = paket();
    const box = el('div', { class: 'kf-opts' });
    const keine = el('label', { class: 'kf-opt' });
    keine.innerHTML = `<input type="radio" name="sitzart" value="" ${!s.sitzArt ? 'checked' : ''}><span class="kf-opt-box"><span class="kf-opt-main"><b>Keine Sitzaufbereitung</b><small>Sitze werden nur abgesaugt</small></span><span class="kf-opt-price"></span></span>`;
    box.append(keine);
    SITZE.forEach((x) => {
      const drin = P?.leder && LEDER.includes(x.id);
      const l = el('label', { class: 'kf-opt' });
      l.innerHTML = `<input type="radio" name="sitzart" value="${x.id}" ${s.sitzArt === x.id ? 'checked' : ''}><span class="kf-opt-box"><span class="kf-opt-main"><b>${esc(x.name)}</b>${drin ? '<em>im Paket enthalten</em>' : ''}</span><span class="kf-opt-price num">${drin ? '' : `ab ${euroSitz(x.p)} je Sitz`}</span></span>`;
      box.append(l);
    });
    fs.append(box);
    if (s.sitzArt) {
      const z = el('div', { class: 'kf-count' });
      z.innerHTML = '<span id="kf-anz-l">Wie viele Sitze?<small>Rückbank zählt als 2 bis 3 Sitze</small></span>'
        + `<div class="kf-stepper"><button type="button" data-anz="-1" aria-label="Ein Sitz weniger">−</button><output class="num" aria-labelledby="kf-anz-l" aria-live="polite">${s.sitzAnzahl}</output><button type="button" data-anz="1" aria-label="Ein Sitz mehr">+</button></div>`;
      fs.append(z);
    }
    return fs;
  }
  if (g.typ === 'fest') {
    const ul = el('ul', { class: 'kf-fixed' });
    g.items.forEach((it) => ul.append(el('li', {}, `<span><b>${esc(it.name)}</b>${it.info ? `<small>${esc(it.info)}</small>` : ''}</span><span class="num">${esc(preisText(preisVon(it)))}</span>`)));
    fs.append(ul);
    return fs;
  }
  const opts = el('div', { class: 'kf-opts' });
  g.items.forEach((it) => opts.append(renderOption(g, it)));
  if (g.bild === 'ppf') {
    const wrap = el('div', { class: 'kf-ppf-wrap' });
    wrap.append(el('figure', { class: 'kf-ppf-fig' }, ppfSvg(s) + '<figcaption>Gold = mit Folie geschützt</figcaption>'), opts);
    fs.append(wrap);
  } else fs.append(opts);
  return fs;
};

const renderBereich = (b) => {
  const f = document.createDocumentFragment();
  f.append(kopf(b.titel, b.text));
  b.gruppen.forEach((g) => { const n = renderGruppe(g); if (n) f.append(n); });
  if (b === AUSSEN && paket()?.id === 'p2') f.append(el('p', { class: 'kf-note' }, 'Mehr Glanz gewünscht? Im Paket „Große Aufbereitung“ ist eine 1,5-Step-Politur mit Wachs und Lederpflege dabei.'));
  return f;
};

const heute = () => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

const renderAngebot = () => {
  const f = document.createDocumentFragment();
  const r = rechnung();
  const P = paket();
  f.append(kopf(s.referenz ? 'Ihr Angebot als Referenzauto' : 'Ihr Angebot', `Unverbindlicher Richtpreis für ${GROESSEN[s.groesse].name}, Stand ${heute()}. Alle Preise inkl. MwSt.`));
  const box = el('div', { class: 'kf-offer' });
  let html = '<div class="kf-offer-head"><span>JD Brüder · Fahrzeugaufbereitung</span><span class="num">Puderbach, ' + heute() + '</span></div><ul class="kf-offer-list">';
  let letzter = '';
  r.pos.forEach((x) => {
    if (x.abschnitt !== letzter) { html += `<li class="kf-offer-sec">${esc(x.abschnitt)}</li>`; letzter = x.abschnitt; }
    html += `<li${x.paket ? ' class="is-pkg"' : ''}><span>${esc(x.name)}</span><span class="num">${esc(preisText(x.preis))}</span></li>`;
  });
  html += '</ul><div class="kf-offer-sum">';
  html += `<p><span>Zwischensumme</span><span class="num">${euro(r.zwischen)}</span></p>`;
  r.rabatte.forEach((x) => { html += `<p class="is-disc"><span>${esc(x.name)}</span><span class="num">− ${euro(x.betrag)}</span></p>`; });
  html += `<p class="is-total"><span>Richtpreis</span><span class="num">${r.zwischen ? 'ab ' + euro(r.gesamt) : 'auf Anfrage'}</span></p>`;
  html += `</div><p class="kf-offer-note">${r.offen ? `${r.offen} ${r.offen === 1 ? 'Leistung' : 'Leistungen'} „auf Anfrage“ sind nicht mitgerechnet. ` : ''}Den genauen Preis nennen wir Ihnen, wenn wir Fotos von Ihrem Auto gesehen haben.</p>`;
  box.innerHTML = html;
  f.append(box);

  // Kauf-Anreize
  const tipps = [];
  const pz = (k) => Math.round(wert(ZUGABE[k].p));
  const mehrpreis = (Q) => euro((wert(Q.p) - wert(P.p)) * (s.referenz ? 1 - RABATT.referenz : 1));
  if (mitInnen() && !mitAussen() && !s.referenz) {
    tipps.push(s.zugabe.has('hw')
      ? { titel: 'Außenwäsche ist dabei', text: `Handwäsche außen für ${euro(pz('hw') * (1 - RABATT.zugabe))} statt ${euro(pz('hw'))}.`, knopf: 'Wieder entfernen', data: 'data-zugabe="hw"', aktiv: true }
      : { titel: ZUGABE.hw.frage, text: `Zu Ihrer Innenreinigung waschen wir das Auto außen für ${euro(pz('hw') * (1 - RABATT.zugabe))} statt ${euro(pz('hw'))}. Das sind ${Math.round(RABATT.zugabe * 100)} % weniger.`, knopf: 'Außenwäsche dazunehmen', data: 'data-zugabe="hw"' });
  }
  if (selbst() && !mitInnen() && mitAussen() && !s.referenz) {
    tipps.push(s.zugabe.has('isaug')
      ? { titel: 'Innenraum ist dabei', text: `Saugen und auswischen für ${euro(pz('isaug') * (1 - RABATT.zugabe))} statt ${euro(pz('isaug'))}.`, knopf: 'Wieder entfernen', data: 'data-zugabe="isaug"', aktiv: true }
      : { titel: ZUGABE.isaug.frage, text: `Wir saugen innen und wischen aus, für ${euro(pz('isaug') * (1 - RABATT.zugabe))} statt ${euro(pz('isaug'))}. Das sind ${Math.round(RABATT.zugabe * 100)} % weniger.`, knopf: 'Innenraum dazunehmen', data: 'data-zugabe="isaug"' });
  }
  if (P?.id === 'p1') tipps.push({ titel: 'Oder gleich innen und außen?', text: `Paket „Innen & Außen“ mit Handwäsche, Finish-Politur und Versiegelung: nur ${mehrpreis(PAKETE[1])} mehr.`, knopf: 'Zu „Innen & Außen“ wechseln', data: 'data-paket="p2"' });
  if (P?.id === 'p2') tipps.push({ titel: 'Noch mehr Glanz?', text: `„Große Aufbereitung“ mit 1,5-Step-Politur, Carnauba-Wachs und Lederpflege: ${mehrpreis(PAKETE[2])} mehr.`, knopf: 'Zur „Großen Aufbereitung“ wechseln', data: 'data-paket="p3"' });
  if (selbst() && mitInnen() && mitAussen() && !s.referenz) tipps.push({ titel: 'Kombi-Rabatt aktiv', text: `Weil Sie Innen und Außen zusammen buchen, sparen Sie ${Math.round(RABATT.kombi * 100)} % darauf.`, aktiv: true });
  tipps.forEach((t) => {
    const c = el('div', { class: 'kf-tip' + (t.aktiv ? ' is-on' : '') });
    c.innerHTML = `<p class="kf-tip-t">${esc(t.titel)}</p><p>${esc(t.text)}</p>${t.knopf ? `<button type="button" class="btn ${t.aktiv ? 'btn-line' : 'btn-gold'}" ${t.data}>${esc(t.knopf)}</button>` : ''}`;
    f.append(c);
  });

  const sw = el('label', { class: 'calc-switch kf-ref' });
  sw.innerHTML = `<input type="checkbox" name="referenz" ${s.referenz ? 'checked' : ''}><span>Als Referenzauto bewerben und <strong>20 % sparen</strong><small>Dafür dürfen wir Fotos und Videos von Ihrem Auto zeigen, ohne lesbares Kennzeichen. Nur wenige Plätze. Gilt statt der anderen Rabatte.</small></span>`;
  f.append(sw);
  const dr = el('div', { class: 'actions kf-print' });
  dr.innerHTML = '<button type="button" class="btn btn-line" data-drucken>Angebot drucken oder als PDF speichern</button>';
  f.append(dr);
  return f;
};

const renderAnfrage = () => {
  const f = document.createDocumentFragment();
  f.append(s.referenz ? kopf('Als Referenzauto bewerben', 'Ihre Bewerbung geht mit dem Angebot per WhatsApp an uns. So läuft es weiter:')
    : kopf('Anfrage senden', 'Ihr Angebot geht per WhatsApp an uns. So läuft es weiter:'));
  f.append(el('ol', { class: 'kf-flow' }, [
    [s.referenz ? 'Bewerbung senden' : 'Anfrage senden', 'WhatsApp öffnet sich mit Ihrem Angebot. Sie tippen nur noch auf Senden.'],
    ['Fotos schicken', 'Ein paar Bilder von Ihrem Auto, direkt im selben Chat.'],
    ['Wir prüfen', s.referenz ? 'Wir sehen uns Angebot und Fotos an und sagen Ihnen, ob gerade ein Platz als Referenzauto frei ist.' : 'Wir sehen uns Angebot und Fotos an und melden uns: passt so, oder wir schlagen etwas anderes vor.'],
    ['Termin und Los', 'Wenn alles klar ist, machen wir einen Termin. Auf Wunsch holen wir Ihr Auto ab.'],
  ].map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join('')));
  const felder = el('div', { class: 'kf-fields' });
  felder.innerHTML = `<label class="field"><span>Ihr Name</span><input class="input" name="name" autocomplete="name" required minlength="2" maxlength="80" value="${esc(s.name)}"></label>`
    + `<label class="field"><span>Ihr Auto (Marke und Modell)</span><input class="input" name="auto" required minlength="2" maxlength="80" placeholder="z. B. VW Golf 8" autocomplete="off" value="${esc(s.auto)}"></label>`
    + `<label class="field"><span>Ort <small>(freiwillig, für Hol- und Bringservice)</small></span><input class="input" name="ort" maxlength="60" autocomplete="address-level2" value="${esc(s.ort)}"></label>`
    + `<label class="field"><span>Noch etwas? <small>(freiwillig)</small></span><textarea class="input" name="notiz" rows="3" maxlength="500" placeholder="z. B. Wunschtermin, Kratzer an der Fahrertür …">${esc(s.notiz)}</textarea></label>`;
  f.append(felder, el('p', { class: 'fine' }, 'Ihre Angaben gehen nur per WhatsApp an uns, die Website speichert nichts. Mehr im <a href="datenschutz.html">Datenschutz</a>.'));
  return f;
};

const renderFertig = () => {
  const f = document.createDocumentFragment();
  f.append(kopf('Fast geschafft!', (s.referenz ? 'Ihre Bewerbung' : 'Ihre Anfrage') + ' steht in WhatsApp bereit. Tippen Sie dort auf Senden und schicken Sie uns gleich ein paar Fotos:'));
  f.append(el('ul', { class: 'checks kf-photos' }, [
    'Das Auto rundum: vorn, hinten, beide Seiten',
    'Den Lack nah im Licht, dort wo Kratzer oder Flecken sind',
    'Innenraum vorn und hinten, Sitze und Fußraum',
    'Die Felgen von nah',
  ].map((t) => `<li>${haken}${t}</li>`).join('')));
  f.append(el('p', { class: 'kf-text' }, 'Wir prüfen alles und melden uns, meist noch am selben Tag. Passt alles, geben wir das Go. Sonst klären wir Rückfragen oder schlagen Ihnen etwas Passenderes vor.'));
  const a = el('div', { class: 'actions' });
  a.innerHTML = `<a class="btn btn-gold" href="${esc(waLink())}" target="_blank" rel="noopener">WhatsApp noch einmal öffnen</a><button type="button" class="btn btn-line" data-neu>Neu zusammenstellen</button><a class="btn btn-line" href="tel:+4926849572269">Lieber anrufen</a>`;
  f.append(a);
  return f;
};

/* ---------- WhatsApp-Text ---------- */
const waText = () => {
  const r = rechnung();
  let letzter = '';
  const zeilen = r.pos.map((x) => {
    const k = x.abschnitt !== letzter ? `${letzter ? '\n' : ''}*${x.abschnitt}*\n` : '';
    letzter = x.abschnitt;
    return `${k}• ${x.name}: ${preisText(x.preis)}`;
  }).join('\n');
  return (s.referenz ? 'Hallo JD Brüder, ich möchte mich mit meinem Auto als Referenzauto bewerben (20 %). Mein Angebot habe ich auf Ihrer Website zusammengestellt.\n\n'
    : 'Hallo JD Brüder, ich habe mir auf Ihrer Website ein Angebot zusammengestellt.\n\n')
    + `Name: ${s.name}\nAuto: ${s.auto} (${GROESSEN[s.groesse].name})` + (s.ort ? `\nOrt: ${s.ort}` : '')
    + `\n\n${zeilen}\n\n`
    + `Zwischensumme: ${euro(r.zwischen)}\n`
    + r.rabatte.map((x) => `${x.name}: −${euro(x.betrag)}\n`).join('')
    + `*Richtpreis: ${r.zwischen ? 'ab ' + euro(r.gesamt) : 'auf Anfrage'}*`
    + (r.offen ? `\n(${r.offen}× auf Anfrage nicht mitgerechnet)` : '')
    + (s.notiz ? `\n\nNotiz: ${s.notiz}` : '')
    + '\n\nFotos von meinem Auto schicke ich hier gleich mit.';
};
const waLink = () => 'https://wa.me/' + WA_NUMMER + '?text=' + encodeURIComponent(waText());

/* ---------- Ablauf ---------- */
const bereichVon = (id) => (id === 'innen' ? INNEN : id === 'aussen' ? AUSSEN : id === 'folie' ? FOLIE : id === 'ppf' ? PPF : id === 'interieur' ? INTERIEUR : WEITERE.find((x) => x.id === id));
const gueltig = () => {
  if (jetzt === 'fahrzeug') return s.groesse != null;
  if (jetzt === 'start') return !!s.start && (!selbst() || (s.selbst.size > 0 && (!s.selbst.has('aufb') || !!s.aufb)));
  if (jetzt === 'mehr') return true;
  const b = bereichVon(jetzt);
  if (b) return b.gruppen.every((g) => !(g.typ === 'eins' && g.pflicht && sichtbar(g)) || s.wahl[g.id]?.size) && (!b.gueltig || b.gueltig(s));
  return true;
};

const fuss = () => {
  const liste = schritte();
  const i = liste.indexOf(jetzt);
  const n = liste.length - 1;
  balken.style.width = Math.min(100, (i / (n - 1)) * 100) + '%';
  schrittText.textContent = jetzt === 'fertig' ? '' : `Schritt ${i + 1} von ${n}` + (refAktion && !refGesetzt ? ' · Referenzauto: 20 % am Ende' : '');
  const r = rechnung();
  gesamtEl.textContent = s.groesse == null || !r.pos.length ? '–' : r.zwischen ? 'ab ' + euro(r.gesamt) : 'auf Anfrage';
  knopfZurueck.hidden = i === 0 || jetzt === 'fertig';
  fussLeiste.hidden = jetzt === 'fertig';
  knopfWeiter.firstChild.textContent = jetzt === 'angebot' ? (s.referenz ? 'Jetzt bewerben' : 'Anfrage senden') : jetzt === 'anfrage' ? 'Per WhatsApp senden' : jetzt === 'mehr' && !s.mehr.size ? 'Zum Angebot' : 'Weiter';
  knopfWeiter.classList.toggle('is-wa', jetzt === 'anfrage');
  knopfWeiter.setAttribute('aria-disabled', String(!gueltig()));
};

const zeige = (id, fokus = true) => {
  const b = bereichVon(id);
  if (b) vorbelegen(b);
  aufraeumen();
  jetzt = id;
  if (refAktion && id === 'angebot' && !refGesetzt) { s.referenz = true; refGesetzt = true; }
  const neu = id === 'fahrzeug' ? renderFahrzeug() : id === 'start' ? renderStart() : id === 'mehr' ? renderMehr()
    : id === 'angebot' ? renderAngebot() : id === 'anfrage' ? renderAnfrage() : id === 'fertig' ? renderFertig() : renderBereich(b);
  form.replaceChildren(neu);
  form.dataset.step = id;
  fuss();
  if (fokus) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    form.querySelector('.kf-q')?.focus({ preventScroll: true });
  }
};

const neuZeichnen = (fokusSel) => {
  const y = window.scrollY;
  zeige(jetzt, false);
  window.scrollTo({ top: y, behavior: 'instant' });
  if (fokusSel) form.querySelector(fokusSel)?.focus({ preventScroll: true });
};

const umschalten = (set, v, an) => (an ? set.add(v) : set.delete(v));

form.addEventListener('change', (e) => {
  const t = e.target;
  const sel = `[name="${t.name}"][value="${t.value}"]`;
  if (t.name === 'groesse') {
    s.groesse = Number(t.value);
    fuss();
    form.querySelectorAll('.kf-size').forEach((l) => l.classList.toggle('is-picked', l.contains(t)));
    setTimeout(() => { if (jetzt === 'fahrzeug') weiter(); }, 250);
    return;
  }
  if (t.name === 'start') { s.start = t.value; s.zugabe.clear(); return neuZeichnen(sel); }
  if (t.name === 'selbst') { umschalten(s.selbst, t.value, t.checked); s.zugabe.clear(); return neuZeichnen(sel); }
  if (t.name === 'aufb') { s.aufb = t.value; s.zugabe.clear(); return neuZeichnen(sel); }
  if (t.name === 'mehr') { umschalten(s.mehr, t.value, t.checked); return neuZeichnen(sel); }
  if (t.name.startsWith('schmutz-')) { s.schmutz[t.name.slice(8)] = Number(t.value); return neuZeichnen(sel); }
  if (t.name === 'sitzart') { s.sitzArt = t.value; return neuZeichnen(sel); }
  if (t.name === 'referenz') { s.referenz = t.checked; return neuZeichnen('[name="referenz"]'); }
  if (['name', 'auto', 'ort', 'notiz'].includes(t.name)) return;
  const g = gruppe(t.name);
  if (!g) return;
  const w = wahl(g.id);
  if (g.typ === 'eins') { w.clear(); w.add(t.value); } else umschalten(w, t.value, t.checked);
  const it = g.items.find((x) => x.id === t.value);
  if (t.checked && it?.exkl) g.items.forEach((x) => { if (x !== it && x.exkl === it.exkl) w.delete(x.id); });
  if (t.checked && it?.mit) { const [mg, mi] = it.mit; if (gruppe(mg).typ === 'eins') wahl(mg).clear(); wahl(mg).add(mi); }
  if (g.id === 'politur') { wahl('versiegelung').clear(); vorbelegen(AUSSEN); }
  neuZeichnen(sel);
});
form.addEventListener('input', (e) => {
  if (['name', 'auto', 'ort', 'notiz'].includes(e.target.name)) s[e.target.name] = e.target.value;
});
form.addEventListener('click', (e) => {
  const anz = e.target.closest('[data-anz]');
  if (anz) {
    s.sitzAnzahl = Math.max(1, Math.min(9, s.sitzAnzahl + Number(anz.dataset.anz)));
    return neuZeichnen(`[data-anz="${anz.dataset.anz}"]`);
  }
  const z = e.target.closest('[data-zugabe]');
  if (z) { const k = z.dataset.zugabe; umschalten(s.zugabe, k, !s.zugabe.has(k)); return neuZeichnen(`[data-zugabe="${k}"]`); }
  const pk = e.target.closest('[data-paket]');
  if (pk) { s.start = pk.dataset.paket; s.zugabe.clear(); return neuZeichnen(); }
  if (e.target.closest('[data-drucken]')) return window.print();
  if (e.target.closest('[data-neu]')) {
    Object.assign(s, { groesse: null, start: null, selbst: new Set(), aufb: '', mehr: new Set(), wahl: {}, zugabe: new Set(), schmutz: { innen: 0, aussen: 0 }, sitzArt: '', sitzAnzahl: 5, referenz: false });
    direkt = false;
    refGesetzt = false;
    zeige('fahrzeug');
  }
});
form.addEventListener('submit', (e) => { e.preventDefault(); weiter(); });

const hinweisFehlt = () => {
  let msg = form.querySelector('.kf-missing');
  if (!msg) { msg = el('p', { class: 'kf-missing', role: 'alert' }); form.append(msg); }
  msg.textContent = jetzt === 'fahrzeug' ? 'Bitte wählen Sie eine Fahrzeuggröße.'
    : jetzt === 'start' ? (selbst() ? (s.selbst.size ? 'Bitte wählen Sie: Innen und Außen, nur Innenraum oder nur Außen.' : 'Bitte wählen Sie mindestens einen Bereich.') : 'Bitte wählen Sie ein Paket oder „Selbst zusammenstellen“.')
      : jetzt === 'mehr' ? 'Bitte wählen Sie mindestens eine Leistung, oder gehen Sie zurück und wählen Innenraum oder Außen.'
        : 'Bitte wählen Sie mindestens eine Leistung aus.';
};

function weiter() {
  if (jetzt === 'anfrage') {
    if (![...form.querySelectorAll('input[required]')].every((i) => i.reportValidity())) return;
    const url = waLink();
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
    return zeige('fertig');
  }
  if (!gueltig()) return hinweisFehlt();
  const liste = schritte();
  const sprung = direkt && jetzt === 'fahrzeug' ? 2 : 1;
  direkt = false;
  zeige(liste[liste.indexOf(jetzt) + sprung]);
}
knopfWeiter.addEventListener('click', weiter);
knopfZurueck.addEventListener('click', () => {
  const liste = schritte();
  zeige(liste[Math.max(0, liste.indexOf(jetzt) - 1)]);
});

/* ---------- Prüfansicht für die Inhaber: konfigurator.html?preise ---------- */
const QUELLE = { J: 'von euch genannt', JV: 'von euch genannt, andere Fahrzeuggrößen von mir abgestuft', L: 'Lexware-Artikel', A: 'aus euren Angeboten', W: 'alte Website', V: 'Vorschlag, bitte prüfen', '': '' };
if (params.has('preise')) {
  document.title = 'Preise prüfen | Konfigurator';
  const zelle = (p) => (typeof p === 'function' ? zelle(p(s)) + '<br><small>je nach Auswahl</small>' : p == null ? 'auf Anfrage' : Array.isArray(p) ? p.map((x, i) => `${'KMOS'[i]} ${euro(x)}`).join('<br>') : euro(p));
  const tabelle = (titel, zeilen) => `<h3>${esc(titel)}</h3><table class="pricetable kf-admin num"><tbody>${zeilen.map(([n, sub, p, q]) => `<tr class="q-${q || 'x'}"><th scope="row">${esc(n)}${sub ? `<small>${esc(sub)}</small>` : ''}</th><td>${p}</td><td>${QUELLE[q || '']}</td></tr>`).join('')}</tbody></table>`;
  let html = '<h2 class="kf-q">Preise prüfen</h2><p class="kf-text">Nur für JD Brüder. K = Kleinwagen, M = Kompakt- und Mittelklasse, O = Oberklasse und Sportwagen, S = SUV, Van und Bus. Gelb markiert: Vorschläge, bitte prüfen. Ändern in <code>konfigurator.js</code> ganz oben.</p>';
  html += tabelle('Pakete', PAKETE.map((P) => [P.name, P.kurz, zelle(P.p), P.q]));
  [INNEN, AUSSEN, FOLIE, PPF, INTERIEUR, ...WEITERE].forEach((b) => {
    html += tabelle(b.name, b.gruppen.flatMap((g) => (g.items || []).map((it) => [it.name, g.titel || '', zelle(it.p), it.q])));
  });
  html += tabelle('Sitze, je Sitz', SITZE.map((x) => [x.name, '', euroSitz(x.p), x.q]));
  html += tabelle('Verschmutzung, Aufschlag', ['innen', 'aussen'].flatMap((k) => SCHMUTZ[k].map((x, i) => [`${k === 'innen' ? 'Innen' : 'Außen'} ${i + 1} · ${x.name}`, x.text, x.faktor > 1 ? '+ ' + Math.round((x.faktor - 1) * 100) + ' %' : '–', i ? 'V' : ''])));
  html += tabelle('PPF: Aufschlag je Folienart (Lexware-Preise = Hochglanz)', [['Hochglanz', '', '–', 'L'], ['Matt', '', '+ ' + Math.round((PPF_AUFSCHLAG['pa-matt'] - 1) * 100) + ' %', 'V'], ['Eingefärbte PPF', '', '+ ' + Math.round((PPF_AUFSCHLAG['pa-farbe'] - 1) * 100) + ' %', 'V']]);
  html += tabelle('Rabatte', [['Kombi-Rabatt Innen + Außen (selbst zusammengestellt)', '', Math.round(RABATT.kombi * 100) + ' %', 'V'], ['Zugabe: Außenwäsche zu Innen oder Saugen zu Außen', '', Math.round(RABATT.zugabe * 100) + ' %', 'V'], ['Referenzauto', 'statt der anderen Rabatte', Math.round(RABATT.referenz * 100) + ' %', 'W']]);
  form.innerHTML = html;
  fussLeiste.hidden = true;
  schrittText.textContent = '';
} else {
  zeige('fahrzeug', false);
}
