'use strict';
/* Preis-Konfigurator JD Brüder
   ------------------------------------------------------------------
   ALLE PREISE STEHEN HIER OBEN in BEREICHE. Alle Preise brutto inkl. MwSt., immer „ab“.
   p: 440                 = ein Preis für alle Fahrzeuggrößen
   p: [60, 85, 85, 95]    = [Kleinwagen, Kompakt/Mittelklasse, Oberklasse/Sportwagen, SUV/Van/Bus]
   p: null                = „auf Anfrage“ (wird nicht mitgerechnet)
   q: Herkunft des Preises (sieht nur ihr unter konfigurator.html?preise)
      'L' = Lexware-Artikel (Export 25.11.2026)
      'A' = so in euren Lexware-Angeboten AG0051–AG0079 berechnet
      'W' = bisherige Website / Firmenprofil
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

// Schmutzgrad im Innenraum: Aufschlag auf Innenraum und Sitze
const SCHMUTZ = [
  { name: 'Normal', text: 'Staub, Krümel, leichte Gebrauchsspuren', faktor: 1 },
  { name: 'Mittel', text: 'Flecken, Tierhaare, Sand in den Ritzen', faktor: 1.25 },        // q: V
  { name: 'Stark', text: 'Viele Flecken und Haare, Gerüche, lange nicht gereinigt', faktor: 1.5 }, // q: V
];

// Sitze: Preis je Sitz
const SITZE = [
  { id: 'stoff', name: 'Stoffsitze', p: 50, q: 'A' },
  { id: 'teilleder', name: 'Teilledersitze', p: 60, q: 'L' },
  { id: 'leder', name: 'Ledersitze, reinigen und pflegen', p: 65, q: 'A' },
  { id: 'alcantara', name: 'Alcantara-Sitze', p: 47.6, q: 'L' },
];

const hat = (s, g, id) => s.wahl[g]?.has(id);
const ppfGross = (s) => hat(s, 'ppf', 'pf') || hat(s, 'ppf', 'pff') || hat(s, 'ppf', 'pk');
const ppfKomplett = (s) => hat(s, 'ppf', 'pk');
const politurAb2 = (s) => (hat(s, 'politur', 'p2') || hat(s, 'politur', 'p3') ? '' : 'erst ab zweistufiger Politur');

const BEREICHE = [
  {
    id: 'paket', name: 'Komplettpaket', kurz: 'Basic, Premium, Luxus, Exklusiv', icon: 'paket',
    titel: 'Welches Paket darf es sein?',
    text: 'Unsere Pakete fassen Wäsche, Innenraum, Politur und Versiegelung zusammen. Im Paket ist es günstiger als einzeln.',
    gruppen: [{
      id: 'paket', typ: 'eins', pflicht: true, items: [
        { id: 'schnell', name: 'Schnelle Wäsche', info: 'ca. 3 Std.: schonende Handwäsche, Felgen, Scheiben, Innenraum saugen', p: [180, 180, 230, 230], q: 'L' },
        { id: 'leasing', name: 'Leasingrückläufer', info: 'ca. 8 Std.: Handwäsche, Innenraum, Kunststoffpflege, Knete, einstufige Politur', p: [479, 479, 529, 529], q: 'L' },
        { id: 'basic', name: 'Basic', info: 'ca. 8–10 Std.: Handwäsche, Felgen, Innenraum, Knete, einstufige Politur, Langzeitversiegelung', p: [440, 440, 490, 490], q: 'L' },
        { id: 'premium', name: 'Premium', info: 'ca. 15–17 Std.: alles aus Basic, dazu zweistufige Politur, Leder, Reifen- und Gummipflege, Carnauba-Wachs', p: [970, 970, 1020, 1020], q: 'L' },
        { id: 'luxus', name: 'Luxus', info: 'ca. 20–22 Std.: alles aus Premium, dazu Hochglanzpolitur und Hybridcoating', p: [1490, 1490, 1540, 1540], q: 'L' },
        { id: 'exklusiv', name: 'Exklusiv', info: 'ca. 40 Std.: alles aus Luxus, dazu Felgen demontiert und keramisch, Keramikversiegelung', p: [2420, 2420, 2470, 2470], q: 'L' },
        { id: 'highend', name: 'High End Detailing', info: 'ca. 48 Std. und mehr. Wir sehen uns Ihr Auto vorher an.', p: null, q: 'W' },
      ],
    }],
  },
  {
    id: 'waesche', name: 'Handwäsche', kurz: 'Außen waschen, Motor, Felgen ab', icon: 'waesche',
    titel: 'Handwäsche',
    text: 'Von Hand gewaschen, nie in der Waschstraße. Wählen Sie die Wäsche und was dazukommen soll.',
    gruppen: [
      {
        id: 'waesche', typ: 'eins', pflicht: true, titel: 'Wäsche', items: [
          { id: 'hw', name: 'Handwäsche außen', info: 'Vorwäsche mit Schaum, Handwäsche, Felgen von außen, trocknen', p: [60, 85, 85, 95], q: 'V' },
          { id: 'hw3', name: 'Intensive Handwäsche mit Reinigungsknete', info: '3-Eimer-Methode gegen Kratzer, Flugrost, Teer und Insektenreste weg', p: 178.5, q: 'A' },
        ],
      },
      {
        id: 'waesche-plus', typ: 'mehr', titel: 'Dazu', items: [
          { id: 'scheiben', name: 'Scheiben und Spiegel innen und außen', p: [25, 35, 35, 45], q: 'W' },
          { id: 'felgenab', key: 'felgenab', name: 'Felgen abbauen und Unterbodenwäsche', info: 'Kein Felgenreiniger in der Bremsanlage, Unterboden gegen Rost gereinigt', p: 238, q: 'L' },
          { id: 'motor', exkl: 'motor', name: 'Motorwäsche, schonend von Hand', p: [79, 89, 99, 99], q: 'V' },
          { id: 'motoreis', exkl: 'motor', name: 'Motorraum und Bremsanlage mit Trockeneis', info: 'Ohne Wasser und Chemie, schont Elektrik und Bremsen', p: 595, q: 'L' },
        ],
      },
    ],
  },
  {
    id: 'lack', name: 'Lackaufbereitung', kurz: 'Politur, Wachs, Keramik', icon: 'lack',
    titel: 'Politur und Versiegelung',
    text: 'Je mehr Polierstufen, desto mehr Kratzer und Schleier verschwinden und desto stärker glänzt der Lack.',
    gruppen: [
      {
        id: 'politur', typ: 'eins', pflicht: true, titel: 'Politur', bild: 'glanz', items: [
          { id: 'p1', stufe: 1, name: 'Einstufige Politur (One-Step)', info: 'Frischt den Lack auf und bringt Glanz. Entfernt keine Kratzer.', p: [381, 381, 625, 450], q: 'A' },
          { id: 'p2', stufe: 2, name: 'Zweistufige Politur', info: 'Schleifpolitur und Finish: Swirls und feine Kratzer deutlich weniger, viel mehr Glanz', p: [1223, 1523, 1880, 1523], q: 'A' },
          { id: 'p3', stufe: 3, name: 'Dreistufige Politur, Hochglanz', info: 'Schleifen, Polieren, Hochglanz-Finish: maximale Tiefe und Spiegelung', p: [1690, 1990, 2390, 1990], q: 'V' },
        ],
      },
      {
        id: 'versiegelung', typ: 'eins', pflicht: true, titel: 'Versiegelung', text: 'Schützt die Politur vor Wetter, Salz und Schmutz. Wachs und Keramik lohnen sich ab der zweistufigen Politur.', items: [
          { id: 'vpoly', name: 'Langzeitversiegelung', info: 'hält ca. 6 bis 12 Monate', p: [99, 119, 139, 139], q: 'V' },
          { id: 'vwachs', name: 'Hochwertiges Carnauba-Wachs', info: 'warmer Tiefenglanz, hält ca. 3 bis 6 Monate', p: [149, 169, 189, 189], q: 'V', braucht: politurAb2 },
          { id: 'vker4', name: 'Keramikversiegelung Labocosmetica SAM + HPC 2.0', info: 'bis zu 4 Jahre, inkl. Material', p: [690, 833, 1071, 833], q: 'A', braucht: politurAb2 },
          { id: 'vker5', name: 'Keramikversiegelung Labocosmetica Blindo Plus + HPC Pro', info: 'bis zu 5 Jahre, inkl. Material', p: [1049, 1190, 1428, 1190], q: 'A', braucht: politurAb2 },
          { id: 'v0', name: 'Ohne Versiegelung', p: 0, q: '' },
        ],
      },
    ],
  },
  {
    id: 'felgen', name: 'Felgen', kurz: 'Reinigen, polieren, keramisch', icon: 'felgen',
    titel: 'Felgen',
    text: 'Für Politur und Keramik bauen wir die Felgen ab. So kommen wir überall hin, und kein Reiniger gelangt in die Bremsen.',
    gruppen: [
      {
        id: 'felgen', typ: 'eins', pflicht: true, titel: 'Reinigung', items: [
          { id: 'fm', name: 'Felgen reinigen, montiert', info: 'Felgen und Radkästen von außen, Bremsstaub weg', p: [25, 25, 30, 35], q: 'W' },
          { id: 'fd', key: 'felgenab', name: 'Felgen abbauen, rundum reinigen, Unterbodenwäsche', info: 'innen und außen sauber, auch hinter den Speichen', p: 238, q: 'L' },
        ],
      },
      {
        id: 'felgen-plus', typ: 'mehr', titel: 'Dazu', items: [
          { id: 'fpol', name: 'Felgen aufpolieren, alle 4', info: 'nur bei abgebauten Felgen', p: 131, q: 'V', mit: ['felgen', 'fd'] },
          { id: 'fker', name: 'Felgen keramisch versiegeln, alle 4', info: 'servFaces Ceramic Coat Rims, hitzefest, Bremsstaub haftet kaum', p: 238, q: 'A', mit: ['felgen', 'fd'] },
          { id: 'frad', name: 'Radhausschalen keramisch versiegeln', p: 357, q: 'L' },
        ],
      },
    ],
  },
  {
    id: 'innen', name: 'Innenraum', kurz: 'Saugen, Sitze, Leder', icon: 'innen',
    titel: 'Innenraum und Sitze',
    text: 'Wählen Sie den Umfang, wie verschmutzt der Innenraum ist und welche Sitze wir reinigen sollen.',
    gueltig: (s) => !hat(s, 'innen', 'inur') || !!s.sitzArt || !!s.wahl['innen-plus']?.size,
    gruppen: [
      {
        id: 'innen', typ: 'eins', pflicht: true, titel: 'Umfang', schmutz: true, items: [
          { id: 'isaug', name: 'Schnell durchsaugen', info: 'Saugen, Fußmatten, Kunststoffe feucht abwischen', p: [49, 59, 69, 69], q: 'V' },
          { id: 'igr', name: 'Innenraumreinigung gründlich', info: 'Saugen bis in die Ritzen, Kunststoffe reinigen und pflegen, Scheiben innen', p: [129, 149, 169, 179], q: 'V' },
          { id: 'ieis', name: 'Innenraumaufbereitung mit Trockeneis', info: 'Komplett, Trockeneis holt den Schmutz aus jeder Ecke', p: 226.1, q: 'L' },
          { id: 'inur', name: 'Nur Sitze, ohne Innenraum', p: 0, q: '' },
        ],
      },
      { id: 'schmutz', typ: 'schmutz', titel: 'Wie verschmutzt ist der Innenraum?' },
      { id: 'sitze', typ: 'sitze', titel: 'Sitze reinigen' },
      {
        id: 'innen-plus', typ: 'mehr', titel: 'Dazu', items: [
          { id: 'hunde', name: 'Tierhaare entfernen', p: 75, q: 'L' },
        ],
      },
    ],
  },
  {
    id: 'ppf', name: 'Steinschlagschutzfolie', kurz: 'PPF: Front oder komplett', icon: 'ppf',
    titel: 'Steinschlagschutzfolie (PPF)',
    gueltig: (s) => !hat(s, 'ppf', 'pt') || !!s.wahl['ppf-teile']?.size,
    text: 'Durchsichtige Schutzfolie gegen Steinschläge, Kratzer und Insekten. Der Lack bleibt sichtbar.',
    gruppen: [
      {
        id: 'ppf', typ: 'eins', pflicht: true, titel: 'Umfang', bild: 'ppf', items: [
          { id: 'pf', name: 'Frontpaket', info: 'Stoßfänger, Motorhaube vorn, Kotflügelkanten, Spiegel', p: [990, 1090, 1190, 1190], q: 'L' },
          { id: 'pff', name: 'Full Front', info: 'Motorhaube und Kotflügel ganz, Stoßfänger, Spiegel, Scheinwerfer', p: [1990, 2190, 2390, 2390], q: 'A' },
          { id: 'pk', name: 'Komplettes Auto', info: 'alle lackierten Flächen', p: [4990, 4990, 5990, 5990], q: 'A' },
          { id: 'pt', name: 'Nur einzelne Teile', info: 'unten auswählen', p: 0, q: '' },
        ],
      },
      {
        id: 'ppf-teile', typ: 'mehr', titel: 'Einzelne Teile', items: [
          { id: 'ps', name: 'Scheinwerfer, Paar', p: 199, q: 'L', inkl: (s) => hat(s, 'ppf', 'pff') || ppfKomplett(s) },
          { id: 'pl', name: 'Ladekante', p: 199, q: 'L', inkl: ppfKomplett },
          { id: 'ph', name: 'Stoßstange hinten', p: 714, q: 'L', inkl: ppfKomplett },
        ],
      },
      {
        id: 'ppf-vor', typ: 'fest', zeig: ppfGross, titel: 'Vorbereitung, immer dabei', items: [
          { id: 'pvw', zeile: 'Vorbereitung: intensive Handwäsche, Knete, Entfetten', name: 'Intensive Handwäsche, Knete, Entfetten', info: 'damit kein Staubkorn unter die Folie kommt', p: (s) => (ppfKomplett(s) ? 416.5 : 216.5), q: 'A' },
        ],
      },
      {
        id: 'ppf-politur', typ: 'eins', pflicht: true, zeig: ppfGross, bild: 'glanz', titel: 'Politur vor der Folie',
        text: 'Die Folie konserviert den Lack, wie er darunter ist. Deshalb polieren wir vorher mindestens einstufig. Je mehr Stufen, desto stärker glänzt Ihr Auto am Ende.',
        items: [
          { id: 'vp1', stufe: 1, zeile: 'Politur vor der Folie, einstufig', name: 'Einstufig, Mindestmaß', info: 'guter Glanz, kleine Spuren bleiben sichtbar', p: (s) => (ppfKomplett(s) ? 595 : 281), q: 'A' },
          { id: 'vp2', stufe: 2, zeile: 'Politur vor der Folie, zweistufig', name: 'Zweistufig', info: 'deutlich mehr Glanz, feine Kratzer weg', p: (s) => (ppfKomplett(s) ? 1523 : 595), q: 'V' },
          { id: 'vp3', stufe: 3, zeile: 'Politur vor der Folie, dreistufig', name: 'Dreistufig, Hochglanz', info: 'das Maximum unter der Folie', p: (s) => (ppfKomplett(s) ? 1990 : 795), q: 'V' },
        ],
      },
      {
        id: 'ppf-plus', typ: 'mehr', titel: 'Dazu', items: [
          { id: 'pmatt', name: 'Folie keramisch versiegeln, für matte oder satinierte Folie', info: 'Labocosmetica Armorius Matt', p: 595, q: 'L' },
        ],
      },
    ],
  },
  {
    id: 'folie', name: 'Folierung', kurz: 'Farbwechsel, Teile, Tönung', icon: 'folie',
    titel: 'Folierung',
    text: 'Neue Farbe fürs ganze Auto, einzelne Teile in Schwarz oder Carbon-Optik, oder getönte Scheiben.',
    gueltig: (s) => !hat(s, 'voll', 'vk') || !!s.wahl.teil?.size || !!s.wahl.toenung?.size,
    gruppen: [
      {
        id: 'voll', typ: 'eins', pflicht: true, titel: 'Ganzes Auto', items: [
          { id: 'vk', name: 'Kein Farbwechsel, nur einzelne Teile', p: 0, q: '' },
          { id: 'vf', name: 'Vollfolierung Farbwechsel', info: 'glänzend, matt oder satin in Ihrer Wunschfarbe', p: [1890, 2290, 2990, 3490], q: 'L' },
          { id: 've', name: 'Chrom-, Effekt- oder Sonderfolie', info: 'Preis je nach Folie', p: null, q: 'L' },
        ],
      },
      {
        id: 'voll-vor', typ: 'fest', zeig: (s) => !hat(s, 'voll', 'vk') && !!s.wahl.voll?.size, titel: 'Vorbereitung, immer dabei', items: [
          { id: 'vvw', zeile: 'Vorbereitung: intensive Handwäsche und Entfetten', name: 'Intensive Handwäsche und Entfetten', p: 416.5, q: 'A' },
        ],
      },
      {
        id: 'teil', typ: 'mehr', titel: 'Einzelne Teile', items: [
          { id: 'tspiegel', name: 'Spiegelkappen, Paar', p: 129, q: 'L', inkl: (s) => !hat(s, 'voll', 'vk') && !!s.wahl.voll?.size },
          { id: 'tdach', name: 'Dach', p: 349, q: 'L', inkl: (s) => !hat(s, 'voll', 'vk') && !!s.wahl.voll?.size },
          { id: 'thaube', name: 'Motorhaube', p: 349, q: 'L', inkl: (s) => !hat(s, 'voll', 'vk') && !!s.wahl.voll?.size },
          { id: 'tchrom', name: 'Chrome Delete', info: 'Fensterleisten in Schwarz', p: 399, q: 'L' },
        ],
      },
      {
        id: 'toenung', typ: 'mehr', titel: 'Scheiben', items: [
          { id: 'ttoen', name: 'Scheibentönung hinten', info: 'Seiten- und Heckscheibe, mit Prüfzeichen', p: 220, q: 'W' },
          { id: 'tkeil', name: 'Blendstreifen Frontscheibe (SunTek)', p: 166.6, q: 'L' },
        ],
      },
    ],
  },
  {
    id: 'druck', name: 'Digitaldruck', kurz: 'Beschriftung, Werbung, Motiv', icon: 'druck',
    titel: 'Digitaldruck und Beschriftung',
    text: 'Firmenauto mit Logo, Werbefläche oder Ihr eigenes Motiv. Gedruckt und mit Schutzlaminat überzogen.',
    gruppen: [
      {
        id: 'druck', typ: 'eins', pflicht: true, titel: 'Umfang', items: [
          { id: 'db', name: 'Beschriftung mit Logo und Kontaktdaten', info: 'Türen und Heck, Schrift geplottet', p: [290, 349, 349, 399], q: 'V' },
          { id: 'dt', name: 'Teilfolierung im Digitaldruck', info: 'z. B. Motorhaube oder beide Seiten', p: [690, 790, 890, 990], q: 'V' },
          { id: 'dv', name: 'Vollfolierung im Digitaldruck', info: 'Ihr Motiv auf dem ganzen Auto', p: [2490, 2990, 3890, 4490], q: 'V' },
          { id: 'dx', name: 'Transporter oder mehrere Firmenfahrzeuge', info: 'wir machen Ihnen ein Angebot', p: null, q: '' },
        ],
      },
      {
        id: 'design', typ: 'eins', pflicht: true, titel: 'Gestaltung', items: [
          { id: 'de', name: 'Ich habe fertige Druckdaten', p: 0, q: '' },
          { id: 'dj', name: 'Design von uns gestalten lassen', info: 'Entwurf nach Ihren Wünschen', p: 595, q: 'L' },
        ],
      },
    ],
  },
  {
    id: 'extras', name: 'Extras', kurz: 'Cabrio, Scheinwerfer, Unterboden', icon: 'extras',
    titel: 'Was darf noch dazu?',
    text: 'Wählen Sie, so viel Sie möchten.',
    gueltig: (s) => ['extras', 'veredelung', 'service'].some((g) => s.wahl[g]?.size),
    gruppen: [
      {
        id: 'extras', typ: 'mehr', titel: 'Pflege und Schutz', items: [
          { id: 'cabrio', name: 'Cabrio-Verdeck reinigen und imprägnieren', info: 'Stoffverdeck, Wasser perlt wieder ab', p: [169, 189, 209, 209], q: 'V' },
          { id: 'sw', name: 'Scheinwerfer aufbereiten und versiegeln', info: 'trübe und gelbe Scheinwerfer wieder klar', p: 129, q: 'V' },
          { id: 'ue', exkl: 'unterboden', name: 'Unterboden mit Trockeneis reinigen', info: 'Schmutz, Öl, Salz und alte Konservierung weg', p: 773.5, q: 'L' },
          { id: 'ub', exkl: 'unterboden', name: 'Unterbodenkonservierung komplett', info: 'Trockeneis, Unterbodenschutz, Hohlraumversiegelung', p: 1071, q: 'A' },
        ],
      },
      {
        id: 'veredelung', typ: 'mehr', titel: 'Veredelung', items: [
          { id: 'interior', name: 'Interior folieren', p: 250, q: 'L' },
          { id: 'ubl', name: 'Unterbodenbeleuchtung', p: 350, q: 'L' },
          { id: 'ambiente', name: 'Ambientebeleuchtung', p: 890, q: 'L' },
          { id: 'stern', name: 'Sternenhimmel', p: 1290, q: 'L' },
        ],
      },
      {
        id: 'service', typ: 'mehr', titel: 'Service', items: [
          { id: 'hol', name: 'Hol- und Bringservice', info: 'Kosten nennen wir Ihnen vorher', p: null, q: '' },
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
  const blur = [0, 5, 2.4, .6][stufe];
  const swirls = [0, .32, .12, 0][stufe];
  const id = 'g' + stufe + Math.random().toString(36).slice(2, 7);
  const kreise = swirls ? [[22, 26, 9], [40, 18, 12], [52, 30, 7], [30, 12, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width=".5" stroke-dasharray="2 1.6" opacity="${swirls}"/>`).join('') : '';
  return `<svg class="kf-glanz" viewBox="0 0 64 44" aria-hidden="true"><defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}"/></filter>`
    + `<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient></defs>`
    + `<rect width="64" height="44" rx="6" fill="url(#${id}l)"/>`
    + `<g filter="url(#${id})"><path d="M-4 30 L30 -4 L40 -4 L6 30z" fill="#fff" opacity="${.35 + stufe * .15}"/><path d="M20 48 L56 12 L60 12 L24 48z" fill="#fff" opacity="${.15 + stufe * .1}"/></g>`
    + kreise + '</svg>';
};
const glanzPunkte = (stufe) => `<span class="kf-dots" aria-label="Glanz ${stufe} von 3">${[1, 2, 3].map((i) => `<i class="${i <= stufe ? 'on' : ''}"></i>`).join('')}</span>`;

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

/* ---------- Zustand ---------- */
const s = { groesse: null, bereiche: new Set(), wahl: {}, schmutz: 0, sitzArt: '', sitzAnzahl: 5, referenz: false, name: '', auto: '', ort: '', notiz: '' };
const params = new URLSearchParams(location.search);
const start = params.get('bereich');
if (start && BEREICHE.some((b) => b.id === start)) s.bereiche.add(start);

