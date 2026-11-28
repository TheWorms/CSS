// ==UserScript==
// @name         LinuxFr Sépia — compléments
// @namespace    github.com/TheWorms/CSS
// @version      1.0.0
// @author       TheWorms
// @homepageURL  https://github.com/TheWorms/CSS
// @updateURL    https://raw.githubusercontent.com/TheWorms/CSS/main/LinuxFr/sepia.user.js
// @downloadURL  https://raw.githubusercontent.com/TheWorms/CSS/main/LinuxFr/sepia.user.js
// @description  Replie sondage/rédaction dans des <details>, raccourcit la liste Rédaction, rend la liste des sections repliable. Ajoute le bouton pleine page / centré. Complète LinuxFr Sépia.
// @match        https://linuxfr.org/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  // Transforme le <h1> + contenu d'une box en <details> replié par défaut.
  function foldBox(id, { open = false, keep = null } = {}) {
    const box = document.getElementById(id);
    if (!box || box.dataset.folded) return;
    const h1 = box.querySelector(':scope > h1');
    if (!h1) return;
    const details = document.createElement('details');
    details.open = open;
    const summary = document.createElement('summary');
    summary.style.cssText = 'cursor:pointer;list-style:revert;';
    summary.append(...h1.childNodes);
    details.append(summary);
    [...box.children].forEach(c => { if (c !== h1) details.append(c); });
    h1.replaceWith(details);
    box.dataset.folded = '1';

    if (keep) {
      const items = details.querySelectorAll('ul > li');
      items.forEach((li, i) => { if (i >= keep) li.style.display = 'none'; });
    }
  }

  foldBox('poll_box');                       // sondage replié
  foldBox('redaction_box', { open: true, keep: 5 }); // 5 dépêches en rédaction
  foldBox('sections_box');                   // ~75 sections repliées

  // Contenus lus : badge discret « lu » à côté du titre (le CSS atténue la carte).
  document.querySelectorAll('article.node .read').forEach(el => {
    const title = el.closest('article.node')?.querySelector('h1.entry-title');
    if (title && !title.querySelector('.lfr-read')) {
      const b = document.createElement('span');
      b.className = 'lfr-read';
      b.textContent = '✓ lu';
      b.style.cssText = 'font-size:.55em;margin-left:.6em;opacity:.6;font-weight:400;';
      title.append(b);
    }
  });

  // Date relative en infobulle sur les <time>
  document.querySelectorAll('time[datetime]').forEach(t => {
    const d = new Date(t.getAttribute('datetime'));
    const diff = (Date.now() - d) / 1000;
    const units = [[86400, 'j'], [3600, 'h'], [60, 'min']];
    for (const [s, u] of units) {
      if (diff >= s) { t.title = `il y a ${Math.floor(diff / s)} ${u}`; break; }
    }
  });

  // Bascule pleine page / centré (mémorisée)
  const KEY = 'lf-fullpage';
  const root = document.documentElement;
  try { if (localStorage.getItem(KEY) === '1') root.classList.add('lf-full'); } catch (e) {}
  const nav = document.querySelector('nav#site');
  if (nav) {
    const btn = document.createElement('button');
    btn.id = 'lf-fullpage'; btn.type = 'button';
    const sync = () => {
      const full = root.classList.contains('lf-full');
      btn.textContent = full ? '⤡ Centré' : '⤢ Pleine page';
      btn.title = full ? 'Revenir à une largeur limitée' : 'Utiliser toute la largeur';
    };
    btn.onclick = () => {
      root.classList.toggle('lf-full');
      try { localStorage.setItem(KEY, root.classList.contains('lf-full') ? '1' : '0'); } catch (e) {}
      sync();
    };
    sync(); nav.append(btn);
  }
})();
