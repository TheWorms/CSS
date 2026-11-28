// ==UserScript==
// @name         DistroWatch Hybride
// @namespace    github.com/TheWorms/CSS
// @version      4.8.1
// @author       TheWorms
// @homepageURL  https://github.com/TheWorms/CSS
// @supportURL   https://github.com/TheWorms/CSS/issues
// @updateURL    https://raw.githubusercontent.com/TheWorms/CSS/main/DistroWatch/distrowatch.user.js
// @downloadURL  https://raw.githubusercontent.com/TheWorms/CSS/main/DistroWatch/distrowatch.user.js
// @description  Thème « Hybride » pour distrowatch.com : en-tête compact, menus regroupés, nouvelle à la une, podium, fiches en 3 colonnes, pages lisibles sans défiler, images en fenêtre modale, publicités masquées. Complète DistroWatch Hybride (CSS).
// @match        https://distrowatch.com/*
// @match        https://www.distrowatch.com/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  // ---------- Réglages ----------
  const SWAP_COLUMNS = true;         // accueil : classement à gauche, listes à droite ; false = ordre du site
  const HERO = true;                 // accueil : la nouvelle la plus récente « À la une »
  const HD_THUMBS = true;            // captures en taille réelle (plus nettes) au lieu des miniatures 150 px
  const RANK_LOGOS = true;           // logos des distributions dans le podium (sinon monogrammes)
  const RANK_VISIBLE = 15;           // lignes du classement visibles avant « Voir tout le classement »
  const TAB_ROWS = 12;               // lignes visibles dans chaque onglet avant « Voir tout »
  const LIST_LIMIT = 120;            // longues listes (sondages…) : éléments visibles avant « Afficher tout »
  const DISTRO_NEWS = 8;             // fiche distribution : annonces et actualités visibles par liste avant « Afficher tout »
  const HEADER_EXTRA_SEARCH = false; // en-tête : true = ajoute le sélecteur de distribution et la recherche DuckDuckGo
  const KEEP_DROPMENU = false;       // true = garde les menus déroulants d'origine au lieu des menus regroupés
  const HIDE_EMPTY_SIDEBAR = true;   // colonne latérale qui ne contenait que des pubs : supprimée, le contenu prend la largeur

  // Mode debug : localStorage.setItem('dwDebug', '1') puis recharger la page (durées et détails dans la console).
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    json(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  };
  const DEBUG = store.get('dwDebug', '') === '1';
  const log = (...args) => { if (DEBUG) console.info('[DistroWatch]', ...args); };

  const doc = document;
  const root = doc.documentElement;
  const txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const mono = (s) => s.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?';
  const el = (tag, cls, text) => {
    const e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const after = (node, ref) => ref.parentNode.insertBefore(node, ref.nextSibling);
  const isShown = (e) => e.style.display !== 'none' && !e.classList.contains('dw-hidden');
  const hideBox = (e) => {
    if (!e || e.querySelector('img[src*="dwbanner"]')) return; // le logo du site n'est jamais masqué
    e.style.setProperty('display', 'none', 'important');
    const next = e.nextElementSibling;
    if (next && next.tagName === 'BR') next.style.display = 'none';
  };
  const DL_ICON = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"></path></svg>';
  const CHEVRON = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>';

  // ---------- Langue du site (lue sur les liens de l'en-tête : peu de texte, donc rapide) ----------

  const navTxt = Array.from(doc.querySelectorAll('th.NavMenu')).map(txt).join(' ');
  const FR = /^fr/i.test(root.lang || '') || /Recherche|Paquets|Commentaires|Sorties à venir/.test(navTxt);
  const L = FR ? {
    all: 'Tout', release: 'Sorties', dev: 'Développement', weekly: 'Hebdo', options: 'Options', filter: 'Filtrer les actualités',
    kRelease: 'Sortie', kDev: 'Développement', kWeekly: 'Hebdo', kNews: 'Actu', notRated: 'Non noté', featured: 'À la une',
    more: 'Lire la suite', less: 'Réduire', perDay: '/ jour', rankAll: 'Voir tout le classement', listAll: 'Voir tout',
    tDistros: 'Distributions', tPackages: 'Paquets', tPodcasts: 'Podcasts', shot: 'Voir la capture', iso: 'ISO', dl: 'Télécharger',
    toggle: 'Afficher ou masquer', units: { KB: 'Ko', MB: 'Mo', GB: 'Go' }, locale: 'fr-FR',
    home: 'Accueil', mNews: 'Actualités', mDistros: 'Distributions', mPackages: 'Paquets', mHelp: 'Aide', mSite: 'DistroWatch', menu: 'Menu principal',
    overview: 'Présentation', releases: 'Annonces de sortie', headlines: 'Actualités', reviews: (n) => n + ' avis', showAll: 'Afficher tout', showLess: 'Réduire',
    sCriteria: 'Par critères', sPackage: 'Par paquet', sAdvanced: 'Recherche avancée', sHelp: 'Aide', sQuick: 'Recherches rapides', sArticles: 'Recherche d\'articles',
    filter2: 'Filtrer…', showMore: (n) => 'Afficher tout (' + n + ')', allYears: 'Toutes', readMore: 'Lire la suite', writeReview: 'Écrire un avis', noMatch: 'Aucun résultat',
    notes: 'Notes et légende', vFeat: 'Caractéristiques', vPkgs: 'Paquets', vPage: (a, b) => 'Page ' + a + ' / ' + b, vPrev: 'Précédent', vNext: 'Suivant', close: 'Fermer', prev: 'Image précédente', next: 'Image suivante',
    wait: ['En attente', 'Pas encore prêts', 'Marque déposée'], newest: 'plus récentes d\'abord',
    qBeginners: 'Débutants', qSecure: 'Secure Boot', qNoSystemd: 'Sans systemd', qAI: 'IA / LLM', qPi: 'Raspberry Pi'
  } : {
    all: 'All', release: 'Releases', dev: 'Development', weekly: 'Weekly', options: 'Options', filter: 'Filter news',
    kRelease: 'Release', kDev: 'Development', kWeekly: 'Weekly', kNews: 'News', notRated: 'Not rated', featured: 'Featured',
    more: 'Read more', less: 'Show less', perDay: '/ day', rankAll: 'Show full ranking', listAll: 'Show all',
    tDistros: 'Distributions', tPackages: 'Packages', tPodcasts: 'Podcasts', shot: 'View screenshot', iso: 'ISO', dl: 'Download',
    toggle: 'Show or hide', units: { KB: 'KB', MB: 'MB', GB: 'GB' }, locale: 'en-GB',
    home: 'Home', mNews: 'News', mDistros: 'Distributions', mPackages: 'Packages', mHelp: 'Help', mSite: 'DistroWatch', menu: 'Main menu',
    overview: 'Overview', releases: 'Release announcements', headlines: 'Headlines', reviews: (n) => n + ' reviews', showAll: 'Show all', showLess: 'Show less',
    sCriteria: 'By criteria', sPackage: 'By package', sAdvanced: 'Advanced search', sHelp: 'Help', sQuick: 'Quick searches', sArticles: 'Article search',
    filter2: 'Filter…', showMore: (n) => 'Show all (' + n + ')', allYears: 'All', readMore: 'Read more', writeReview: 'Write a review', noMatch: 'No match',
    notes: 'Notes and legend', vFeat: 'Features', vPkgs: 'Packages', vPage: (a, b) => 'Page ' + a + ' / ' + b, vPrev: 'Previous', vNext: 'Next', close: 'Close', prev: 'Previous image', next: 'Next image',
    wait: ['Waiting', 'Not yet ready', 'Trademark concerns'], newest: 'newest first',
    qBeginners: 'Beginner friendly', qSecure: 'Secure Boot', qNoSystemd: 'No systemd', qAI: 'AI / LLM', qPi: 'Raspberry Pi'
  };
  const KIND_LABELS = { release: L.kRelease, dev: L.kDev, weekly: L.kWeekly, news: L.kNews };

  const fmtDate = (iso, long) => {
    try {
      const d = new Date(iso + 'T12:00:00');
      const sameYear = d.getFullYear() === new Date().getFullYear();
      const opts = long ? { day: 'numeric', month: 'long', year: 'numeric' }
        : (sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
      return new Intl.DateTimeFormat(L.locale, opts).format(d);
    } catch (e) { return iso; }
  };

  // ---------- Couleurs du site (toutes les lectures de style avant la première modification) ----------

  // Lire les styles calculés oblige le navigateur à styler toute la page (~300 ms sur les
  // classements de 2 000 lignes) : le mode sombre est donc détecté sans lecture de style,
  // et la vérification par la couleur du fond n'a lieu qu'après l'affichage.
  function siteColors() {
    const dark = !!doc.querySelector('link[rel="stylesheet"][href*="dark" i], a[href*="theme=light"]');
    if (dark) root.classList.add('dw-dark');
    return dark;
  }

  function lateDarkCheck() {
    if (root.classList.contains('dw-dark')) return;
    const body = getComputedStyle(doc.body).backgroundColor.match(/\d+(\.\d+)?/g);
    if (body && body.length >= 3 && !(body.length > 3 && +body[3] === 0) && (0.2126 * body[0] + 0.7152 * body[1] + 0.0722 * body[2]) / 255 < 0.4) root.classList.add('dw-dark');
  }

  // ---------- Publicités ----------

  const AD_HEADERS = /^(3CX|Sidebar Sponsor|3CX Links|VoIP \/ PBX HowTos by 3CX|TUXEDO|NovaCustom|Star Labs|Publicité|Advertisement|Advertising|Werbung|Publicidad|Publicidade|Linux Training|Extended Lifecycle Support by TuxCare)$/i;
  const CONTENT = 'td.News1, td.rStory, td.phr2, td.NewsText, td.List, td.Info, th.Info, td.TablesTitle';

  function hideAds() {
    // Bannière en haut de page : tableau sans texte, une image de pub (dossier « cpxtu », hors logo)
    for (const t of doc.body.children) {
      if (t.tagName === 'TABLE' && !t.dataset.dwAd && t.querySelector(':scope > tbody > tr > td > a > img[src*="cpxtu/"]') &&
          !t.querySelector('img[src*="dwbanner"]') && !txt(t)) { t.dataset.dwAd = '1'; hideBox(t); }
    }

    // Encadrés publicitaires : bandeau connu, petit bloc avec image de sponsor, ou bloc qui ne contient qu'une
    // Google Ad (un encadré de contenu avec une pub incrustée reste affiché : seule la pub disparaît, plus bas)
    const visibleLen = (t) => {
      let n = t.textContent.length;
      for (const s of t.querySelectorAll('script')) n -= s.textContent.length;
      return n;
    };
    for (const h of doc.querySelectorAll('th.Invert, td.Invert')) {
      const t = h.closest('table');
      if (!t || t.dataset.dwAd || t.classList.contains('dw-grid')) continue;
      let ad = AD_HEADERS.test(txt(h));
      if (!ad && !t.querySelector(CONTENT)) {
        if (t.querySelector('img[src*="images/k/"], a[href*="cx.com"] > img')) ad = visibleLen(t) < 1500;
        else if (t.querySelector('ins.adsbygoogle')) ad = visibleLen(t) - txt(h).length < 200;
      }
      if (ad) { t.dataset.dwAd = '1'; hideBox(t); }
    }

    // Annonce « Sponsored Listing » dans le fil des nouvelles
    for (const d of doc.querySelectorAll('td.NewsDate')) {
      if (!/sponsor/i.test(txt(d))) continue;
      const item = d.closest('td.News1');
      if (item && item.parentElement) hideBox(item.parentElement);
    }

    // « DistroWatch.com is sponsored by 3CX »
    for (const c of doc.querySelectorAll('td.NewsLogo')) if (/sponsored by/i.test(txt(c))) hideBox(c);

    // Google Ads, y compris ceux insérés au milieu des articles : l'enveloppe vide disparaît avec
    for (const ins of doc.querySelectorAll('ins.adsbygoogle')) {
      let box = ins;
      for (let i = 0; i < 2; i++) {
        const p = box.parentElement;
        if (!p || p.tagName !== 'DIV' || Array.from(p.children).some((c) => c !== box && c.tagName !== 'SCRIPT' && c.tagName !== 'INS')) break;
        box = p;
      }
      box.style.setProperty('display', 'none', 'important');
    }
  }

  // ---------- En-tête en une barre : logo · recherche · au hasard · langues + mode sombre ----------

  function setupHeader() {
    const logo = doc.querySelector('img[src*="dwbanner"]');
    const head = logo && logo.closest('body > table');
    if (!head || head.querySelector('.dw-topbar')) return null;
    head.classList.add('dw-header');
    const row = head.rows[0];
    if (!row) return null;

    const bar = el('div', 'dw-topbar');
    const brand = logo.closest('a') || logo;
    brand.classList.add('dw-brand');
    bar.appendChild(brand);

    const forms = Array.from(row.querySelectorAll('form'));
    const action = (f) => f.getAttribute('action') || '';
    const main = forms.find((f) => /table\.php/.test(action(f)) && f.querySelector('input[type="text"]'));
    const select = forms.find((f) => f.querySelector('select'));
    const ddg = forms.find((f) => /duckduckgo/i.test(action(f)));
    const random = forms.find((f) => /random\.php/.test(action(f)));
    if (main) {
      main.classList.add('dw-s-main');
      const input = main.querySelector('input[type="text"]');
      if (input) {
        if (input.value && !input.placeholder) {
          input.placeholder = input.value.replace(/\s+Name$/i, '');
          input.value = '';
          input.removeAttribute('onfocus');
        }
        input.setAttribute('aria-label', input.placeholder || 'Search');
      }
      bar.appendChild(main);
    }
    if (HEADER_EXTRA_SEARCH) [select, ddg].forEach((f) => { if (f) { f.classList.add('dw-s-extra'); bar.appendChild(f); } });
    if (random) {
      const submit = random.querySelector('input[type="submit"]');
      const a = el('a', 'dw-random-link', submit ? submit.value : 'Random');
      a.href = new URL(action(random), location.href).href;
      bar.appendChild(a);
    }

    const tools = el('div', 'dw-tools');
    row.querySelectorAll('a[href*="language="]').forEach((a) => { a.classList.add('dw-lang'); tools.appendChild(a); });
    const theme = row.querySelector('a[href*="theme="]');
    if (theme) {
      theme.classList.add('dw-theme');
      const img = theme.querySelector('img');
      theme.setAttribute('aria-label', (img && img.title) || 'Theme');
      tools.appendChild(theme);
    }
    bar.appendChild(tools);

    const tr = doc.createElement('tr');
    const td = el('td', 'dw-bar-cell');
    td.colSpan = row.cells.length || 2;
    td.appendChild(bar);
    tr.appendChild(td);
    row.parentNode.insertBefore(tr, row);
    row.classList.add('dw-hidden');
    return row;
  }

  // ---------- Menus déroulants regroupés (liens de l'en-tête + liens des anciens menus) ----------

  const norm = (href) => {
    try {
      const u = new URL(href, location.href);
      if (u.origin !== location.origin && !/distrowatch\.com$/.test(u.hostname)) return null;
      return (u.pathname.replace(/^\/+/, '') + u.search + u.hash).replace(/^index\.php$/, '');
    } catch (e) { return null; }
  };

  const MENU_GROUPS = [
    ['mNews', [/^dwres\.php\?resource=headlines$/, /^weekly\.php\?issue=current$/, /^weekly\.php\?issue=current&mode=67#comments$/, /#upcoming$/,
      /^weekly\.php$/, /resource=article-search$/, /^polls\.php$/, /resource=ratings$/, /resource=ranking$/, /resource=podcast-mobile$/]],
    ['mDistros', [/^search\.php$/, /resource=major$/, /resource=popularity$/, /resource=submit$/, /resource=bittorrent$/, /^search\.php#advanced$/,
      /^new(#new)?$/, /resource=trending$/, /resource=origin$/, /resource=discontinued$/, /^random\.php$/, /resource=upload-torrent$/,
      /resource=keys$/, /resource=family-tree$/]],
    ['mPackages', [/^packages\.php$/, /resource=package-management$/, /resource=compare-packages$/, /resource=package-in-distro$/]],
    ['mHelp', [/resource=beginners-intro$/, /resource=faq$/, /resource=glossary$/, /resource=sitemap$/, /mobile=1$/, /^qanda\.php$/,
      /^tips\.php$/, /resource=man-pages$/, /resource=links$/, /resource=hardware$/, /resource=security$/, /resource=faq#lugs$/]],
    ['mSite', [/resource=about$/, /resource=advertise$/, /resource=contact$/, /resource=contributing$/, /resource=donate$/,
      /resource=donations$/, /resource=select-language$/]]
  ];

  function setupMenus(row) {
    if (KEEP_DROPMENU || doc.querySelector('.dw-mainnav')) return;
    const oldMenu = doc.querySelector('ul.dropmenu');
    const headLinks = row ? Array.from(row.querySelectorAll('th.NavMenu a[href]')) : [];
    const menuLinks = oldMenu ? Array.from(oldMenu.querySelectorAll('.dropdown-content a[href]')) : [];
    if (!headLinks.length && !menuLinks.length) return;

    // Liens uniques ; ceux de l'en-tête passent en premier (libellés du site, dans sa langue)
    const pool = new Map();
    const take = (a, primary) => {
      const k = norm(a.getAttribute('href'));
      if (k === null || pool.has(k)) return;
      pool.set(k, { a, primary, k });
    };
    headLinks.forEach((a) => take(a, true));
    menuLinks.forEach((a) => take(a, false));

    const here = norm(location.href) || '';
    const home = pool.get('');
    pool.delete('');

    const nav = el('nav', 'dw-mainnav');
    nav.setAttribute('aria-label', L.menu);
    const inner = el('div', 'dw-mainnav-in');
    const homeLink = el('a', 'dw-navlink', L.home);
    homeLink.href = home ? home.a.href : '/';
    if (here === '') homeLink.setAttribute('aria-current', 'page');
    inner.appendChild(homeLink);

    const used = new Set();
    const menus = [];
    MENU_GROUPS.forEach(([labelKey, rules], gi) => {
      const items = [];
      rules.forEach((re) => {
        for (const [k, it] of pool) if (!used.has(k) && re.test(k)) { used.add(k); items.push(it); }
      });
      if (gi === MENU_GROUPS.length - 1) for (const [k, it] of pool) if (!used.has(k)) { used.add(k); items.push(it); }
      if (!items.length) return;
      items.sort((x, y) => (y.primary ? 1 : 0) - (x.primary ? 1 : 0));

      const wrap = el('div', 'dw-menu');
      const id = 'dw-dd-' + gi;
      const btn = el('button', 'dw-menubtn', L[labelKey]);
      btn.type = 'button';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', id);
      btn.insertAdjacentHTML('beforeend', CHEVRON);
      const dd = el('div', 'dw-dd');
      dd.id = id;
      let lastPrimary = null;
      items.forEach((it) => {
        if (lastPrimary === true && !it.primary) dd.appendChild(el('hr', 'dw-sep'));
        lastPrimary = it.primary;
        const a = el('a', null, txt(it.a));
        a.href = it.a.href;
        if (it.k === here) { a.setAttribute('aria-current', 'page'); btn.classList.add('dw-current'); }
        dd.appendChild(a);
      });
      wrap.append(btn, dd);
      inner.appendChild(wrap);
      menus.push({ wrap, btn });
    });
    nav.appendChild(inner);

    // Ouverture au clic (tactile, clavier) ; le survol est géré par le CSS
    const closeAll = (except) => menus.forEach((m) => {
      if (m.wrap === except) return;
      m.wrap.classList.remove('dw-open');
      m.btn.setAttribute('aria-expanded', 'false');
    });
    nav.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.dw-menubtn');
      if (!btn) return;
      const wrap = btn.parentElement;
      const open = !wrap.classList.contains('dw-open');
      closeAll(wrap);
      wrap.classList.toggle('dw-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      const wrap = ev.target.closest('.dw-menu');
      closeAll();
      if (wrap) wrap.querySelector('.dw-menubtn').focus();
    });
    // Au clavier : le menu se referme quand le focus en sort
    nav.addEventListener('focusout', (ev) => {
      const wrap = ev.target.closest('.dw-menu');
      if (wrap && !wrap.contains(ev.relatedTarget)) {
        wrap.classList.remove('dw-open');
        wrap.querySelector('.dw-menubtn').setAttribute('aria-expanded', 'false');
      }
    });
    doc.addEventListener('click', (ev) => { if (!nav.contains(ev.target)) closeAll(); }, { passive: true });

    const head = row && row.closest('table');
    if (oldMenu) {
      oldMenu.parentNode.insertBefore(nav, oldMenu);
      oldMenu.classList.add('dw-hidden');
    } else if (head) {
      after(nav, head);
    }
    log('menus regroupés : ' + menus.length + ' menus, ' + used.size + ' liens');
  }

  // ---------- Grilles de page (2 ou 3 colonnes) ----------

  function cellWidth(c) {
    const m = (c.getAttribute('style') || '').match(/width:\s*(\d+)%/);
    if (m) return parseInt(m[1], 10);
    const w = c.getAttribute('width');
    return w && /%$/.test(w) ? parseInt(w, 10) : 0;
  }

  function setupGrids() {
    const out = { center: null, mains: [], sides: [] };
    for (const t of doc.body.children) {
      if (t.tagName !== 'TABLE' || t.classList.contains('dw-header') || t.dataset.dwAd || !t.rows.length) continue;

      // Titre de page (encadré beige avec un h1)
      if (t.querySelector(':scope > tbody > tr > td.Introduction1 > h1')) { t.classList.add('dw-pagehead'); continue; }

      const cells = Array.from(t.rows[0].cells);
      const hasInvert = !!t.querySelector('th.Invert, th.TablesInvert');

      // Pied de page : une seule cellule, pas de bandeau, mention « Copyright © »
      if (!hasInvert && t.rows.length === 1 && cells.length === 1 && /Copyright\s*©/.test(cells[0].textContent)) { t.classList.add('dw-footer'); continue; }

      const widths = cells.map(cellWidth);
      if (cells.length < 2 || !hasInvert || !widths.some((w) => w > 0 && w <= 30)) {
        // Hors grille : encadré posé directement dans la page, ou enveloppe d'un tableau de données
        if (t.rows[0].querySelector(':scope > th.Invert')) t.classList.add('dw-box', 'dw-solo');
        else if (t.matches('table.Auto, table.Info')) t.classList.add('dw-data');
        else if (t.querySelector('table.Auto, table.Info')) t.classList.add('dw-wrap');
        continue;
      }
      t.classList.add('dw-grid');

      if (cells.length === 3 && cells[1].querySelector('td.News1')) {
        const [left, center, right] = cells;
        left.classList.add('dw-side', 'dw-left');
        right.classList.add('dw-side', 'dw-right');
        center.classList.add('dw-center');
        if (SWAP_COLUMNS && !t.dataset.dwSwapped) {
          const tmp = doc.createDocumentFragment();
          while (left.firstChild) tmp.appendChild(left.firstChild);
          while (right.firstChild) left.appendChild(right.firstChild);
          right.appendChild(tmp);
          t.dataset.dwSwapped = '1';
        }
        out.center = center;
        out.sides.push(left, right);
        Array.from(center.children).filter((c) => c.tagName === 'TABLE').slice(1).forEach((c) => c.classList.add('dw-box'));
        continue;
      }

      cells.forEach((c, i) => {
        if (widths[i] > 0 && widths[i] <= 30) { c.classList.add('dw-side'); out.sides.push(c); }
        else {
          c.classList.add('dw-main');
          out.mains.push(c);
          for (const k of c.children) if (k.tagName === 'TABLE') k.classList.add('dw-box');
        }
      });
    }
    return out;
  }

  function dropEmptySides(sides) {
    if (!HIDE_EMPTY_SIDEBAR) return;
    sides.forEach((s) => {
      const visible = Array.from(s.children).some((c) => (c.tagName === 'TABLE' || c.classList.contains('dw-tabs')) && isShown(c));
      if (!visible) {
        s.classList.add('dw-hidden');
        const g = s.closest('table.dw-grid');
        if (g) g.classList.add('dw-noside');
      }
    });
  }

  // ---------- Nouvelles (accueil, page d'une nouvelle) ----------

  function kindOf(headline) {
    if (/Development Release/i.test(headline)) return 'dev';
    if (/DistroWatch Weekly/i.test(headline)) return 'weekly';
    if (/Release/i.test(headline)) return 'release';
    return 'news';
  }

  function findDownload(textCell) {
    const a = Array.from(textCell.querySelectorAll('a[href]')).find((x) => /\.(iso|img|img\.xz|img\.gz|qcow2|ova|tar\.xz|zip)(\?|#|$)/i.test(x.getAttribute('href')));
    if (!a) return null;
    let size = '';
    const next = a.nextSibling && a.nextSibling.nodeType === 3 ? a.nextSibling.nodeValue.slice(0, 80) : '';
    const m = next.match(/([\d][\d.,]*)\s*(KB|MB|GB)/i);
    if (m) size = (FR ? m[1].replace(/,/g, ' ') : m[1]) + ' ' + L.units[m[2].toUpperCase()];
    const isIso = /\.iso(\?|#|$)/i.test(a.getAttribute('href'));
    return { href: a.href, label: (isIso ? L.iso : L.dl) + (size ? ' · ' + size : '') };
  }

  function readItem(cell) {
    const table = cell.querySelector(':scope > table');
    if (!table) return null;
    const dateEl = table.querySelector('td.NewsDate');
    const headEl = table.querySelector('td.NewsHeadline');
    const logoCell = table.querySelector('td.NewsLogo');
    const textCell = table.querySelector('td.NewsText');
    if (!dateEl) return headEl ? { options: true, cell } : null;
    const date = txt(dateEl);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !headEl || !textCell) return null;
    const headline = txt(headEl);
    const rm = logoCell && txt(logoCell).match(/\(([\d.]+|--)\)/);
    return {
      cell, table, headEl, logoCell, textCell, date, headline,
      kind: kindOf(headline),
      rating: rm ? (rm[1] === '--' ? L.notRated : rm[1] + ' / 10') : '',
      logoImg: logoCell && (logoCell.querySelector('img.logo') || logoCell.querySelector('img[src*="icon-large"]')),
      shotImg: logoCell && logoCell.querySelector('img[src*="slinks/"]'),
      rate: logoCell && Array.from(logoCell.querySelectorAll('a')).find((a) => /resource=ratings/.test(a.getAttribute('href') || '')),
      download: findDownload(textCell),
      title: headline.replace(/^[^:]{3,40}:\s*/, '')
    };
  }

  function shotNode(it, eager) {
    const shotLink = it.shotImg.closest('a');
    const a = el('a', 'dw-shotlink');
    a.href = shotLink ? shotLink.href : it.shotImg.src;
    a.setAttribute('aria-label', L.shot);
    const img = doc.createElement('img');
    img.className = 'dw-shot';
    img.alt = '';
    img.decoding = 'async';
    if (eager) img.setAttribute('fetchpriority', 'high'); else img.loading = 'lazy';
    img.src = HD_THUMBS && shotLink ? shotLink.href : it.shotImg.src;
    img.addEventListener('error', () => { if (img.src !== it.shotImg.src) img.src = it.shotImg.src; }, { once: true });
    a.appendChild(img);
    return a;
  }

  function logoNode(it) {
    if (!it.logoImg) return null;
    const holder = it.logoImg.closest('a') || it.logoImg;
    holder.classList.add('dw-logo');
    return holder;
  }

  function isoNode(it) {
    if (!it.download) return null;
    const a = el('a', 'dw-iso');
    a.href = it.download.href;
    a.innerHTML = DL_ICON;
    a.appendChild(doc.createTextNode(it.download.label));
    return a;
  }

  function textNode(it, limit) {
    const body = el('div', 'dw-text');
    while (it.textCell.firstChild) body.appendChild(it.textCell.firstChild);
    const long = body.textContent.length > limit || !!body.querySelector('ul');
    if (long) body.classList.add('dw-clamp');
    return { body, long };
  }

  function moreButton() {
    const b = el('button', 'dw-more', L.more);
    b.type = 'button';
    b.setAttribute('aria-expanded', 'false');
    return b;
  }

  function buildHero(it) {
    const card = el('article', 'dw-hero');
    card.dataset.kind = it.kind;
    const media = el('div', 'dw-hero-media');
    if (it.shotImg) media.appendChild(shotNode(it, true));
    const over = el('div', 'dw-hero-over');
    const logo = logoNode(it);
    if (logo) over.appendChild(logo);
    const head = el('div', 'dw-hero-head');
    const kick = [L.featured, KIND_LABELS[it.kind], fmtDate(it.date, true)];
    if (it.rating) kick.push(it.rating);
    head.appendChild(el('p', 'dw-kicker', kick.join(' · ')));
    const h = el('h2', 'dw-hero-title');
    while (it.headEl.firstChild) h.appendChild(it.headEl.firstChild);
    head.appendChild(h);
    over.appendChild(head);
    const iso = isoNode(it);
    if (iso) over.appendChild(iso);
    media.appendChild(over);

    const bodyWrap = el('div', 'dw-hero-body');
    const { body, long } = textNode(it, 320);
    bodyWrap.appendChild(body);
    const row = el('div', 'dw-actions');
    if (long) row.appendChild(moreButton());
    if (it.rate) { it.rate.classList.add('dw-rate'); row.appendChild(it.rate); }
    if (row.childNodes.length) bodyWrap.appendChild(row);
    card.append(media, bodyWrap);
    return card;
  }

  function buildCard(it) {
    const card = el('article', 'dw-card');
    card.dataset.kind = it.kind;
    const thumb = el('div', 'dw-thumb');
    if (it.shotImg) thumb.appendChild(shotNode(it, false));
    const logo = logoNode(it);
    if (logo) thumb.appendChild(logo);
    if (!it.shotImg) thumb.classList.add(logo ? 'dw-logoonly' : 'dw-empty');
    if (!it.shotImg && !logo) thumb.appendChild(el('span', 'dw-mono', mono(it.title)));

    const bodyCol = el('div', 'dw-body');
    const meta = el('div', 'dw-meta');
    meta.appendChild(el('span', 'dw-badge dw-k-' + it.kind, KIND_LABELS[it.kind]));
    const time = el('time', null, fmtDate(it.date, false));
    time.dateTime = it.date;
    meta.appendChild(time);
    if (it.rating) meta.appendChild(el('span', 'dw-rating', it.rating));
    const h = el('h3', 'dw-title');
    while (it.headEl.firstChild) h.appendChild(it.headEl.firstChild);
    const { body, long } = textNode(it, 200);
    const row = el('div', 'dw-actions');
    if (long) row.appendChild(moreButton());
    const iso = isoNode(it);
    if (iso) row.appendChild(iso);
    if (it.rate) { it.rate.classList.add('dw-rate'); row.appendChild(it.rate); }
    bodyCol.append(meta, h, body, row);
    card.append(thumb, bodyCol);
    return card;
  }

  function enhanceNews(center) {
    if (!center || center.querySelector('.dw-card, .dw-hero')) return;
    const main = center.querySelector(':scope > table');
    if (!main) return;
    const headerRow = Array.from(main.rows).find((r) => r.querySelector(':scope > th.Invert'));
    const title = headerRow ? headerRow.querySelector('th.Invert') : null;

    const items = [];
    let optionsRow = null;
    for (const cell of main.querySelectorAll('td.News1')) {
      const it = readItem(cell);
      if (!it) continue;
      if (it.options) { if (!optionsRow) optionsRow = cell.closest('tr'); continue; }
      items.push(it);
    }
    if (!items.length) return;

    const hero = HERO ? (items.find((x) => x.kind !== 'weekly' && x.shotImg) || items[0]) : null;
    const rows = items.map((it) => {
      const card = it === hero ? buildHero(it) : buildCard(it);
      it.cell.insertBefore(card, it.table);
      it.table.style.setProperty('display', 'none', 'important');
      return { row: it.cell.closest('tr'), kind: it.kind, hero: it === hero };
    });

    // « Lire la suite » : un seul écouteur pour toute la colonne
    center.addEventListener('click', (ev) => {
      const b = ev.target.closest('.dw-more');
      if (!b) return;
      const body = b.closest('.dw-body, .dw-hero-body').querySelector('.dw-text');
      const open = body.classList.toggle('dw-open');
      b.textContent = open ? L.less : L.more;
      b.setAttribute('aria-expanded', String(open));
    });

    let anchor = headerRow || main.rows[0];
    if (headerRow) headerRow.classList.add('dw-hidden');
    const heroRow = rows.find((r) => r.hero);
    if (heroRow && anchor) { after(heroRow.row, anchor); anchor = heroRow.row; }

    const toolbarRow = doc.createElement('tr');
    const toolbarCell = el('td', 'dw-toolbar-cell');
    const bar = el('div', 'dw-toolbar');
    const h2 = el('h2');
    if (title) while (title.firstChild) h2.appendChild(title.firstChild);
    bar.appendChild(h2);

    const seg = el('div', 'dw-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', L.filter);
    const defs = [['all', L.all], ['release', L.release], ['dev', L.dev], ['weekly', L.weekly]];
    const apply = (key) => {
      rows.forEach((r) => r.row.classList.toggle('dw-hidden', !(key === 'all' || r.kind === key)));
      seg.querySelectorAll('button[data-key]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
      store.set('dwFilter', key);
    };
    defs.forEach(([key, label]) => {
      const b = el('button', null, label);
      b.type = 'button';
      b.dataset.key = key;
      seg.appendChild(b);
    });
    seg.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-key]');
      if (b) apply(b.dataset.key);
    });

    if (optionsRow) {
      optionsRow.classList.add('dw-options-row');
      const optCell = optionsRow.querySelector('td.News1');
      if (optCell) optCell.classList.add('dw-options');
      const ob = el('button', null, L.options);
      ob.type = 'button';
      const params = new URLSearchParams(location.search);
      const filtered = ['distribution', 'release', 'month', 'year'].some((k) => params.get(k) && params.get(k) !== 'all');
      const setOpt = (open) => { optionsRow.classList.toggle('dw-hidden', !open); ob.setAttribute('aria-expanded', String(open)); };
      ob.addEventListener('click', () => setOpt(optionsRow.classList.contains('dw-hidden')));
      setOpt(filtered);
      seg.appendChild(ob);
    }

    if (items.length >= 3) bar.appendChild(seg); // filtres inutiles sur une page à une ou deux nouvelles
    toolbarCell.appendChild(bar);
    toolbarRow.appendChild(toolbarCell);
    after(toolbarRow, anchor);
    if (optionsRow) after(optionsRow, toolbarRow);

    const saved = store.get('dwFilter', 'all');
    apply(defs.some((d) => d[0] === saved) ? saved : 'all');
  }

  // ---------- Classement des pages ----------

  function slugOf(a) {
    try {
      const u = new URL(a.href, location.href);
      const s = u.searchParams.get('distribution') || u.pathname.split('/').filter(Boolean).pop() || '';
      return /^[a-z0-9_-]+$/i.test(s) ? s : '';
    } catch (e) { return ''; }
  }

  function moreRow(colspan, rowsToToggle, labelMore) {
    const tr = el('tr', 'dw-morerow');
    const td = doc.createElement('td');
    if (colspan > 1) td.colSpan = colspan;
    const b = el('button', 'dw-morebtn', labelMore);
    b.type = 'button';
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      rowsToToggle.forEach((r) => r.classList.toggle('dw-hidden', !open));
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? L.less : labelMore;
    });
    td.appendChild(b);
    tr.appendChild(td);
    return tr;
  }

  function enhanceRanking() {
    // Barres limitées aux 40 premiers rangs de chaque tableau (pages de 2 000 lignes : reste fluide)
    const seen = new Map();
    const names = Array.from(doc.querySelectorAll('td.phr2')).filter((c) => {
      const t = c.parentElement.parentElement;
      const n = (seen.get(t) || 0) + 1;
      seen.set(t, n);
      return (n <= 40 || !!t.closest('.dw-side')) && !c.querySelector('.dw-bar');
    });
    if (!names.length) return;
    const rows = names.map((c) => c.parentElement);
    const table = rows[0].closest('table');
    table.classList.add('dw-rank-table');
    rows.forEach((r) => r.closest('table').classList.add('dw-rank-table'));
    const hits = rows.map((r) => {
      const h = r.querySelector(':scope > td.phr3');
      return h ? parseInt(h.textContent.replace(/[^\d]/g, ''), 10) || 0 : 0;
    });
    const maxOf = new Map();
    rows.forEach((r, i) => { const t = r.closest('table'); maxOf.set(t, Math.max(maxOf.get(t) || 1, hits[i])); });
    rows.forEach((r, i) => {
      const max = maxOf.get(r.closest('table'));
      r.classList.add('dw-rrow');
      const bar = el('span', 'dw-bar');
      const fill = doc.createElement('i');
      fill.style.setProperty('--w', Math.max(3, Math.round((hits[i] / max) * 100)) + '%');
      bar.appendChild(fill);
      names[i].appendChild(bar);
    });
    if (!table.closest('.dw-side')) return;

    if (rows.length >= 3) {
      const podium = el('div', 'dw-podium');
      [1, 0, 2].forEach((i) => {
        const a = names[i].querySelector('a');
        if (!a) return;
        const tile = el('div', 'dw-pod dw-p' + (i + 1));
        const logo = el('span', 'dw-pod-logo');
        logo.setAttribute('aria-hidden', 'true');
        const slug = slugOf(a);
        const toMono = () => { logo.textContent = mono(txt(a)); };
        if (RANK_LOGOS && slug) {
          const img = doc.createElement('img');
          img.alt = '';
          img.decoding = 'async';
          img.addEventListener('error', toMono, { once: true });
          img.src = new URL('/images/icon-large/' + slug + '.png', location.href).href;
          logo.appendChild(img);
        } else {
          toMono();
        }
        tile.append(logo, a.cloneNode(true), el('span', 'dw-pod-hpd', hits[i] + ' ' + L.perDay), el('span', 'dw-pod-rank', String(i + 1)));
        podium.appendChild(tile);
      });
      const tr = el('tr', 'dw-podium-row');
      const td = doc.createElement('td');
      td.colSpan = 3;
      td.appendChild(podium);
      tr.appendChild(td);
      const prev = rows[0].previousElementSibling;
      const before = prev && !prev.querySelector('td.phr2') ? prev : rows[0];
      before.parentNode.insertBefore(tr, before);
      rows.slice(0, 3).forEach((r) => r.classList.add('dw-hidden'));
    }
    if (rows.length > RANK_VISIBLE) {
      const extra = rows.slice(RANK_VISIBLE);
      extra.forEach((r) => r.classList.add('dw-hidden'));
      after(moreRow(3, extra, L.rankAll + ' (' + rows.length + ')'), rows[rows.length - 1]);
    }
  }

  // ---------- Colonnes latérales ----------

  const headerCell = (table) => {
    const first = table.rows[0];
    return first ? first.querySelector(':scope > th.Invert, :scope > td.Invert') : null;
  };

  function limitRows(table, n, label) {
    const body = Array.from(table.rows).slice(1).filter((r) => !r.classList.contains('dw-morerow'));
    if (body.length <= n) return;
    const extra = body.slice(n);
    extra.forEach((r) => r.classList.add('dw-hidden'));
    after(moreRow(2, extra, label), body[body.length - 1]);
  }

  function buildTabs(side) {
    if (side.querySelector('.dw-tabs')) return;
    const tables = Array.from(side.children).filter((t) => t.tagName === 'TABLE' && isShown(t));
    const defs = [
      [L.tDistros, tables.find((t) => t.rows[0] && t.rows[0].querySelector('a[href*="dwd.xml"]'))],
      [L.tPackages, tables.find((t) => t.rows[0] && t.rows[0].querySelector('a[href*="dwp.xml"]'))],
      [L.tPodcasts, tables.find((t) => t.querySelector('a[href$=".mp3" i], a[href$=".ogg" i]'))]
    ].filter((d) => d[1]);
    if (defs.length < 2) return;

    const box = el('div', 'dw-tabs');
    const list = el('div', 'dw-tablist');
    list.setAttribute('role', 'tablist');
    list.style.setProperty('--n', String(defs.length));
    const panel = el('div', 'dw-tabpanel');
    panel.setAttribute('role', 'tabpanel');
    defs[0][1].parentNode.insertBefore(box, defs[0][1]);
    const buttons = [];
    const select = (i) => {
      defs.forEach((d, j) => d[1].classList.toggle('dw-hidden', j !== i));
      buttons.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
      store.set('dwTab', String(i));
    };
    defs.forEach(([label, table], i) => {
      const b = el('button', null, label);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.dataset.i = String(i);
      buttons.push(b);
      list.appendChild(b);
      const br = table.nextElementSibling;
      if (br && br.tagName === 'BR') br.remove();
      panel.appendChild(table);
      limitRows(table, TAB_ROWS, L.listAll);
    });
    list.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-i]'); if (b) select(+b.dataset.i); });
    list.addEventListener('keydown', (ev) => {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      const cur = buttons.findIndex((b) => b.getAttribute('aria-selected') === 'true');
      const j = (cur + (ev.key === 'ArrowRight' ? 1 : defs.length - 1)) % defs.length;
      select(j);
      buttons[j].focus();
    });
    box.append(list, panel);
    const saved = parseInt(store.get('dwTab', '0'), 10);
    select(saved >= 0 && saved < defs.length ? saved : 0);
  }

  function compactRandom(side) {
    for (const table of side.children) {
      if (table.tagName !== 'TABLE' || !table.querySelector('td.News img.logo') || !table.querySelector('img[src*="slinks/"]')) continue;
      const td = table.querySelector('td.News');
      if (!td || td.querySelector('.dw-random')) continue;
      const logoImg = td.querySelector('img.logo');
      const logoA = logoImg ? (logoImg.closest('a') || logoImg) : null;
      const nameDiv = td.querySelector(':scope > div');
      const status = td.querySelector(':scope > b');
      const desc = Array.from(td.childNodes).filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' ').replace(/\s+/g, ' ').trim();
      const box = el('div', 'dw-random');
      const left = el('div', 'dw-r-logo');
      if (logoA) left.appendChild(logoA);
      const right = el('div', 'dw-r-text');
      if (nameDiv) {
        nameDiv.classList.add('dw-r-name');
        if (logoA && logoA.tagName === 'A') {
          const link = logoA.cloneNode(false);
          link.textContent = txt(nameDiv);
          nameDiv.textContent = '';
          nameDiv.appendChild(link);
        }
        right.appendChild(nameDiv);
      }
      if (desc) right.appendChild(el('p', 'dw-r-desc', desc));
      if (status) right.appendChild(status);
      box.append(left, right);
      td.textContent = '';
      td.appendChild(box);
      td.classList.add('dw-random-cell');
    }
  }

  function decorateSides(sides) {
    const collapsed = store.json('dwCollapsed', {});
    sides.forEach((side) => {
      buildTabs(side);
      compactRandom(side);
      for (const t of side.children) {
        if (t.tagName !== 'TABLE' || !isShown(t)) continue;
        const head = headerCell(t);
        if (!head && t.querySelector('a[href="popularity"]')) t.classList.add('dw-note');
        for (const c of t.querySelectorAll('td.News:not(.dw-random-cell)')) {
          const links = c.querySelectorAll(':scope > a');
          for (let i = 1; i < links.length; i++) links[i].classList.add('dw-v2');
        }
        if (!head || head.classList.contains('dw-toggle')) continue;
        const key = txt(head).slice(0, 40);
        if (!key) continue;
        head.classList.add('dw-toggle');
        head.setAttribute('role', 'button');
        head.setAttribute('aria-label', key + ' : ' + L.toggle);
        head.tabIndex = 0;
        const set = (c) => { t.classList.toggle('dw-collapsed', c); head.setAttribute('aria-expanded', String(!c)); };
        set(!!collapsed[key]);
        const toggle = (ev) => {
          if (ev.target.closest('a, select, input, button')) return;
          const c = !t.classList.contains('dw-collapsed');
          set(c);
          if (c) collapsed[key] = 1; else delete collapsed[key];
          store.set('dwCollapsed', JSON.stringify(collapsed));
        };
        head.addEventListener('click', toggle);
        head.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(ev); } });
      }
    });
  }


  // ---------- Fiche d'une distribution : trois colonnes ----------

  const hasSel = (n, sel) => n.nodeType === 1 && (n.matches(sel) || !!n.querySelector(sel));

  // Regroupe des nœuds en paragraphes séparés par deux <br> consécutifs
  function paragraphs(nodes) {
    const out = [[]];
    let brs = 0;
    for (const n of nodes) {
      if (n.nodeType === 8 || (n.nodeType === 1 && /^(SCRIPT|INS)$/.test(n.tagName))) continue;
      if (n.nodeType === 1 && n.tagName === 'BR') { brs++; continue; }
      const cur = out[out.length - 1];
      if (n.nodeType === 3 && !n.nodeValue.trim()) { if (cur.length && !brs) cur.push(n); continue; }
      if (brs >= 2 && cur.length) out.push([]);
      else if (brs === 1 && cur.length) cur.push(doc.createTextNode(' '));
      brs = 0;
      out[out.length - 1].push(n);
    }
    return out.filter((p) => p.length);
  }

  function popularityBlock(nodes) {
    const label = nodes.find((n) => n.nodeType === 1 && n.tagName === 'B');
    const text = nodes.filter((n) => n !== label).map((n) => n.textContent).join('');
    const re = /([^:,]+?):\s*(\d+)\s*\(([\d.,\s]+)\)/g;
    const items = [];
    let m;
    while ((m = re.exec(text))) items.push(m);
    const box = el('div', 'dw-d-pop');
    if (!items.length) { nodes.forEach((n) => box.appendChild(n)); return box; }
    if (label) { const sub = el('div', 'dw-d-sub'); sub.appendChild(label); box.appendChild(sub); }
    const grid = el('div', 'dw-d-popgrid');
    for (const [, period, rank, hits] of items) {
      const c = el('div', 'dw-d-pp');
      c.append(el('span', null, period.trim()), el('b', null, '#' + rank), el('span', null, hits.trim().replace(/,/g, ' ')));
      grid.appendChild(c);
    }
    box.appendChild(grid);
    return box;
  }

  function ratingBlock(nodes) {
    const bs = nodes.filter((n) => n.nodeType === 1 && n.tagName === 'B' && !n.querySelector('a'));
    const links = nodes.filter((n) => n.nodeType === 1 && n.tagName === 'A');
    const label = nodes.find((n) => n.nodeType === 1 && n.tagName === 'B' && n.querySelector('a'));
    const score = bs[0] ? parseFloat(txt(bs[0])) : NaN;
    const box = el('div', 'dw-d-rate');
    if (isNaN(score)) { nodes.forEach((n) => box.appendChild(n)); return box; }
    const sc = el('span', 'dw-d-score', String(score));
    sc.appendChild(el('small', null, '/10'));
    const stars = el('span', 'dw-d-stars');
    stars.style.setProperty('--v', Math.max(0, Math.min(100, score * 10)) + '%');
    stars.setAttribute('aria-hidden', 'true');
    box.append(sc, stars);
    const rev = links[links.length - 1];
    if (rev && bs[1]) { rev.textContent = L.reviews(txt(bs[1])); box.appendChild(rev); }
    if (label) { label.classList.add('dw-d-ratelabel'); box.appendChild(label); }
    return box;
  }

  function newsLists(table) {
    const td = table.querySelector('td.Info');
    const sections = [];
    let cur = null;
    let pending = '';
    for (const n of Array.from(td.childNodes)) {
      if (n.nodeType === 3) { pending += n.nodeValue; continue; }
      if (n.nodeType !== 1) continue;
      if (n.tagName === 'B') { cur = { title: txt(n).replace(/:\s*$/, ''), items: [], more: null }; sections.push(cur); pending = ''; continue; }
      if (n.tagName === 'A' && cur) {
        if (n.querySelector('b')) cur.more = n;
        else { const d = pending.match(/(\d{4}-\d{2}-\d{2})/); cur.items.push({ date: d ? d[1] : '', a: n }); }
        pending = '';
      }
    }
    if (!sections.some((x) => x.items.length)) return null;
    const card = el('section', 'dw-dcard dw-d-news');
    card.appendChild(el('div', 'dw-dhead', txt(headerCell(table)) || L.headlines));
    const cols = el('div', 'dw-d-newscols');
    for (const sec of sections) {
      if (!sec.items.length) continue;
      const box = el('div', 'dw-d-list');
      const isHead = sec.items.some((i) => /showheadline/.test(i.a.getAttribute('href') || ''));
      const isRel = sec.items.every((i) => /^\d+$/.test(i.a.getAttribute('href') || ''));
      const h = el('h3', null, isHead ? L.headlines : isRel ? L.releases : sec.title);
      h.title = sec.title;
      const ul = el('ul');
      sec.items.forEach((i, k) => {
        const li = el('li');
        if (k >= DISTRO_NEWS) li.className = 'dw-hidden dw-extra';
        const t = el('time', null, i.date ? fmtDate(i.date) : '');
        if (i.date) t.dateTime = i.date;
        li.append(t, i.a);
        ul.appendChild(li);
      });
      box.append(h, ul);
      const foot = el('div', 'dw-d-listfoot');
      if (sec.items.length > DISTRO_NEWS) {
        const b = el('button', 'dw-d-all', L.showAll + ' (' + sec.items.length + ')');
        b.type = 'button';
        foot.appendChild(b);
      }
      if (sec.more) { sec.more.classList.add('dw-d-more'); foot.appendChild(sec.more); }
      if (foot.childNodes.length) box.appendChild(foot);
      cols.appendChild(box);
    }
    card.appendChild(cols);
    card.addEventListener('click', (ev) => {
      const b = ev.target.closest('.dw-d-all');
      if (!b) return;
      const list = b.closest('.dw-d-list');
      const open = list.classList.toggle('dw-d-open');
      list.querySelectorAll('.dw-extra').forEach((li) => li.classList.toggle('dw-hidden', !open));
      b.textContent = open ? L.showLess : L.showAll + ' (' + list.querySelectorAll('li').length + ')';
    });
    return card;
  }

  // Lignes très longues du résumé (tests, sites) : repliées sur quelques lignes
  function clampSummary(sum) {
    for (const td of sum.querySelectorAll('td.Info')) {
      if (td.textContent.length < 240) continue;
      const box = el('div', 'dw-clamp');
      while (td.firstChild) box.appendChild(td.firstChild);
      const b = el('button', 'dw-clamp-btn', L.showAll);
      b.type = 'button';
      td.append(box, b);
    }
    sum.addEventListener('click', (ev) => {
      const b = ev.target.closest('.dw-clamp-btn');
      if (!b) return;
      const open = b.parentElement.classList.toggle('dw-clamp-open');
      b.textContent = open ? L.showLess : L.showAll;
    });
  }

  function enhanceDistro() {
    const cell = doc.querySelector('td.TablesTitle');
    if (!cell) return;
    const h1 = cell.querySelector(':scope > h1');
    const ul = cell.querySelector(':scope > ul');
    const box = cell.closest('table');
    const col = box && box.parentElement;
    if (!h1 || !ul || !col || col.tagName !== 'TD') return;
    const head = headerCell(box);
    const logo = cell.querySelector(':scope > img.logo, :scope > a > img.logo');
    const h2 = cell.querySelector(':scope > h2');
    const shotImg = cell.querySelector('img[src*="slinks/"], img[src*="screenshots/"]');
    const shot = shotImg ? (shotImg.closest('a') || shotImg) : null;
    const cap = shot && shot.previousElementSibling && shot.previousElementSibling.tagName === 'DIV' ? shot.previousElementSibling : null;

    // Lectures terminées : construction
    const rest = [];
    for (let n = ul.nextSibling; n; n = n.nextSibling) rest.push(n);
    const paras = paragraphs(rest);
    const popP = paras.find((p) => p.some((n) => hasSel(n, 'a[href*="resource=popularity"]')));
    const rateP = paras.find((p) => p.some((n) => hasSel(n, 'a[href*="resource=ratings"]')));
    const descP = paras.filter((p) => p !== popP && p !== rateP);

    const dl = el('dl', 'dw-d-attrs');
    for (const li of ul.querySelectorAll(':scope > li')) {
      const b = li.querySelector(':scope > b');
      if (!b) continue;
      const dd = el('dd');
      for (let x = b.nextSibling; x;) {
        const nx = x.nextSibling;
        if (!(x.nodeType === 1 && x.tagName === 'BR') && x.nodeType !== 8) dd.appendChild(x);
        x = nx;
      }
      dl.append(el('dt', null, txt(b).replace(/\s*:\s*$/, '')), dd);
    }

    const id = el('section', 'dw-dcard dw-d-id');
    const idHead = el('div', 'dw-dhead');
    if (head) while (head.firstChild) idHead.appendChild(head.firstChild);
    const top = el('div', 'dw-d-top');
    if (logo) { ['vspace', 'hspace', 'align', 'border'].forEach((a) => logo.removeAttribute(a)); top.appendChild(logo.closest('a') || logo); }
    const titles = el('div', 'dw-d-titles');
    titles.appendChild(h1);
    if (h2) titles.appendChild(el('div', 'dw-d-upd', txt(h2)));
    top.appendChild(titles);
    id.append(idHead, top, dl);
    if (popP) id.appendChild(popularityBlock(popP));
    if (rateP) id.appendChild(ratingBlock(rateP));

    const ov = el('section', 'dw-dcard dw-d-ov');
    ov.appendChild(el('div', 'dw-dhead', L.overview));
    const body = el('div', 'dw-d-ovbody');
    const desc = el('div', 'dw-d-desc');
    descP.forEach((p) => { const e = el('p'); p.forEach((n) => e.appendChild(n)); desc.appendChild(e); });
    body.appendChild(desc);
    if (shot) {
      const fig = el('figure', 'dw-d-shot');
      ['vspace', 'hspace', 'align', 'border', 'style'].forEach((a) => shotImg.removeAttribute(a));
      shotImg.decoding = 'async';
      if (HD_THUMBS && shot.tagName === 'A' && /\.(png|jpe?g|webp)$/i.test(shot.getAttribute('href') || '')) {
        shotImg.srcset = shotImg.getAttribute('src') + ' 480w, ' + shot.getAttribute('href') + ' 1600w';
        shotImg.sizes = '(max-width: 760px) 100vw, 560px';
      }
      fig.appendChild(shot);
      if (cap) { const fc = el('figcaption'); while (cap.firstChild) fc.appendChild(cap.firstChild); fig.appendChild(fc); }
      body.appendChild(fig);
    }
    ov.appendChild(body);

    const wrap = el('div', 'dw-distro');
    const mid = el('div', 'dw-d-col');
    mid.appendChild(ov);
    const parts = Array.from(col.children).filter((t) => t.tagName === 'TABLE' && t !== box);
    const sum = parts.find((t) => t.matches('table.Info') && t.querySelector(':scope > tbody > tr > th.Info'));
    const newsA = col.querySelector('td.Info a[href*="resource=showheadline"], td.Info a[href^="index.php?distribution="]');
    const newsTable = newsA ? newsA.closest('table.Info') : null;
    if (newsTable && newsTable !== sum) {
      const card = newsLists(newsTable);
      if (card) {
        mid.appendChild(card);
        const holder = parts.find((t) => t === newsTable || t.contains(newsTable));
        hideBox(holder || newsTable);
      }
    }
    wrap.append(id, mid);
    if (sum) { sum.classList.add('dw-d-sum'); clampSummary(sum); wrap.appendChild(sum); }
    const shell = el('div', 'dw-distro-c');
    shell.appendChild(wrap);
    col.insertBefore(shell, box);
    hideBox(box);
  }

  // Actualités complètes liées à une distribution : repliées sur leur titre
  // Actualités complètes (fiche, page d'actualités d'un projet…) : accordéon — une seule ouverte à la fois.
  // Un clic sur le titre déplie l'article (Ctrl/clic du milieu : ouvre la page de l'article).
  function foldDistroNews() {
    const items = Array.from(doc.querySelectorAll('.dw-grid table')).filter((t) => {
      const r0 = t.rows[0];
      return r0 && r0.querySelector(':scope > td.NewsHeadline') && t.rows.length >= 2 &&
        t.rows[1].querySelector(':scope > td.NewsText') && /\d{4}-\d{2}-\d{2}/.test(r0.cells[0].textContent) && !t.classList.contains('dw-nfold') &&
        !t.closest('.dw-rcard, .dw-ncard, .dw-ncard-t, .dw-ngrid, .dw-ngrid-box, .dw-rowgrid') && t.style.display !== 'none';
    });
    if (items.length < 2) return;
    for (const t of items) {
      t.classList.add('dw-nfold', 'dw-nclosed');
      const r0 = t.rows[0];
      r0.classList.add('dw-nhead');
      r0.tabIndex = 0;
      r0.setAttribute('role', 'button');
      r0.setAttribute('aria-expanded', 'false');
    }
    const flip = (ev) => {
      const r = ev.target.closest('tr.dw-nhead');
      if (!r) return;
      if (ev.type === 'click') {
        const a = ev.target.closest('a');
        if (a && (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0 || !a.closest('td.NewsHeadline'))) return;
        if (a) ev.preventDefault();
      } else if (ev.key !== 'Enter' && ev.key !== ' ') return;
      else ev.preventDefault();
      const t = r.closest('table');
      const open = t.classList.contains('dw-nclosed');
      // Accordéon : on referme les autres
      if (open) for (const o of doc.querySelectorAll('table.dw-nfold:not(.dw-nclosed)')) {
        o.classList.add('dw-nclosed');
        o.rows[0].setAttribute('aria-expanded', 'false');
      }
      t.classList.toggle('dw-nclosed', !open);
      r.setAttribute('aria-expanded', String(open));
      if (open && t.getBoundingClientRect().top < 60) t.scrollIntoView({ block: 'start' });
    };
    doc.body.addEventListener('click', flip);
    doc.body.addEventListener('keydown', flip);
  }

  // ---------- Recherche : tout sur un écran (onglets, aide repliée, critères en grille) ----------

  const QUICK = [
    [/category=Beginners/, 'qBeginners'], [/pkg=shim/, 'qSecure'], [/Not\+systemd/, 'qNoSystemd'],
    [/Large\+Language\+Model/, 'qAI'], [/Raspberry\+Pi/, 'qPi']
  ];

  function sectionOf(form) {
    const cell = form.closest('td');
    let top = form;
    while (top.parentElement && top.parentElement !== cell) top = top.parentElement;
    return { cell, top };
  }

  function enhanceSearch() {
    const fPkg = doc.querySelector('form[action*="#pkgsearch"]');
    const fSimple = doc.querySelector('form[action*="#simpleresults"]');
    const fAdv = doc.querySelector('form[action*="#advanced"]');
    const anyForm = fSimple || fPkg || fAdv;
    const box = anyForm && anyForm.closest('table.dw-box');
    if (!box || box.querySelector('.dw-search')) return;

    const ui = el('div', 'dw-search');
    // Recherches rapides : liens de la note d'introduction
    const quick = el('div', 'dw-quick');
    quick.appendChild(el('span', 'dw-quick-l', L.sQuick));
    const noteLinks = Array.from(box.querySelectorAll('a[href^="search.php?"]')).filter((a) => !a.closest('form'));
    for (const a of noteLinks) {
      const c = a.cloneNode(false);
      const q = QUICK.find(([re]) => re.test(a.getAttribute('href')));
      c.textContent = q ? L[q[1]] : txt(a);
      c.className = 'dw-chip';
      quick.appendChild(c);
    }
    const art = box.querySelector('a[href*="article-search"]');
    if (art) { const c = art.cloneNode(false); c.textContent = L.sArticles + ' →'; c.className = 'dw-quick-art'; quick.appendChild(c); }
    if (noteLinks.length || art) ui.appendChild(quick);

    const defs = [[L.sCriteria, fSimple, 'dw-sf-simple', 'simple'], [L.sPackage, fPkg, 'dw-sf-pkg', 'pkg'], [L.sAdvanced, fAdv, 'dw-sf-adv', 'adv']].filter((d) => d[1]);
    const bar = el('div', 'dw-stabs');
    const list = el('div', 'dw-stablist');
    list.setAttribute('role', 'tablist');
    const help = el('button', 'dw-shelp', L.sHelp);
    help.type = 'button';
    help.setAttribute('aria-pressed', 'false');
    bar.append(list, help);
    ui.appendChild(bar);

    const panels = [];
    const rows = new Set();
    defs.forEach(([label, form, cls, key], i) => {
      const sec = sectionOf(form);
      const cell = sec.cell;
      let top = sec.top;
      const panel = el('div', 'dw-spanel');
      panel.setAttribute('role', 'tabpanel');
      panel.dataset.key = key;
      const helpBox = el('div', 'dw-help');
      for (let n = cell.firstChild; n && n !== top;) {
        const nx = n.nextSibling;
        if (n.nodeType === 1 && n.tagName === 'A' && n.id && !n.firstChild) panel.appendChild(n);
        else if (!(n.nodeType === 1 && (n.dataset.dwAd || /^(SCRIPT|INS)$/.test(n.tagName) || n.querySelector('ins.adsbygoogle')))) helpBox.appendChild(n);
        n = nx;
      }
      if (helpBox.textContent.trim()) panel.appendChild(helpBox);
      while (top && top.parentNode === cell) { const nx = top.nextSibling; panel.appendChild(top); top = nx; }
      form.classList.add(cls);
      panels.push(panel);
      const b = el('button', null, label);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.dataset.i = String(i);
      list.appendChild(b);
      const outer = cell.closest('td.News1');
      if (outer) rows.add(outer.parentElement);
    });
    panels.forEach((p) => ui.appendChild(p));

    // Critères avancés : chaque groupe de cases devient une liste déroulante à cocher
    if (fAdv) {
      for (const td of fAdv.querySelectorAll(':scope > table > tbody > tr > td')) {
        const title = td.querySelector(':scope > div > b');
        const opts = td.querySelector(':scope > table');
        if (!title || !opts) continue;
        td.classList.add('dw-ms');
        const btn = el('button', 'dw-ms-btn');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = '<span class="dw-ms-t"></span><span class="dw-ms-n"></span>' + CHEVRON;
        btn.firstChild.textContent = txt(title);
        title.parentElement.replaceWith(btn);
        opts.classList.add('dw-ms-pop');
        const n = opts.querySelectorAll('input:checked').length;
        btn.querySelector('.dw-ms-n').textContent = n ? String(n) : '';
      }
      const closeAll = (except) => fAdv.querySelectorAll('.dw-ms.dw-open').forEach((m) => {
        if (m === except) return;
        m.classList.remove('dw-open');
        m.querySelector('.dw-ms-btn').setAttribute('aria-expanded', 'false');
      });
      fAdv.addEventListener('click', (ev) => {
        const b = ev.target.closest('.dw-ms-btn');
        if (!b) return;
        const m = b.parentElement;
        closeAll(m);
        const open = m.classList.toggle('dw-open');
        b.setAttribute('aria-expanded', String(open));
        if (open) m.classList.toggle('dw-ms-right', m.getBoundingClientRect().left + 640 > innerWidth);
      });
      fAdv.addEventListener('change', (ev) => {
        const m = ev.target.closest('.dw-ms');
        if (m) { const n = m.querySelectorAll('input:checked').length; m.querySelector('.dw-ms-n').textContent = n ? String(n) : ''; }
      });
      doc.addEventListener('click', (ev) => { if (!ev.target.closest('.dw-ms')) closeAll(null); });
      doc.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeAll(null); });
    }

    const buttons = Array.from(list.children);
    const select = (i, save) => {
      panels.forEach((p, j) => p.classList.toggle('dw-hidden', j !== i));
      buttons.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
      if (save) store.set('dwSearchTab', panels[i].dataset.key);
    };
    list.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-i]'); if (b) select(+b.dataset.i, true); });
    list.addEventListener('keydown', (ev) => {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      const cur = buttons.findIndex((b) => b.getAttribute('aria-selected') === 'true');
      const j = (cur + (ev.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length;
      select(j, true);
      buttons[j].focus();
    });
    const setHelp = (on) => { ui.classList.toggle('dw-help-on', on); help.setAttribute('aria-pressed', String(on)); };
    help.addEventListener('click', () => { const on = !ui.classList.contains('dw-help-on'); setHelp(on); store.set('dwSearchHelp', on ? '1' : ''); });
    setHelp(store.get('dwSearchHelp', '') === '1');

    // Onglet ouvert : celui de la recherche en cours (adresse), sinon le dernier utilisé
    const q = location.search + location.hash;
    const key = /[?&]pkg=|#pkg/.test(q) ? 'pkg' : /#advanced/.test(q) ? 'adv' : /[?&](ostype|category|basedon|desktop)=|#simple|#distrosearch/.test(q) ? 'simple' : store.get('dwSearchTab', 'simple');
    const idx = panels.findIndex((p) => p.dataset.key === key);
    select(idx < 0 ? 0 : idx, false);

    const tr = el('tr');
    const td = el('td', 'dw-search-cell');
    td.appendChild(ui);
    tr.appendChild(td);
    after(tr, box.rows[0]);
    rows.forEach((r) => r.classList.add('dw-hidden'));
    const target = location.hash && doc.getElementById(location.hash.slice(1));
    if (target && /results/.test(location.hash)) target.scrollIntoView({ block: 'start' });
  }


  // ---------- Longues listes : colonnes, filtre, années (archives, sondages, headlines) ----------

  function longLists() {
    for (const t of doc.querySelectorAll('.dw-grid table, body > table.dw-box')) {
      if (t.classList.contains('dw-mcol') || t.closest('.dw-distro, .dw-search, .dw-tabs') || (t.closest('.dw-side') && t.rows.length < 100)) continue;
      const rows = Array.from(t.rows);
      const items = rows.filter((r) => {
        const c = r.cells;
        return c.length && c.length <= 3 && Array.from(c).every((x) => x.tagName === 'TD' && /\b(List|News|torrent|torrentdate)\b/.test(x.className)) && r.querySelector('a') && !r.querySelector(':scope img:not(.iconsmall, .iconsmallcenter, [src*="icon-small"], [src*="images/other/"]), :scope form, :scope table table') && Array.from(r.querySelectorAll('table')).every((x) => x.rows.length === 1);
      });
      if (items.length < 25 || items.length < rows.length * 0.7) continue;
      t.classList.add('dw-mcol');
      if (items[0].querySelector('table')) t.classList.add('dw-mcol-nest');
      else if (items[0].cells.length === 1) t.classList.add('dw-mcol-1');
      rows.forEach((r) => { if (!items.includes(r)) r.classList.add('dw-mcol-span'); });

      // Barre d'outils : filtre, années si les éléments sont datés, sinon « Afficher tout »
      const bar = el('div', 'dw-mbar');
      const input = el('input', 'dw-mfilter');
      input.type = 'search';
      input.placeholder = L.filter2;
      bar.appendChild(input);
      const years = items.map((r) => { const m = r.textContent.match(/\b(19|20)\d{2}(?=-\d{2}-\d{2})/); return m ? m[0] : ''; });
      const yearSet = Array.from(new Set(years.filter(Boolean)));
      const useYears = items.length > 150 && years.filter(Boolean).length > items.length * 0.8 && yearSet.length > 1;
      let year = useYears ? yearSet[0] : '';
      const limit = t.classList.contains('dw-mcol-1') ? LIST_LIMIT : LIST_LIMIT / 2;
      let all = !useYears && items.length <= limit;
      const chips = el('div', 'dw-myears');
      if (useYears) {
        [...yearSet, ''].forEach((y) => {
          const b = el('button', null, y || L.allYears);
          b.type = 'button';
          b.dataset.y = y;
          chips.appendChild(b);
        });
        bar.appendChild(chips);
      }
      const more = el('button', 'dw-mmore', L.showMore(items.length));
      more.type = 'button';
      if (!useYears && !all) bar.appendChild(more);
      const count = el('span', 'dw-mcount');
      bar.appendChild(count);
      const holderRow = el('tr', 'dw-mcol-span dw-mbar-row');
      const holderCell = el('td');
      holderCell.colSpan = 3;
      holderCell.appendChild(bar);
      holderRow.appendChild(holderCell);
      const firstItem = items[0];
      firstItem.parentNode.insertBefore(holderRow, firstItem);

      let texts = null;
      const apply = () => {
        const q = input.value.trim().toLowerCase();
        if (q && !texts) texts = items.map((r) => r.textContent.toLowerCase());
        let shown = 0;
        items.forEach((r, i) => {
          let on = q ? texts[i].includes(q) : useYears ? (!year || years[i] === year) : (all || i < limit);
          r.classList.toggle('dw-hidden', !on);
          if (on) shown++;
        });
        count.textContent = shown ? shown + ' / ' + items.length : L.noMatch;
        chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(!q && b.dataset.y === year)));
      };
      let timer = 0;
      input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 120); });
      chips.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; year = b.dataset.y; input.value = ''; apply(); });
      more.addEventListener('click', () => { all = true; more.remove(); apply(); });
      apply();
    }
  }

  // ---------- Avis des lecteurs : cartes sur deux colonnes, texte replié, formulaire replié ----------

  function readerReviews() {
    if (!doc.querySelector('tr[style*="outline"], form[name="newreview"]')) return;
    for (const t of doc.querySelectorAll('table')) {
      const cards = Array.from(t.rows).filter((r) => /outline/.test(r.getAttribute('style') || '') && r.cells.length === 2);
      if (cards.length < 2 || t.classList.contains('dw-reviews')) continue;
      t.classList.add('dw-reviews');
      for (const r of cards) {
        r.classList.add('dw-rv');
        const body = r.cells[1];
        const vote = body.querySelector(':scope > form');
        const wrap = el('div', 'dw-rv-text');
        for (let n = body.firstChild; n && n !== vote;) { const nx = n.nextSibling; wrap.appendChild(n); n = nx; }
        body.insertBefore(wrap, body.firstChild);
        if (wrap.textContent.length > 600) {
          const b = el('button', 'dw-rv-more', L.readMore);
          b.type = 'button';
          body.insertBefore(b, vote || null);
        } else r.classList.add('dw-rv-short');
      }
      // Six avis visibles, puis « Afficher tout »
      if (cards.length > 6) {
        cards.slice(6).forEach((r) => r.classList.add('dw-hidden'));
        const holder = el('div', 'dw-mbar');
        const more = el('button', 'dw-mmore', L.showMore(cards.length));
        more.type = 'button';
        holder.appendChild(more);
        t.after(holder);
        more.addEventListener('click', () => { cards.forEach((r) => r.classList.remove('dw-hidden')); holder.remove(); });
      }
      t.addEventListener('click', (ev) => {
        const b = ev.target.closest('.dw-rv-more');
        if (!b) return;
        const open = b.closest('tr').classList.toggle('dw-rv-open');
        b.textContent = open ? L.showLess : L.readMore;
      });
    }
    const form = doc.querySelector('form[name="newreview"]');
    if (form && !form.closest('details')) {
      const d = el('details', 'dw-newreview');
      d.appendChild(el('summary', null, L.writeReview));
      form.parentNode.insertBefore(d, form);
      d.appendChild(form);
    }
  }

  // ---------- Page « Reviews, Podcasts and Newsletters » : les listes côte à côte ----------

  function sideBySide() {
    if (!doc.querySelector('.dw-grid td.News1 th.Invert[colspan]')) return;
    for (const cell of doc.querySelectorAll('.dw-grid td.News1')) {
      const parent = cell.querySelector(':scope > blockquote') || cell;
      const lists = Array.from(parent.children).filter((t) => t.tagName === 'TABLE' && t.querySelector(':scope > tbody > tr > th.Invert[colspan]'));
      if (lists.length < 2) continue;
      const grid = el('div', 'dw-trio');
      parent.insertBefore(grid, lists[0]);
      lists.forEach((t) => { const nb = t.nextElementSibling; if (nb && nb.tagName === 'BR') nb.remove(); grid.appendChild(t); });
    }
  }

  // ---------- Fin de la fiche distribution : tableau des versions dans un cadre défilant ----------

  function versionTable() {
    if (!doc.querySelector('td.TablesTitle')) return; // fiche : /table.php?distribution=x ou /x
    for (const t of doc.body.children) {
      if (t.tagName !== 'TABLE' || t.rows.length < 10 || !t.rows[0].querySelector(':scope > .TablesInvert')) continue;
      const r0 = t.rows[0].cells;
      if (r0.length > 2 && txt(r0[0]) === txt(r0[r0.length - 1])) t.classList.add('dw-vdup');
      t.classList.add('dw-vtable');
      const wrap = el('div', 'dw-vwrap');
      t.parentNode.insertBefore(wrap, t);
      wrap.appendChild(t);
      const prev = wrap.previousElementSibling;
      if (prev && prev.tagName === 'BR') prev.remove();
      // Peu de versions (1 à 3) : « Feature » et « Package » côte à côte, les paquets sur deux colonnes
      const nVals = r0.length - 1 - (t.classList.contains('dw-vdup') ? 1 : 0);
      const rows = Array.from(t.rows).filter((r) => !r.querySelector(':scope > .TablesInvert'));
      if (nVals <= 3) splitVersions(t, wrap);
      const bar = versionBar(wrap, rows);
      if (nVals > 3) versionPager(t, wrap, bar, nVals);
    }
    // Avis des lecteurs : remontés juste sous la fiche, avant le tableau des versions
    const shell = doc.querySelector('.dw-distro-c');
    const rate = Array.from(doc.querySelectorAll('body > table, .dw-main > table')).find((x) => x.querySelector('form[name="newreview"], form[name="sortreviews"]'));
    if (shell && rate) {
      rate.classList.add('dw-box', 'dw-ratings');
      rate.classList.remove('dw-solo');
      const nb = rate.nextElementSibling;
      if (nb && nb.tagName === 'BR') nb.remove();
      shell.after(rate);
    }
    // « (Please refer to the table below.) » : inutile, le tableau suit directement
    for (const i of doc.querySelectorAll('table.Info td > i')) {
      if (!/refer to the table/i.test(i.textContent)) continue;
      const a = i.previousSibling, b = i.nextSibling;
      if (a && a.nodeType === 3) a.nodeValue = a.nodeValue.replace(/\(\s*$/, '');
      if (b && b.nodeType === 3) b.nodeValue = b.nodeValue.replace(/^\s*\)/, '');
      const br = i.nextElementSibling;
      i.remove();
      if (br && br.tagName === 'BR') br.remove();
    }
  }


  // ---------- Classements de popularité (toutes périodes) : 30 premiers, puis « Afficher tout » ----------

  function limitRankings() {
    if (!doc.querySelector('td.phr2')) return;
    const tables = Array.from(doc.querySelectorAll('table')).filter((t) => !t.closest('.dw-side') && t.querySelectorAll(':scope > tbody > tr > td.phr2').length > 40);
    if (!tables.length) return;
    tables.forEach((t) => {
      const rows = Array.from(t.rows).filter((r) => r.querySelector(':scope > td.phr2'));
      const extra = rows.slice(30);
      extra.forEach((r) => r.classList.add('dw-hidden'));
      after(moreRow(3, extra, L.showMore(rows.length)), rows[29]);
    });
    // Texte d'introduction replié sur quelques lignes
    const cell = tables[0].closest('td.NewsText, td.News1') || tables[0].closest('td');
    const host = cell && cell.closest('table.dw-box');
    const intro = host && Array.from(host.querySelectorAll('td.NewsText, td.News1')).find((c) => !c.querySelector('td.phr2') && c.textContent.length > 600);
    if (intro && !intro.querySelector('.dw-clamp')) {
      const box = el('div', 'dw-clamp');
      while (intro.firstChild) box.appendChild(intro.firstChild);
      const btn = el('button', 'dw-clamp-btn', L.showAll);
      btn.type = 'button';
      intro.append(box, btn);
      btn.addEventListener('click', () => { const open = intro.classList.toggle('dw-clamp-open'); btn.textContent = open ? L.showLess : L.showAll; });
    }
  }


  // ---------- Soumettre une distribution : texte replié, listes d'attente en onglets et en grille ----------

  function waitingLists() {
    const inputs = doc.querySelectorAll('input[name="waitingdistro"]');
    if (!inputs.length) return;
    const tables = Array.from(new Set(Array.from(inputs, (i) => i.closest('table'))));
    const parent = tables[0].parentElement;

    // Long texte d'explication avant la liste : replié sur quelques lignes
    const anchor = doc.getElementById('waiting');
    if (anchor && anchor.parentElement && !anchor.parentElement.querySelector('.dw-clamp')) {
      const host = anchor.parentElement;
      const box = el('div', 'dw-clamp dw-clamp-long');
      while (host.firstChild && host.firstChild !== anchor) box.appendChild(host.firstChild);
      const holder = el('div', 'dw-clamp-host');
      const b = el('button', 'dw-clamp-btn', L.showAll);
      b.type = 'button';
      holder.append(box, b);
      host.insertBefore(holder, anchor);
      b.addEventListener('click', () => { const open = holder.classList.toggle('dw-clamp-open'); b.textContent = open ? L.showLess : L.showAll; });
    }

    const ui = el('div', 'dw-wait');
    const bar = el('div', 'dw-stabs');
    const list = el('div', 'dw-stablist');
    list.setAttribute('role', 'tablist');
    const input = el('input', 'dw-mfilter');
    input.type = 'search';
    input.placeholder = L.filter2;
    bar.append(list, input);
    ui.appendChild(bar);
    parent.insertBefore(ui, tables[0].previousElementSibling && tables[0].previousElementSibling.tagName === 'BR' ? tables[0].previousElementSibling.previousElementSibling || tables[0] : tables[0]);

    const panels = tables.map((t, i) => {
      // Titre (<b>) juste avant le tableau : devient le nom de l'onglet
      let h = t.previousElementSibling;
      while (h && h.tagName === 'BR') { const p = h.previousElementSibling; h.remove(); h = p; }
      const title = h && h.tagName === 'B' ? txt(h).replace(/:\s*$/, '') : '';
      if (h && h.tagName === 'B') h.remove();
      const rows = Array.from(t.rows).reverse(); // plus récentes d'abord
      const body = t.tBodies[0];
      rows.forEach((r) => body.appendChild(r));
      t.classList.add('dw-waitgrid');
      const panel = el('div', 'dw-spanel');
      panel.appendChild(t);
      const more = el('button', 'dw-mmore', L.showMore(rows.length));
      more.type = 'button';
      if (rows.length > LIST_LIMIT / 2) panel.appendChild(more);
      ui.appendChild(panel);
      const b = el('button', null, (L.wait[i] || title || String(i + 1)) + ' (' + rows.length + ')');
      b.type = 'button';
      b.title = title;
      b.dataset.i = String(i);
      b.setAttribute('role', 'tab');
      list.appendChild(b);
      return { panel, rows, more, all: rows.length <= LIST_LIMIT / 2, texts: null };
    });
    let cur = 0;
    const apply = () => {
      const q = input.value.trim().toLowerCase();
      panels.forEach((p, i) => {
        p.panel.classList.toggle('dw-hidden', i !== cur);
        if (q && !p.texts) p.texts = p.rows.map((r) => r.textContent.toLowerCase());
        p.rows.forEach((r, k) => r.classList.toggle('dw-hidden', q ? !p.texts[k].includes(q) : !(p.all || k < LIST_LIMIT / 2)));
        p.more.classList.toggle('dw-hidden', p.all || !!q);
      });
      Array.from(list.children).forEach((b, i) => b.setAttribute('aria-selected', String(i === cur)));
    };
    list.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-i]'); if (b) { cur = +b.dataset.i; apply(); } });
    ui.addEventListener('click', (ev) => { const m = ev.target.closest('.dw-mmore'); if (m) { panels[cur].all = true; apply(); } });
    let timer = 0;
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 120); });
    apply();
  }


  // ---------- Textes d'introduction longs avant une liste, un tableau ou un formulaire : repliés ----------

  function makeClamp(host, nodes, cls) {
    const box = el('div', 'dw-clamp' + (cls ? ' ' + cls : ''));
    host.insertBefore(box, nodes[0]);
    nodes.forEach((n) => box.appendChild(n));
    const b = el('button', 'dw-clamp-btn', L.showAll);
    b.type = 'button';
    box.after(b);
    b.addEventListener('click', () => { const open = box.classList.toggle('dw-clamp-free'); b.textContent = open ? L.showLess : L.showAll; });
  }

  function clampIntros() {
    for (const cell of doc.querySelectorAll('.dw-main td.News1, .dw-main td.NewsText, .dw-center td.News1')) {
      if (cell.querySelector('.dw-clamp, .dw-distro-c, .dw-search, .dw-wait')) continue;
      const kids = Array.from(cell.childNodes);
      const stop = kids.findIndex((n) => n.nodeType === 1 && (/^(TABLE|FORM)$/.test(n.tagName) || (n.tagName !== 'UL' && n.querySelector && n.querySelector('table, form'))));
      if (stop < 1) continue;
      const before = kids.slice(0, stop);
      const len = before.reduce((t, n) => t + (n.textContent || '').length, 0);
      if (len > 500) makeClamp(cell, before);
    }
    // Liste des paquets : longue introduction au-dessus du tableau
    if (doc.querySelector('table.Auto')) {
      for (const cell of doc.querySelectorAll('body > table.dw-box td')) {
        if (cell.textContent.length > 900 && !cell.querySelector('.dw-clamp, table')) makeClamp(cell, Array.from(cell.childNodes), 'dw-clamp-tall');
      }
    }
    // Liens connexes : chaque rubrique repliée sur quelques lignes
    if (root.classList.contains('dw-page-links')) {
      for (const cell of doc.querySelectorAll('.dw-box td.NewsText')) {
        if (cell.textContent.length > 900 && !cell.querySelector('.dw-clamp')) makeClamp(cell, Array.from(cell.childNodes), 'dw-clamp-tall');
      }
    }
  }


  // ---------- Pages en rubriques (guides, pays, projets en sommeil, liens) : cartes en grille ----------

  function newsGrid() {
    for (const t of doc.querySelectorAll('.dw-main table')) {
      if (t.classList.contains('dw-ngrid') || t.classList.contains('dw-nfold') || t.closest('.dw-distro-c, .dw-search, .dw-wait, .dw-ncard')) continue;
      const rows = Array.from(t.rows).filter((r) => r.parentElement.parentElement === t);
      const heads = rows.filter((r) => r.querySelector(':scope > td.NewsHeadline'));
      if (heads.length < 4 || rows.some((r) => r.querySelector(':scope td table tr:nth-child(4) > :nth-child(3)'))) continue;
      t.classList.add('dw-ngrid');
      let card = null;
      for (const r of rows) {
        if (heads.includes(r)) { card = doc.createElement('tbody'); card.className = 'dw-ncard'; t.appendChild(card); }
        if (card) card.appendChild(r);
      }
      clampCards(t.querySelectorAll('tbody.dw-ncard td.NewsText, tbody.dw-ncard > tr:not(:first-child) > td:last-child'));
    }
    // Variante : une petite table par rubrique, posées les unes sous les autres dans une même cellule
    for (const cell of doc.querySelectorAll('.dw-main td.News1, .dw-main td.News1 > blockquote')) {
      const tables = Array.from(cell.children).filter((t) => t.tagName === 'TABLE' && t.rows.length <= 4 && t.rows[0] && t.rows[0].querySelector(':scope > td.NewsHeadline'));
      if (tables.length < 4 || cell.classList.contains('dw-ngrid-cell')) continue;
      const grid = el('div', 'dw-ngrid-box');
      tables[0].before(grid);
      tables.forEach((t) => {
        const nb = t.nextElementSibling;
        if (nb && nb.tagName === 'BR') nb.remove();
        t.classList.add('dw-ncard-t');
        grid.appendChild(t);
      });
      cell.classList.add('dw-ngrid-cell');
      clampCards(grid.querySelectorAll('table.dw-ncard-t > tbody > tr:not(:first-child) > td:last-child'));
    }
  }

  // Variante : une rubrique par ligne de l'encadré (pays d'origine, distributions principales)
  function rowGrid() {
    for (const box of doc.querySelectorAll('.dw-main table.dw-box')) {
      if (box.classList.contains('dw-rowgrid')) continue;
      const cards = Array.from(box.rows).filter((r) => {
        const c = r.cells;
        if (c.length !== 1 || !c[0].matches('td.News1')) return false;
        const t = c[0].querySelector(':scope > table');
        return t && t.rows.length <= 4 && t.rows[0] && t.rows[0].querySelector(':scope > td.NewsHeadline') && !t.querySelector('table');
      });
      if (cards.length < 4) continue;
      box.classList.add('dw-rowgrid');
      cards.forEach((r) => r.classList.add('dw-rcard'));
      clampCards(box.querySelectorAll('tr.dw-rcard > td > table > tbody > tr:not(:first-child) > td:last-child'));
    }
  }

  function clampCards(cells) {
    for (const c of cells) if (c.textContent.length > 450 && !c.querySelector('.dw-clamp')) makeClamp(c, Array.from(c.childNodes), 'dw-clamp-card');
  }

  // ---------- Glossaire, FAQ : chaque entrée repliée sur son titre, en grille, avec filtre ----------

  function accordions() {
    const parents = new Set();
    for (const p of doc.querySelectorAll('.dw-main p')) if (/^\s*(\*\s*){3,}$/.test(p.textContent)) parents.add(p.parentElement);
    for (const cell of parents) {
      const seps = Array.from(cell.children).filter((p) => p.tagName === 'P' && /^\s*(\*\s*){3,}$/.test(p.textContent));
      if (seps.length < 8) continue;
      const groups = [[]];
      for (const n of Array.from(cell.childNodes)) {
        if (seps.includes(n)) { n.remove(); groups.push([]); continue; }
        groups[groups.length - 1].push(n);
      }
      const grid = el('div', 'dw-acc');
      const items = [];
      for (const g of groups) {
        const ai = g.findIndex((n) => n.nodeType === 1 && n.tagName === 'A' && n.id && !n.textContent.trim());
        const ti = g.findIndex((n, i) => i > ai && n.nodeType === 1 && n.tagName === 'B');
        if (ai < 0 || ti < 0) { if (!items.length) continue; else { g.forEach((n) => items[items.length - 1].body.appendChild(n)); continue; } }
        const d = el('details', 'dw-acc-i');
        d.id = g[ai].id;
        g[ai].removeAttribute('id');
        const sum = el('summary', null, txt(g[ti]).replace(/\s*:\s*$/, ''));
        const body = el('div', 'dw-acc-b');
        g.forEach((n, i) => {
          if (i === ai || i === ti) { n.remove(); return; }
          if (n.nodeType === 1 && n.querySelector && n.querySelector('.TopLink')) { n.remove(); return; }
          if (n.nodeType === 3 && i === ti + 1) n.nodeValue = n.nodeValue.replace(/^\s*:\s*/, '');
          body.appendChild(n);
        });
        while (body.firstChild && body.firstChild.nodeType === 1 && body.firstChild.tagName === 'BR') body.firstChild.remove();
        d.append(sum, body);
        grid.appendChild(d);
        items.push({ d, body });
      }
      if (items.length < 8) continue;
      // Intro éventuelle (avant la première entrée) laissée au-dessus
      const bar = el('div', 'dw-mbar dw-acc-bar');
      const input = el('input', 'dw-mfilter');
      input.type = 'search';
      input.placeholder = L.filter2;
      bar.appendChild(input);
      cell.append(bar, grid);
      // Sommaire (liste de liens #ancre) devenu inutile : masqué
      for (const ul of doc.querySelectorAll('.dw-main ul')) {
        const links = ul.querySelectorAll('a');
        if (links.length > 8 && Array.from(links).every((a) => (a.getAttribute('href') || '').startsWith('#'))) {
          const holder = ul.closest('td');
          if (holder && holder !== cell && !holder.contains(cell)) holder.closest('tr').classList.add('dw-hidden');
          else if (!grid.contains(ul)) ul.classList.add('dw-hidden');
        }
      }
      let texts = null;
      let timer = 0;
      input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const q = input.value.trim().toLowerCase();
          if (q && !texts) texts = items.map((it) => it.d.textContent.toLowerCase());
          items.forEach((it, i) => it.d.classList.toggle('dw-hidden', !!q && !texts[i].includes(q)));
        }, 120);
      });
      const openHash = () => {
        const target = location.hash && doc.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target && target.tagName === 'DETAILS') { target.open = true; target.scrollIntoView({ block: 'start' }); }
      };
      window.addEventListener('hashchange', openHash);
      openHash();
    }
  }

  // ---------- Très longues listes à puces (comparaison de paquets) : filtre ----------

  function bigLists() {
    for (const ul of doc.querySelectorAll('.dw-main ul')) {
      const lis = ul.querySelectorAll(':scope > li');
      if (lis.length < 100 || ul.previousElementSibling && ul.previousElementSibling.classList.contains('dw-mbar')) continue;
      ul.classList.add('dw-biglist');
      const bar = el('div', 'dw-mbar');
      const input = el('input', 'dw-mfilter');
      input.type = 'search';
      input.placeholder = L.filter2;
      const more = el('button', 'dw-mmore', L.showMore(lis.length));
      more.type = 'button';
      bar.append(input, more);
      ul.before(bar);
      let texts = null;
      let timer = 0;
      let all = false;
      const apply = () => {
        const q = input.value.trim().toLowerCase();
        if (q && !texts) texts = Array.from(lis, (li) => li.textContent.toLowerCase());
        lis.forEach((li, i) => li.classList.toggle('dw-hidden', q ? !texts[i].includes(q) : !all && i >= LIST_LIMIT));
        more.classList.toggle('dw-hidden', all || !!q);
      };
      input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 120); });
      more.addEventListener('click', () => { all = true; apply(); });
      apply();
    }
  }

  // ---------- Liste des paquets : cadre défilant, en-tête figé, filtre ----------

  function packageTable() {
    for (const t of doc.querySelectorAll('table.Auto, .dw-main table')) {
      if (t.rows.length < 40 || t.parentElement.classList.contains('dw-vwrap') || t.classList.contains('dw-vtable')) continue;
      if (!t.matches('table.Auto') && !t.rows[0].querySelector(':scope > th.TablesInvert')) continue;
      // Liste des paquets (3 colonnes courtes) : en colonnes de lecture ; autres tableaux : cadre défilant
      const cols = t.matches('table.Auto') && t.rows[0].cells.length === 3;
      const wrap = el('div', cols ? 'dw-pkgcols-wrap' : 'dw-vwrap dw-pkgwrap');
      t.before(wrap);
      wrap.appendChild(t);
      t.classList.add(cols ? 'dw-pkgcols' : 'dw-stick');
      if (cols) for (const r of Array.from(t.rows).slice(1)) { const n = r.cells[2]; if (n) n.title = n.textContent.trim(); }
      const bar = el('div', 'dw-mbar dw-pkgbar');
      const input = el('input', 'dw-mfilter');
      input.type = 'search';
      input.placeholder = L.filter2;
      bar.appendChild(input);
      wrap.before(bar);
      const rows = Array.from(t.rows).slice(1);
      let texts = null;
      let timer = 0;
      input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const q = input.value.trim().toLowerCase();
          if (q && !texts) texts = rows.map((r) => r.textContent.toLowerCase());
          rows.forEach((r, i) => r.classList.toggle('dw-hidden', !!q && !texts[i].includes(q)));
        }, 120);
      });
    }
  }


  // ---------- Rubriques avec de grands tableaux (aide-mémoire des paquets) : onglets ----------

  function sectionTabs() {
    for (const box of doc.querySelectorAll('.dw-main table.dw-box')) {
      if (box.querySelector('.dw-stabs')) continue;
      const secs = Array.from(box.rows).filter((r) => {
        const c = r.cells;
        if (c.length !== 1 || !c[0].matches('td.News1')) return false;
        const t = c[0].querySelector(':scope > table');
        return t && t.rows[0] && t.rows[0].querySelector(':scope > td.NewsHeadline') && t.querySelector('table tr:nth-child(4)');
      });
      if (secs.length < 3) continue;
      const bar = el('div', 'dw-stabs dw-sectabs');
      const list = el('div', 'dw-stablist');
      list.setAttribute('role', 'tablist');
      bar.appendChild(list);
      const tr = el('tr', 'dw-sectabs-row');
      const td = el('td');
      td.appendChild(bar);
      tr.appendChild(td);
      secs[0].before(tr);
      const select = (i) => {
        secs.forEach((r, j) => r.classList.toggle('dw-hidden', j !== i));
        Array.from(list.children).forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
      };
      secs.forEach((r, i) => {
        const head = r.querySelector('td.NewsHeadline');
        const b = el('button', null, txt(head));
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.dataset.i = String(i);
        list.appendChild(b);
        head.closest('tr').classList.add('dw-hidden');
      });
      list.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-i]'); if (b) select(+b.dataset.i); });
      select(0);
    }
  }

  // ---------- Images : ouverture dans une fenêtre modale (flèches pour passer de l'une à l'autre) ----------

  const IMG_RE = /\.(png|jpe?g|gif|webp|avif|svg)(\?.*)?$/i;

  function lightbox() {
    let box = null;
    let list = [];
    let idx = 0;
    const show = (i) => {
      idx = (i + list.length) % list.length;
      const a = list[idx];
      const img = box.querySelector('img');
      img.removeAttribute('src');
      img.src = a.href;
      img.alt = a.title || (a.querySelector('img') && a.querySelector('img').alt) || '';
      box.querySelector('.dw-lb-cap').textContent = img.alt + (list.length > 1 ? '  ·  ' + (idx + 1) + ' / ' + list.length : '');
      box.classList.toggle('dw-lb-single', list.length < 2);
    };
    const close = () => { box.classList.remove('dw-lb-open'); doc.documentElement.classList.remove('dw-lb-lock'); };
    const build = () => {
      box = el('div', 'dw-lb');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.innerHTML = '<button type="button" class="dw-lb-x"></button><button type="button" class="dw-lb-prev">‹</button><figure><img decoding="async"><figcaption class="dw-lb-cap"></figcaption></figure><button type="button" class="dw-lb-next">›</button>';
      box.querySelector('.dw-lb-x').setAttribute('aria-label', L.close);
      box.querySelector('.dw-lb-x').textContent = '×';
      box.querySelector('.dw-lb-prev').setAttribute('aria-label', L.prev);
      box.querySelector('.dw-lb-next').setAttribute('aria-label', L.next);
      box.addEventListener('click', (ev) => {
        if (ev.target.closest('.dw-lb-prev')) show(idx - 1);
        else if (ev.target.closest('.dw-lb-next')) show(idx + 1);
        else if (!ev.target.closest('img')) close();
      });
      doc.addEventListener('keydown', (ev) => {
        if (!box.classList.contains('dw-lb-open')) return;
        if (ev.key === 'Escape') close();
        else if (ev.key === 'ArrowLeft') show(idx - 1);
        else if (ev.key === 'ArrowRight') show(idx + 1);
      });
      doc.body.appendChild(box);
    };
    doc.addEventListener('click', (ev) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      const a = ev.target.closest('a[href]');
      if (!a || !IMG_RE.test(a.pathname) || a.closest('.dw-lb')) return;
      ev.preventDefault();
      if (!box) build();
      // Galerie : toutes les images liées de la page, dans l'ordre
      list = Array.from(doc.querySelectorAll('a[href]')).filter((x) => IMG_RE.test(x.pathname) && x.offsetParent !== null);
      if (!list.includes(a)) list.push(a);
      show(list.indexOf(a));
      box.classList.add('dw-lb-open');
      doc.documentElement.classList.add('dw-lb-lock');
      box.querySelector('.dw-lb-x').focus();
    });
  }



  // Barre au-dessus du tableau des versions : choix de l'affichage, filtre, notes repliées
  function versionBar(wrap, rows) {
    const notes = Array.from(doc.querySelectorAll('table.Info')).find((x) => x.querySelector('input[name="view"]'));
    const bar = el('div', 'dw-vbar');
    if (notes) {
      const form = notes.querySelector('form');
      const cell = form.closest('td');
      bar.appendChild(form);
      const rest = Array.from(cell.querySelectorAll(':scope > ul')).filter((u) => u.textContent.trim());
      if (rest.length) {
        const d = el('details', 'dw-vnotes');
        d.appendChild(el('summary', null, L.notes));
        const body = el('div');
        rest.forEach((u) => body.appendChild(u));
        d.appendChild(body);
        bar.appendChild(d);
      }
      hideBox(notes);
    }
    const input = el('input', 'dw-mfilter');
    input.type = 'search';
    input.placeholder = L.filter2;
    bar.appendChild(input);
    wrap.before(bar);
    let texts = null;
    let timer = 0;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const q = input.value.trim().toLowerCase();
        if (q && !texts) texts = rows.map((r) => (r.cells[0] ? r.cells[0].textContent : '').toLowerCase());
        rows.forEach((r, i) => r.classList.toggle('dw-hidden', !!q && !texts[i].includes(q)));
        bar.dispatchEvent(new Event('dw-filtered'));
      }, 120);
    });
    return bar;
  }

  // Beaucoup de versions : ni défilement vertical ni horizontal. Onglets Caractéristiques / Paquets,
  // autant de versions que la largeur le permet (‹ ›), et des pages de lignes calculées sur la hauteur de l'écran.
  const VCOL = 118; // largeur mini d'une colonne de version (px)

  function versionPager(t, wrap, bar, nVals) {
    const rows = Array.from(t.rows);
    const heads = rows.filter((r) => r.querySelector(':scope > .TablesInvert'));
    const cut = heads[1] ? rows.indexOf(heads[1]) : rows.length;
    const groups = [
      { label: L.vFeat, head: rows[0], rows: rows.slice(1, cut).filter((r) => !heads.includes(r)) },
      { label: L.vPkgs, head: heads[1], rows: rows.slice(cut + 1).filter((r) => !heads.includes(r)) }
    ].filter((g) => g.head && g.rows.length);
    heads.slice(2).forEach((h) => h.classList.add('dw-off'));
    t.classList.add('dw-vpage');
    wrap.classList.add('dw-vpagewrap');
    const style = el('style');
    doc.head.appendChild(style);

    const btn = (txt0, cls, title) => { const b = el('button', cls, txt0); b.type = 'button'; if (title) b.title = title; return b; };
    const ctl = el('div', 'dw-vctl');
    const tabs = el('div', 'dw-vtabs');
    groups.forEach((g, i) => { const b = btn(g.label + ' (' + g.rows.length + ')'); b.dataset.g = String(i); tabs.appendChild(b); });
    const colBox = el('div', 'dw-vpg');
    const cPrev = btn('‹', 'dw-vpg-b', L.vPrev), cLab = el('span', 'dw-vpg-l'), cNext = btn('›', 'dw-vpg-b', L.vNext);
    colBox.append(cPrev, cLab, cNext);
    const rowBox = el('div', 'dw-vpg');
    const rPrev = btn('‹', 'dw-vpg-b', L.vPrev), rLab = el('span', 'dw-vpg-l'), rNext = btn('›', 'dw-vpg-b', L.vNext);
    rowBox.append(rPrev, rLab, rNext);
    ctl.append(tabs, colBox, rowBox);
    bar.after(ctl);

    const hdr = Array.from(rows[0].cells).slice(1, 1 + nVals).map((c) => txt(c).replace(/\s+/g, ' '));
    let g = 0, colStart = 0, k = nVals, page = 0, pages = [[0, 0]], visible = [];
    const nav = doc.querySelector('.dw-mainnav');

    const applyCols = () => {
      colStart = Math.max(0, Math.min(colStart, nVals - k));
      // colonnes de données : nth-child(2) à nth-child(nVals + 1)
      style.textContent = 'table.dw-vpage tr > :nth-child(-n+' + (colStart + 1) + '):not(:first-child),table.dw-vpage tr > :nth-child(n+' + (colStart + k + 2) + '){display:none}';
      cLab.textContent = hdr[colStart] + ' → ' + hdr[colStart + k - 1] + '  (' + (colStart + 1) + '–' + (colStart + k) + ' / ' + nVals + ')';
      cPrev.disabled = colStart === 0;
      cNext.disabled = colStart + k >= nVals;
      colBox.classList.toggle('dw-hidden', k >= nVals);
    };
    const showPage = () => {
      page = Math.max(0, Math.min(page, pages.length - 1));
      const [a, b] = pages[page];
      visible.forEach((r, i) => r.classList.toggle('dw-off', i < a || i >= b));
      rLab.textContent = L.vPage(page + 1, pages.length);
      rPrev.disabled = page === 0;
      rNext.disabled = page >= pages.length - 1;
      rowBox.classList.toggle('dw-hidden', pages.length < 2);
    };
    const paginate = () => {
      groups.forEach((x, i) => {
        x.head.classList.toggle('dw-off', i !== g);
        x.rows.forEach((r) => r.classList.toggle('dw-off', i !== g));
      });
      Array.from(tabs.children).forEach((b, i) => b.setAttribute('aria-selected', String(i === g)));
      visible = groups[g].rows.filter((r) => !r.classList.contains('dw-hidden'));
      // Lectures groupées (une seule mise en page) puis découpage selon la hauteur disponible
      const heights = visible.map((r) => r.offsetHeight);
      const avail = innerHeight - (nav ? nav.offsetHeight : 0) - bar.offsetHeight - ctl.offsetHeight - groups[g].head.offsetHeight - 44;
      pages = [];
      let start = 0, h = 0;
      heights.forEach((rh, i) => {
        if (h + rh > avail && i > start) { pages.push([start, i]); start = i; h = 0; }
        h += rh;
      });
      pages.push([start, visible.length]);
      showPage();
    };
    const layout = () => {
      const first = rows[0].cells[0].offsetWidth || 200;
      k = Math.max(1, Math.min(nVals, Math.floor((wrap.clientWidth - first - 4) / VCOL)));
      applyCols();
      paginate();
    };
    tabs.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-g]'); if (b) { g = +b.dataset.g; page = 0; paginate(); } });
    cPrev.addEventListener('click', () => { colStart -= k; applyCols(); paginate(); });
    cNext.addEventListener('click', () => { colStart += k; applyCols(); paginate(); });
    rPrev.addEventListener('click', () => { page--; showPage(); });
    rNext.addEventListener('click', () => { page++; showPage(); });
    bar.addEventListener('dw-filtered', () => { page = 0; paginate(); });
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
    requestAnimationFrame(layout);
  }

  function splitVersions(t, wrap) {
    const rows = Array.from(t.rows);
    const heads = rows.filter((r) => r.querySelector(':scope > .TablesInvert'));
    if (heads.length < 2) return;
    const cut = rows.indexOf(heads[1]);
    const mk = (part, cls) => {
      const nt = doc.createElement('table');
      nt.className = 'dw-vtable dw-vsplit ' + cls + (t.classList.contains('dw-vdup') ? ' dw-vdup' : '');
      const tb = doc.createElement('tbody');
      part.forEach((r) => tb.appendChild(r));
      nt.appendChild(tb);
      return nt;
    };
    const feat = mk(rows.slice(0, cut), 'dw-vfeat');
    const pkgs = mk(rows.slice(cut), 'dw-vpkgs');
    wrap.classList.add('dw-vsplitwrap');
    wrap.textContent = '';
    wrap.append(feat, pkgs);
  }

  // ---------- Programme de dons : années en colonnes ----------

  function yearGrid() {
    for (const t of doc.querySelectorAll('.dw-main table')) {
      const rows = Array.from(t.rows);
      const years = rows.filter((r) => r.cells.length === 2 && /^\s*(19|20)\d{2}\s*$/.test(r.cells[0].textContent));
      if (years.length < 6 || t.classList.contains('dw-years')) continue;
      t.classList.add('dw-years');
      rows.forEach((r) => { if (!years.includes(r)) r.classList.add('dw-hidden'); });
    }
  }

  // ---------- Lancement : une seule passe, puis affichage ----------

  function step(name, fn) {
    const t0 = DEBUG ? performance.now() : 0;
    try { return fn(); } catch (e) { console.error('[DistroWatch] ' + name + ' :', e); return null; }
    finally { if (DEBUG) log(name + ' : ' + (performance.now() - t0).toFixed(1) + ' ms'); }
  }

  function init() {
    const t0 = performance.now();
    const res = /[?&]resource=([\w-]+)/.exec(location.search);
    root.classList.add('dw-page-' + (res ? res[1] : location.pathname.replace(/\W+/g, '') || 'home'));
    try {
      step('couleurs', siteColors);
      step('publicités', hideAds);
      const row = step('en-tête', setupHeader);
      step('menus', () => setupMenus(row));
      const grid = step('grilles', setupGrids) || { center: null, mains: [], sides: [] };
      step('nouvelles', () => enhanceNews(grid.center));
      step('classement', enhanceRanking);
      step('colonnes latérales', () => decorateSides(grid.sides));
      step('colonnes vides', () => dropEmptySides(grid.sides));
      step('fiche distribution', enhanceDistro);
      step('recherche', enhanceSearch);
      step('versions', versionTable);
      step('longues listes', longLists);
      step('avis', readerReviews);
      step('listes côte à côte', sideBySide);
      step('classements longs', limitRankings);
      step("listes d'attente", waitingLists);
      step('introductions', clampIntros);
      step('rubriques en grille', newsGrid);
      step('rubriques par ligne', rowGrid);
      step('news en accordéon', foldDistroNews);
      step('glossaire et FAQ', accordions);
      step('grandes listes', bigLists);
      step('liste des paquets', packageTable);
      step('rubriques en onglets', sectionTabs);
      step('images en modale', lightbox);
      step('années en colonnes', yearGrid);
    } finally {
      root.classList.add('dw-ready');
      log('total : ' + (performance.now() - t0).toFixed(1) + ' ms');
    }
    // Pubs insérées plus tard par les régies : un seul passage différé, au repos du navigateur
    const later = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
    requestAnimationFrame(() => step('mode sombre', lateDarkCheck));
    later(() => step('publicités (différé)', hideAds), { timeout: 2000 });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