const euro = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const rund = (n) => Math.round(n);
const gruppenVon = (b) => b.gruppen;
const alleGruppen = () => BEREICHE.flatMap(gruppenVon);
const gruppe = (id) => alleGruppen().find((g) => g.id === id);
const sichtbar = (g) => !g.zeig || g.zeig(s);
const wahl = (gid) => (s.wahl[gid] ||= new Set());

const preisVon = (it, g) => {
  let p = typeof it.p === 'function' ? it.p(s) : it.p;
  if (Array.isArray(p)) p = p[s.groesse ?? 1];
  if (p == null) return null;
  if (g?.schmutz) p *= SCHMUTZ[s.schmutz].faktor;
  return Math.round(p);
};
const preisText = (p) => (p == null ? 'auf Anfrage' : p === 0 ? 'inklusive' : 'ab ' + euro(p));

// Voreinstellung für Pflichtgruppen: erste mögliche Wahl
const vorbelegen = (b) => b.gruppen.forEach((g) => {
  if (g.typ !== 'eins' || !g.pflicht || wahl(g.id).size) return;
  const erste = g.items.find((it) => !it.braucht?.(s));
  if (erste) wahl(g.id).add(erste.id);
});

// Regeln nach jeder Änderung: gesperrte Auswahl zurücksetzen, inklusive Teile abwählen
const aufraeumen = () => {
  alleGruppen().forEach((g) => g.items?.forEach((it) => {
    const w = s.wahl[g.id];
    if (!w?.has(it.id)) return;
    if (it.braucht?.(s) || it.inkl?.(s) || (it.mit && !hat(s, it.mit[0], it.mit[1]))) {
      w.delete(it.id);
      if (g.typ === 'eins' && g.pflicht) { const e = g.items.find((x) => !x.braucht?.(s)); if (e) w.add(e.id); }
    }
  }));
};

