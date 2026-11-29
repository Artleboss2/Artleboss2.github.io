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
gardent leur propre mise en page et ne reçoivent que `assets/lab.css`, une capsule discrète qui
ramène au portfolio.

## Modifier

Ouvrir `index.html` suffit pour la page d'accueil. Les couleurs, rayons et ombres sont des variables
CSS en tête de `assets/style.css`. La typographie est **Allo** de Josh Puckett, hébergée sur le site
en un seul fichier variable.

Servir le dossier en local plutôt qu'ouvrir le fichier directement, pour que les chemins absolus
(`/assets/...`) se résolvent :

```bash
python -m http.server 8000
```

Après une modification de l'accueil, les scripts de `tools/` ne servent à rien : ils ne touchent
qu'aux anciennes pages, une fois.

## Crédits

Glyphi dérive d'[UsageAtlas](https://github.com/SRX9/UsageAtlas), publié sous licence MIT par SRX9.
Les logos de Glyphi et de Veyra viennent de leurs dépôts respectifs ; la marque de Frython est
dessinée pour ce site en attendant qu'il ait la sienne. Allo est publié sous SIL Open Font
License 1.1 — voir `assets/fonts/Allo-OFL.txt`.

## Licence

MIT — voir [License.md](License.md).
