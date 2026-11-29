# artleboss2.github.io

Portfolio d'Arthur Godart — [artleboss2.github.io](https://artleboss2.github.io/)

Site statique écrit à la main : HTML, une feuille de style, deux petits fichiers JavaScript pour
le curseur et le carrousel. Aucun framework, aucune compilation, aucune mesure d'audience.

## Structure

```
index.html          accueil, français
en/index.html       accueil, anglais
projets/*.html      fiches Glyphi, Veyra, Frython
en/projects/*.html  les mêmes fiches en anglais
assets/style.css    jetons de design, mise en page, curseur, laboratoire
assets/lab.css      capsule de retour ajoutée aux anciennes pages
assets/cursor.js    curseur, flaque du hero, carrousel du laboratoire
assets/fonts/       Allo (woff2 variable, sous-ensemble latin) et sa licence
assets/img/         logos des projets, visuels et image de partage
tools/              scripts qui ajoutent l'habillage aux anciennes pages
404.html            page d'erreur (GitHub Pages)
sitemap.xml         plan du site, versions fr et en
```

Les anciennes pages du dépôt (AI, ASCII, MUSIC, UI, ZYNIT, etc.) restent en ligne et sont
réunies dans la section « Laboratoire » de l'accueil. Ce sont des applications autonomes : elles
gardent leur propre mise en page, mais reçoivent toutes `assets/lab.css` — palette du site,
typographie Allo, contrôles et capsule de retour. Un script de trois lignes lit la couleur de fond
d'origine et pose `lab-dark` ou `lab-light` : les pages claires gardent leur lisibilité, les autres
passent au bleu nuit.

## Thème

Le site est en bleu nuit : fond quasi noir (`#050A14`), panneaux `#0B2545`, texte glace `#F0F6FC`,
accent ciel `#BCE0FD`, bleu océan `#1E6091` pour la structure et corail `#FF6B35` pour les actions.
Ces cinq teintes sont les seules utilisées ; tout le reste en dérive par transparence.

Les grands titres portent un effet sticker : contour épais (`-webkit-text-stroke`), extrusion solide
corail (`text-shadow`) et légère rotation. La typographie est **Allo** de Josh Puckett, hébergée sur
le site en un seul fichier variable.

## Pages

Dix pages autonomes complètent l'accueil, toutes liées depuis le pied de page :
`etudes-de-cas.html`, `uses.html`, `notes.html`, `competences.html`, `parcours.html`,
`open-source.html`, `services.html`, `temoignages.html`, `a-propos.html` et `now.html`.
Elles partagent `assets/style.css` et `assets/cursor.js`, sans build ni dépendance.

## Effets

- **Révélation du portrait** : un halo doux suit le curseur sur la photo et révèle la même image
  en duotone corail, comme un projecteur coloré. Le halo s'éteint dès que le pointeur sort.
- **Pincement au défilement** : les visuels de projet et les cartes se compriment pendant le scroll
  (`scale`), puis reprennent leur taille dès que le défilement s'arrête.
- **Carrousel du laboratoire** : cylindre 3D en `transform`. Il tourne en continu, survol compris ;
  on peut l'attraper et le lancer dans les deux sens, l'élan retombe puis la rotation reprend.
  Les flèches sont au-dessus des cartes et les cartes restent cliquables (pas de capture du pointeur).
- **Mesures pilotées au défilement** : trois barres verticales, échelle logarithmique en octets,
  aucune base inventée. La partie bleue monte quand on descend, redescend quand on remonte.
- **Pincement de page** : pendant le défilement, `main` et le pied de page se compriment de 3 %,
  puis reprennent leur place à l'arrêt.

Aucune de ces animations ne touche la mise en page : uniquement `transform`, `opacity` et du dessin
sur canvas. Elles se désactivent toutes avec `prefers-reduced-motion`.

Servir le dossier en local plutôt qu'ouvrir le fichier directement, pour que les chemins absolus
(`/assets/...`) se résolvent :

```bash
python -m http.server 8000
```

Après une modification de l'accueil, les scripts de `tools/` ne servent à rien : ils ne touchent
qu'aux anciennes pages, une fois.

## Crédits

Glyphi dérive d'[UsageAtlas](https://github.com/SRX9/UsageAtlas), publié sous licence MIT par SRX9.
Les logos de Glyphi et de Veyra viennent de leurs dépôts respectifs ; celui de Frython est le fichier
fourni par Arthur. Le portrait du hero est sa propre photo, tramée. Allo est publié sous SIL Open
Font License 1.1 — voir `assets/fonts/Allo-OFL.txt`.

## Licence

MIT — voir [License.md](License.md).