/* ---------- Liste aller gewählten Leistungen ---------- */
const zeilen = () => {
  const out = [], schon = new Set();
  BEREICHE.filter((b) => s.bereiche.has(b.id)).forEach((b) => b.gruppen.forEach((g) => {
    if (!sichtbar(g)) return;
    if (g.typ === 'sitze') {
      const st = SITZE.find((x) => x.id === s.sitzArt);
      if (st) {
        const je = Math.round(st.p * SCHMUTZ[s.schmutz].faktor);
        out.push({ bereich: b.name, name: `${st.name}, ${s.sitzAnzahl} Sitze à ${euro(je)}`, preis: rund(je * s.sitzAnzahl) });
      }
      return;
    }
    if (g.typ === 'schmutz') {
      if (s.schmutz && (hat(s, 'innen', 'inur') ? s.sitzArt : true)) out.push({ bereich: b.name, name: `Schmutzgrad ${s.schmutz + 1} (${SCHMUTZ[s.schmutz].name}), im Preis berücksichtigt`, preis: 0, info: true });
      return;
    }
    g.items.forEach((it) => {
      const an = g.typ === 'fest' || s.wahl[g.id]?.has(it.id);
      if (!an) return;
      const p = preisVon(it, g);
      if (p === 0 && g.typ !== 'fest') return;            // „Ohne …“, „Nur Sitze“ usw.
      const k = it.key || it.id;
      if (schon.has(k)) return;
      schon.add(k);
      out.push({ bereich: b.name, name: it.zeile || it.name, preis: p });
    });
  }));
  return out;
};
const summe = () => {
  const z = zeilen();
  return { z, gesamt: rund(z.reduce((a, x) => a + (x.preis || 0), 0)), offen: z.filter((x) => x.preis == null).length };
};

