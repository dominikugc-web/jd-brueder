/* Weihnachtsaktion (Wunsch von David, 21.12.2026): 20 % auf die Aufbereitung, dazu Weihnachtsschmuck.
   Läuft nach BIS von selbst aus, danach sieht die Seite wieder normal aus. Hier steht das einzige Datum für die Technik;
   der sichtbare Text „31.12.“ steht zusätzlich in index.html. Zum Ansehen außerhalb der Zeit: ?weihnachten an die Adresse hängen. */
(() => {
  const BIS = '2026-12-31';
  const d = new Date(), z = (n) => String(n).padStart(2, '0');
  const heute = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  if (heute > BIS && !new URLSearchParams(location.search).has('weihnachten')) return;
  document.documentElement.classList.add('xmas');
  document.documentElement.dataset.xmasBis = BIS;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Schneefall: verteilt Flocken in alle Felder mit data-snow="Anzahl"
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('[data-snow]').forEach((feld) => {
    const zufall = (a, b) => a + Math.random() * (b - a);
    for (let k = 0; k < Number(feld.dataset.snow); k++) {
      const f = document.createElement('i');
      f.style.cssText = `--x:${zufall(0, 100).toFixed(1)}%;--s:${zufall(2, 6).toFixed(1)}px;--o:${zufall(.4, .95).toFixed(2)};--t:${zufall(7, 15).toFixed(1)}s;--d:${zufall(-15, 0).toFixed(1)}s;--w:${zufall(-30, 30).toFixed(0)}px`;
      feld.append(f);
    }
  }));
})();
