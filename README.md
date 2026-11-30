# CSS

Thèmes CSS (userstyles) par TheWorms.

| Site | Thème | Stylus | Userscript |
|---|---|---|---|
| [linuxfr.org](https://linuxfr.org) | Sépia | [installer](https://raw.githubusercontent.com/TheWorms/CSS/main/LinuxFr/sepia.user.css) | [installer](https://raw.githubusercontent.com/TheWorms/CSS/main/LinuxFr/sepia.user.js) (facultatif) |
| [distrowatch.com](https://distrowatch.com) | Hybride | [installer](https://raw.githubusercontent.com/TheWorms/CSS/main/DistroWatch/distrowatch.user.css) | [installer](https://raw.githubusercontent.com/TheWorms/CSS/main/DistroWatch/distrowatch.user.js) (nécessaire) |
| HD-F | Metal (corail, bleu, vert, or) | [corail](https://raw.githubusercontent.com/TheWorms/CSS/main/HD-F/metal_corail.user.css) · [bleu](https://raw.githubusercontent.com/TheWorms/CSS/main/HD-F/metal_blue.user.css) · [vert](https://raw.githubusercontent.com/TheWorms/CSS/main/HD-F/metal_green.user.css) · [or](https://raw.githubusercontent.com/TheWorms/CSS/main/HD-F/metal_or.user.css) | — |
| GdM | Verre poli et footer pro | [installer](https://raw.githubusercontent.com/TheWorms/CSS/main/GdM/gdm.user.css) | — |

## Installer un thème dans Stylus

1. Installer l'extension **Stylus** :
   [Firefox](https://addons.mozilla.org/firefox/addon/styl-us/) ·
   [Chrome / Brave / Edge](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne).
2. Cliquer sur le lien **installer** de la colonne Stylus ci-dessus (fichier `.user.css`).
3. Stylus ouvre la page d'installation : cliquer sur **Installer le style**.
4. Recharger le site concerné.

Le style se met à jour tout seul : Stylus vérifie régulièrement l'adresse indiquée dans le fichier
(menu Stylus › Gérer › **Vérifier les mises à jour** pour forcer la vérification).

Pour désactiver un thème : icône Stylus dans la barre d'outils, puis décocher le style.

### Sans lien direct (copier-coller)

Stylus › Gérer › **Écrire un nouveau style**, coller le contenu du fichier `.css` (sans `.user`),
puis en bas de l'éditeur : **S'applique à** › *URL sur le domaine* › `linuxfr.org`
ou `distrowatch.com`, et **Enregistrer**. Dans ce cas, pas de mise à jour automatique.

## Userscripts (LinuxFr, DistroWatch)

Certains thèmes ont un complément en JavaScript (fichier `.user.js`) — indispensable pour DistroWatch
(mise en page en colonnes, menus, onglets), facultatif pour LinuxFr.

1. Installer un gestionnaire de userscripts (un seul suffit) :

   | Gestionnaire | Firefox | Chrome / Brave / Edge | Safari |
   |---|---|---|---|
   | **Tampermonkey** | [module](https://addons.mozilla.org/firefox/addon/tampermonkey/) | [extension](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) | [App Store](https://apps.apple.com/app/tampermonkey/id1482490089) |
   | **Violentmonkey** (libre) | [module](https://addons.mozilla.org/firefox/addon/violentmonkey/) | [extension](https://chromewebstore.google.com/detail/violentmonkey/jinjaccalgkegednnccohejagnlnfdag) | — |
   | **Greasemonkey** | [module](https://addons.mozilla.org/firefox/addon/greasemonkey/) | — | — |
   | **Userscripts** (libre) | — | — | [App Store](https://apps.apple.com/app/userscripts/id1463298887) |

   Sous Chrome, Brave et Edge récents, activer en plus le **mode développeur** de la page des extensions
   (ou l'option « Autoriser les scripts utilisateur » de l'extension), sinon les scripts ne se lancent pas.
2. Cliquer sur le lien **installer** de la colonne Userscript : le gestionnaire ouvre sa page
   d'installation, cliquer sur **Installer**.
3. Recharger le site.

Mises à jour : Tampermonkey, Violentmonkey et Userscripts les récupèrent tout seuls (adresse
`@updateURL` du script). Greasemonkey ne vérifie pas les mises à jour des scripts installés depuis
une adresse : réinstaller depuis le lien pour passer à une nouvelle version.

Le userscript et le style Stylus d'un même site vont ensemble : installer les deux.

## Fichiers

- `*.user.css` : version Stylus (métadonnées, domaine et mises à jour automatiques).
- `*.css` : CSS brut, pour un autre gestionnaire de styles ou un copier-coller. Pour HD-F et GdM, c'est la feuille de style du site lui-même (sans `@-moz-document`).
- `*.user.js` : userscript complémentaire.