/* ---------- Schritte ---------- */
const form = document.querySelector('[data-kf]');
const knopfWeiter = document.querySelector('[data-kf-next]');
const knopfZurueck = document.querySelector('[data-kf-back]');
const gesamtEl = document.querySelector('[data-kf-total]');
const balken = document.querySelector('[data-kf-bar]');
const schrittText = document.querySelector('[data-kf-stepn]');
const fussLeiste = document.querySelector('[data-kf-footer]');

const schritte = () => ['fahrzeug', 'bereiche', ...BEREICHE.filter((b) => s.bereiche.has(b.id)).map((b) => b.id), 'liste', 'anfrage', 'fertig'];
let jetzt = 'fahrzeug';

const el = (tag, attrs = {}, html = '') => {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => { if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v); });
  if (html) e.innerHTML = html;
  return e;
};
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const kopf = (titel, text) => {
  const f = document.createDocumentFragment();
  f.append(el('h2', { class: 'kf-q', tabindex: '-1' }, esc(titel)));
  if (text) f.append(el('p', { class: 'kf-text' }, esc(text)));
  return f;
};

const renderFahrzeug = () => {
  const f = document.createDocumentFragment();
  f.append(kopf('Was für ein Auto haben Sie?', 'Die Größe bestimmt den Aufwand. Wählen Sie, was am besten passt.'));
  const box = el('div', { class: 'kf-sizes', role: 'radiogroup', 'aria-label': 'Fahrzeuggröße' });
  GROESSEN.forEach((g, i) => {
    const l = el('label', { class: 'kf-size' });
    l.innerHTML = `<input type="radio" name="groesse" value="${i}" ${s.groesse === i ? 'checked' : ''}><span>${autoSvg(g.bild)}<b>${esc(g.name)}</b><small>${esc(g.bsp)}</small></span>`;
    box.append(l);
  });
  f.append(box, el('p', { class: 'kf-fine' }, 'Transporter, Wohnmobil oder Oldtimer? Wählen Sie die ähnlichste Größe und schreiben Sie es am Ende in die Anfrage.'));
  return f;
};

