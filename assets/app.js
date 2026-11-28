'use strict';
// Lucas FPV — lecture publique uniquement, aucune clé dans le navigateur.
function initCompteurs() {
  const total = document.querySelector('[data-total]');
  const note = document.querySelector('[data-status]');
  const champs = document.querySelectorAll('[data-network]');
  if (!total && !note && !champs.length) return;
  const source = document.querySelector('a[data-source]')?.href || new URL('../stats.json', document.baseURI).href;
  const titre = document.querySelector('[data-label]');
  const bouton = document.querySelector('[data-reload]');
  const reseaux = ['youtube', 'instagram', 'tiktok'];
  const format = new Intl.NumberFormat('fr-FR');
  let occupe = false;
  let dernier = '';
  async function lire() {
    if (occupe) return;
    occupe = true;
    if (bouton) bouton.disabled = true;
    const controle = new AbortController();
    const delai = setTimeout(() => controle.abort(), 10000);
    try {
      const reponse = await fetch(source, { cache: 'no-store', signal: controle.signal });
      if (!reponse.ok) throw new Error('Relevé inaccessible');
      const d = await reponse.json();
      const valides = reseaux.filter(k => Number.isSafeInteger(d.stats?.[k]) && d.stats[k] >= 0);
      if (!valides.length) throw new Error('Relevé vide');
      for (const champ of champs) {
        const k = champ.dataset.network;
        champ.textContent = valides.includes(k) ? format.format(d.stats[k]) + (d.stats[k] > 1 ? ' abonnés' : ' abonné') : 'Indisponible';
      }
      if (total) total.textContent = format.format(valides.reduce((s, k) => s + d.stats[k], 0));
      if (titre) titre.textContent = valides.length === 3 ? 'Abonnements cumulés' : `Sous-total · ${valides.length}/3 réseaux`;
      const date = new Date(d.at);
      dernier = Number.isFinite(d.at) && !Number.isNaN(date.getTime()) ? 'Dernier relevé : ' + date.toLocaleString('fr-FR', {dateStyle:'medium',timeStyle:'short'}) : 'Date du relevé indisponible';
      if (note) note.textContent = dernier;
    } catch {
      if (note) note.textContent = dernier ? dernier + ' · actualisation indisponible' : 'Compteurs indisponibles. Ouvre le relevé brut pour vérifier les chiffres.';
    } finally {
      clearTimeout(delai);
      occupe = false;
      if (bouton) bouton.disabled = false;
    }
  }
  if (bouton) { bouton.hidden = false; bouton.addEventListener('click', lire); }
  lire();
  setInterval(() => { if (!document.hidden) lire(); }, 300000);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCompteurs, {once:true});
else initCompteurs();