const renderBereiche = () => {
  const f = document.createDocumentFragment();
  f.append(kopf('Was wünschen Sie sich?', 'Sie können mehrere Bereiche wählen. Danach geht es Schritt für Schritt durch.'));
  const box = el('div', { class: 'kf-areas' });
  BEREICHE.forEach((b) => {
    const l = el('label', { class: 'kf-area' });
    const imPaket = s.bereiche.has('paket') && ['waesche', 'lack'].includes(b.id) ? '<em>steckt teils schon im Paket</em>' : '';
    l.innerHTML = `<input type="checkbox" name="bereich" value="${b.id}" ${s.bereiche.has(b.id) ? 'checked' : ''}><span>${icon(b.icon)}<b>${esc(b.name)}</b><small>${esc(b.kurz)}</small>${imPaket}</span>`;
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
  const p = preisVon(it, g);
  const l = el('label', { class: 'kf-opt' + (gesperrt || inkl ? ' is-off' : '') + (it.stufe ? ' has-vis' : '') });
  const vis = it.stufe ? `<span class="kf-vis">${glanzSvg(it.stufe)}${glanzPunkte(it.stufe)}</span>` : '';
  const hinweis = gesperrt ? `<em>${esc(gesperrt)}</em>` : inkl ? '<em>schon enthalten</em>' : '';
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
  if (g.typ === 'schmutz') {
    const box = el('div', { class: 'kf-dirt' });
    SCHMUTZ.forEach((x, i) => {
      const l = el('label', { class: 'kf-dirt-opt' });
      const auf = x.faktor > 1 ? `+ ${Math.round((x.faktor - 1) * 100)} %` : 'Grundpreis';
      l.innerHTML = `<input type="radio" name="schmutz" value="${i}" ${s.schmutz === i ? 'checked' : ''}><span>${schmutzSvg(i)}<b>${i + 1} · ${esc(x.name)}</b><small>${esc(x.text)}</small><em class="num">${auf}</em></span>`;
      box.append(l);
    });
    fs.append(box);
    return fs;
  }
  if (g.typ === 'sitze') {
    const box = el('div', { class: 'kf-opts' });
    const keine = el('label', { class: 'kf-opt' });
    keine.innerHTML = `<input type="radio" name="sitzart" value="" ${!s.sitzArt ? 'checked' : ''}><span class="kf-opt-box"><span class="kf-opt-main"><b>Keine Sitzreinigung</b></span><span class="kf-opt-price"></span></span>`;
    box.append(keine);
    SITZE.forEach((x) => {
      const l = el('label', { class: 'kf-opt' });
      const je = Math.round(x.p * SCHMUTZ[s.schmutz].faktor);
      l.innerHTML = `<input type="radio" name="sitzart" value="${x.id}" ${s.sitzArt === x.id ? 'checked' : ''}><span class="kf-opt-box"><span class="kf-opt-main"><b>${esc(x.name)}</b></span><span class="kf-opt-price num">ab ${euro(je)} je Sitz</span></span>`;
      box.append(l);
    });
    fs.append(box);
    if (s.sitzArt) {
      const z = el('div', { class: 'kf-count' });
      z.innerHTML = `<span id="kf-anz-l">Wie viele Sitze?<small>Rückbank zählt als 2 bis 3 Sitze</small></span>`
        + `<div class="kf-stepper"><button type="button" data-anz="-1" aria-label="Ein Sitz weniger">−</button><output class="num" aria-labelledby="kf-anz-l" aria-live="polite">${s.sitzAnzahl}</output><button type="button" data-anz="1" aria-label="Ein Sitz mehr">+</button></div>`;
      fs.append(z);
    }
    return fs;
  }
  if (g.typ === 'fest') {
    const ul = el('ul', { class: 'kf-fixed' });
    g.items.forEach((it) => ul.append(el('li', {}, `<span><b>${esc(it.name)}</b>${it.info ? `<small>${esc(it.info)}</small>` : ''}</span><span class="num">${esc(preisText(preisVon(it, g)))}</span>`)));
    fs.append(ul);
    return fs;
  }
  if (g.bild === 'ppf') {
    const wrap = el('div', { class: 'kf-ppf-wrap' });
    const opts = el('div', { class: 'kf-opts' });
    g.items.forEach((it) => opts.append(renderOption(g, it)));
    wrap.append(el('figure', { class: 'kf-ppf-fig' }, ppfSvg(s) + '<figcaption>Gold = mit Folie geschützt</figcaption>'), opts);
    fs.append(wrap);
    return fs;
  }
  const opts = el('div', { class: 'kf-opts' });
  g.items.forEach((it) => opts.append(renderOption(g, it)));
  fs.append(opts);
  return fs;
};

const renderBereich = (b) => {
  const f = document.createDocumentFragment();
  f.append(kopf(b.titel, b.text));
  if (b.id === 'lack' && s.bereiche.has('paket')) f.append(el('p', { class: 'kf-note' }, 'Ihr Paket enthält schon eine Politur. Wählen Sie hier nur, wenn Sie mehr möchten. Wir stimmen das in der Anfrage mit Ihnen ab.'));
  b.gruppen.forEach((g) => { const n = renderGruppe(g); if (n) f.append(n); });
  return f;
};

const renderListe = () => {
  const f = document.createDocumentFragment();
  const { z, gesamt, offen } = summe();
  f.append(kopf('Ihre Zusammenstellung', `Für: ${GROESSEN[s.groesse].name}. Alle Preise sind Richtpreise inkl. MwSt.`));
  const ul = el('ul', { class: 'kf-sumlist' });
  let letzter = '';
  z.forEach((x) => {
    if (x.bereich !== letzter) { ul.append(el('li', { class: 'kf-sumhead' }, esc(x.bereich))); letzter = x.bereich; }
    ul.append(el('li', { class: x.info ? 'is-info' : '' }, `<span>${esc(x.name)}</span><span class="num">${x.info ? '' : esc(preisText(x.preis))}</span>`));
  });
  f.append(ul);
  const ende = s.referenz ? gesamt * .8 : gesamt;
  const tot = el('div', { class: 'kf-total', 'aria-live': 'polite' });
  tot.innerHTML = '<p class="calc-label">Richtpreis zusammen</p>'
    + `<p class="calc-price">${s.referenz && gesamt ? `<s class="num">ab ${euro(gesamt)}</s>` : ''}<span class="num">${gesamt ? 'ab ' + euro(rund(ende)) : 'auf Anfrage'}</span></p>`
    + `<p class="calc-note">${offen ? `${offen} ${offen === 1 ? 'Leistung' : 'Leistungen'} „auf Anfrage“ sind nicht mitgerechnet. ` : ''}Den genauen Preis nennen wir Ihnen, wenn wir Fotos von Ihrem Auto gesehen haben.</p>`;
  f.append(tot);
  const sw = el('label', { class: 'calc-switch kf-ref' });
  sw.innerHTML = `<input type="checkbox" name="referenz" ${s.referenz ? 'checked' : ''}><span>Als Referenzauto <strong>20 % sparen</strong><small>Dafür dürfen wir Fotos und Videos von Ihrem Auto zeigen, ohne lesbares Kennzeichen. Nur wenige Plätze.</small></span>`;
  f.append(sw);
  return f;
};

const renderAnfrage = () => {
  const f = document.createDocumentFragment();
  f.append(kopf('Anfrage senden', 'Ihre Zusammenstellung geht per WhatsApp an uns. So läuft es weiter:'));
  f.append(el('ol', { class: 'kf-flow' }, [
    ['Anfrage senden', 'WhatsApp öffnet sich mit Ihrer Liste. Sie tippen nur noch auf Senden.'],
    ['Fotos schicken', 'Ein paar Bilder von Ihrem Auto, direkt im selben Chat.'],
    ['Wir prüfen', 'Wir sehen uns Liste und Fotos an und melden uns: passt so, oder wir schlagen etwas anderes vor.'],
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
  f.append(kopf('Fast geschafft!', 'Ihre Anfrage steht in WhatsApp bereit. Tippen Sie dort auf Senden und schicken Sie uns gleich ein paar Fotos:'));
  f.append(el('ul', { class: 'checks kf-photos' }, [
    'Das Auto rundum: vorn, hinten, beide Seiten',
    'Den Lack nah im Licht, dort wo Kratzer oder Flecken sind',
    'Innenraum vorn und hinten, Sitze und Fußraum',
    'Die Felgen von nah',
  ].map((t) => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>${t}</li>`).join('')));
  f.append(el('p', { class: 'kf-text' }, 'Wir prüfen alles und melden uns, meist noch am selben Tag. Passt alles, geben wir das Go. Sonst klären wir Rückfragen oder schlagen Ihnen etwas Passenderes vor.'));
  const a = el('div', { class: 'actions' });
  a.innerHTML = `<a class="btn btn-gold" href="${esc(waLink())}" target="_blank" rel="noopener">WhatsApp noch einmal öffnen</a><button type="button" class="btn btn-line" data-neu>Neu zusammenstellen</button><a class="btn btn-line" href="tel:+4926849572269">Lieber anrufen</a>`;
  f.append(a);
  return f;
};

/* ---------- WhatsApp-Text ---------- */
const waText = () => {
  const { z, gesamt, offen } = summe();
  let letzter = '';
  const zeilenText = z.filter((x) => !x.info).map((x) => {
    const kopfzeile = x.bereich !== letzter ? `${letzter ? '\n' : ''}*${x.bereich}*\n` : '';
    letzter = x.bereich;
    return `${kopfzeile}• ${x.name}: ${preisText(x.preis)}`;
  }).join('\n');
  return 'Hallo JD Brüder, ich habe mir auf Ihrer Website im Preis-Konfigurator etwas zusammengestellt.\n\n'
    + `Name: ${s.name}\nAuto: ${s.auto} (${GROESSEN[s.groesse].name})` + (s.ort ? `\nOrt: ${s.ort}` : '')
    + (s.schmutz ? `\nInnenraum: Schmutzgrad ${s.schmutz + 1} (${SCHMUTZ[s.schmutz].name})` : '')
    + `\n\nMein Wunsch:\n${zeilenText}\n\n`
    + (gesamt ? `Richtpreis laut Website: ab ${euro(gesamt)}` + (s.referenz ? `, als Referenzauto (20 %) ab ${euro(rund(gesamt * .8))}` : '') : 'Richtpreis: auf Anfrage')
    + (offen ? `\n(${offen}× auf Anfrage nicht mitgerechnet)` : '')
    + (s.notiz ? `\n\nNotiz: ${s.notiz}` : '')
    + '\n\nFotos von meinem Auto schicke ich hier gleich mit.';
};
const waLink = () => 'https://wa.me/' + WA_NUMMER + '?text=' + encodeURIComponent(waText());

/* ---------- Ablauf ---------- */
const gueltig = () => {
  if (jetzt === 'fahrzeug') return s.groesse != null;
  if (jetzt === 'bereiche') return s.bereiche.size > 0;
  const b = BEREICHE.find((x) => x.id === jetzt);
  if (b) return b.gruppen.every((g) => !(g.typ === 'eins' && g.pflicht && sichtbar(g)) || s.wahl[g.id]?.size) && (!b.gueltig || b.gueltig(s));
  return true;
};

const fuss = () => {
  const liste = schritte();
  const i = liste.indexOf(jetzt);
  const n = liste.length - 1;                       // „fertig“ zählt nicht als Schritt
  balken.style.width = Math.min(100, (i / (n - 1)) * 100) + '%';
  schrittText.textContent = jetzt === 'fertig' ? '' : `Schritt ${i + 1} von ${n}`;
  const { z, gesamt } = summe();
  gesamtEl.textContent = s.groesse == null || !z.length ? '–' : gesamt ? 'ab ' + euro(rund(s.referenz ? gesamt * .8 : gesamt)) : 'auf Anfrage';
  knopfZurueck.hidden = i === 0 || jetzt === 'fertig';
  fussLeiste.hidden = jetzt === 'fertig';
  knopfWeiter.firstChild.textContent = jetzt === 'liste' ? 'Zur Anfrage' : jetzt === 'anfrage' ? 'Per WhatsApp senden' : 'Weiter';
  knopfWeiter.classList.toggle('is-wa', jetzt === 'anfrage');
  knopfWeiter.setAttribute('aria-disabled', String(!gueltig()));
};

const zeige = (id, fokus = true) => {
  const b = BEREICHE.find((x) => x.id === id);
  if (b) vorbelegen(b);
  aufraeumen();
  jetzt = id;
  const neu = id === 'fahrzeug' ? renderFahrzeug() : id === 'bereiche' ? renderBereiche() : id === 'liste' ? renderListe()
    : id === 'anfrage' ? renderAnfrage() : id === 'fertig' ? renderFertig() : renderBereich(b);
  form.replaceChildren(neu);
  form.dataset.step = id;
  fuss();
  if (fokus) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    form.querySelector('.kf-q')?.focus({ preventScroll: true });
  }
};

// Nach einer Auswahl den aktuellen Schritt neu zeichnen, Fokus und Scrollposition behalten
const neuZeichnen = (fokusSel) => {
  const y = window.scrollY;
  zeige(jetzt, false);
  window.scrollTo({ top: y, behavior: 'instant' });
  if (fokusSel) form.querySelector(fokusSel)?.focus({ preventScroll: true });
};

form.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'groesse') {
    s.groesse = Number(t.value);
    fuss();
    form.querySelectorAll('.kf-size').forEach((l) => l.classList.toggle('is-picked', l.contains(t)));
    setTimeout(() => { if (jetzt === 'fahrzeug') weiter(); }, 280);   // gleich weiter, wie beim Antippen erwartet
    return;
  }
  if (t.name === 'bereich') { t.checked ? s.bereiche.add(t.value) : s.bereiche.delete(t.value); return neuZeichnen(`[name="bereich"][value="${t.value}"]`); }
  if (t.name === 'schmutz') { s.schmutz = Number(t.value); return neuZeichnen(`[name="schmutz"][value="${t.value}"]`); }
  if (t.name === 'sitzart') { s.sitzArt = t.value; return neuZeichnen(`[name="sitzart"][value="${t.value}"]`); }
  if (t.name === 'referenz') { s.referenz = t.checked; return neuZeichnen('[name="referenz"]'); }
  if (['name', 'auto', 'ort', 'notiz'].includes(t.name)) return;
  const g = gruppe(t.name);
  if (!g) return;
  const w = wahl(g.id);
  if (g.typ === 'eins') { w.clear(); w.add(t.value); } else if (t.checked) w.add(t.value); else w.delete(t.value);
  const it = g.items.find((x) => x.id === t.value);
  if (t.checked && it?.exkl) g.items.forEach((x) => { if (x !== it && x.exkl === it.exkl) w.delete(x.id); });
  if (t.checked && it?.mit) { const [mg, mi] = it.mit; wahl(mg).clear(); wahl(mg).add(mi); }
  neuZeichnen(`[name="${t.name}"][value="${t.value}"]`);
});
form.addEventListener('input', (e) => {
  if (['name', 'auto', 'ort', 'notiz'].includes(e.target.name)) s[e.target.name] = e.target.value;
});
form.addEventListener('click', (e) => {
  const b = e.target.closest('[data-anz]');
  if (b) {
    s.sitzAnzahl = Math.max(1, Math.min(9, s.sitzAnzahl + Number(b.dataset.anz)));
    return neuZeichnen(`[data-anz="${b.dataset.anz}"]`);
  }
  if (e.target.closest('[data-neu]')) {
    Object.assign(s, { groesse: null, bereiche: new Set(), wahl: {}, schmutz: 0, sitzArt: '', sitzAnzahl: 5, referenz: false });
    zeige('fahrzeug');
  }
});
form.addEventListener('submit', (e) => { e.preventDefault(); weiter(); });

const hinweisFehlt = () => {
  let msg = form.querySelector('.kf-missing');
  if (!msg) { msg = el('p', { class: 'kf-missing', role: 'alert' }); form.append(msg); }
  msg.textContent = jetzt === 'fahrzeug' ? 'Bitte wählen Sie eine Fahrzeuggröße.'
    : jetzt === 'bereiche' ? 'Bitte wählen Sie mindestens einen Bereich.'
      : 'Bitte wählen Sie mindestens eine Leistung aus.';
};

function weiter() {
  if (jetzt === 'anfrage') {
    const felder = [...form.querySelectorAll('input[required]')];
    if (!felder.every((i) => i.reportValidity())) return;
    const url = waLink();
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
    return zeige('fertig');
  }
  if (!gueltig()) return hinweisFehlt();
  const liste = schritte();
  zeige(liste[liste.indexOf(jetzt) + 1]);
}
knopfWeiter.addEventListener('click', weiter);
knopfZurueck.addEventListener('click', () => {
  const liste = schritte();
  zeige(liste[Math.max(0, liste.indexOf(jetzt) - 1)]);
});

/* ---------- Prüfansicht für die Inhaber: konfigurator.html?preise ---------- */
const QUELLE = { L: 'Lexware-Artikel', A: 'aus euren Angeboten', W: 'alte Website', V: 'Vorschlag, bitte prüfen', '': '' };
if (params.has('preise')) {
  document.title = 'Preise prüfen | Konfigurator';
  const zelle = (p) => (typeof p === 'function' ? 'je nach Auswahl' : p == null ? 'auf Anfrage' : Array.isArray(p) ? p.map((x, i) => `${'KMOS'[i]} ${euro(x)}`).join('<br>') : euro(p));
  let html = '<h2 class="kf-q">Preise prüfen</h2><p class="kf-text">Nur für JD Brüder. K = Kleinwagen, M = Kompakt- und Mittelklasse, O = Oberklasse und Sportwagen, S = SUV, Van und Bus. Gelb markiert: Vorschläge, bitte prüfen. Ändern in <code>konfigurator.js</code>, Block BEREICHE.</p>';
  BEREICHE.forEach((b) => {
    html += `<h3>${esc(b.name)}</h3><table class="pricetable kf-admin num"><tbody>`;
    b.gruppen.forEach((g) => g.items?.forEach((it) => {
      html += `<tr class="q-${it.q || 'x'}"><th scope="row">${esc(it.name)}<small>${esc(g.titel || '')}</small></th><td>${zelle(it.p)}</td><td>${QUELLE[it.q || '']}</td></tr>`;
    }));
    html += '</tbody></table>';
  });
  html += '<h3>Sitze, je Sitz</h3><table class="pricetable kf-admin num"><tbody>' + SITZE.map((x) => `<tr class="q-${x.q}"><th scope="row">${esc(x.name)}</th><td>${euro(x.p)}</td><td>${QUELLE[x.q]}</td></tr>`).join('') + '</tbody></table>';
  html += '<h3>Schmutzgrad, Aufschlag auf Innenraum und Sitze</h3><table class="pricetable kf-admin num"><tbody>' + SCHMUTZ.map((x, i) => `<tr class="q-${i ? 'V' : 'x'}"><th scope="row">${i + 1} · ${x.name}</th><td>${x.faktor > 1 ? '+ ' + Math.round((x.faktor - 1) * 100) + ' %' : '–'}</td><td>${i ? QUELLE.V : ''}</td></tr>`).join('') + '</tbody></table>';
  form.innerHTML = html;
  fussLeiste.hidden = true;
  schrittText.textContent = '';
} else {
  zeige('fahrzeug', false);
}
