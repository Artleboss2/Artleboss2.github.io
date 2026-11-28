# artleboss2.github.io

Portfolio d'Arthur Godart — [artleboss2.github.io](https://artleboss2.github.io/)

Site statique écrit à la main : HTML, une feuille de style, un fichier JavaScript de 2 Ko pour
le curseur. Aucun framework, aucune compilation, aucune mesure d'audience.

## Structure

```
index.html          accueil, français
en/index.html       accueil, anglais
projets/*.html      fiches Glyphi, Veyra, Frython
en/projects/*.html  les mêmes fiches en anglais
assets/style.css    jetons de design, mise en page, curseur
assets/cursor.js    curseur personnalisé + pause du bandeau
assets/img/         visuels des projets et image de partage
404.html            page d'erreur (GitHub Pages)
sitemap.xml         plan du site, versions fr et en
```

Les anciens dossiers de démonstration ont été retirés à la refonte de novembre 2026 ; ils restent
dans l'historique Git.

## Modifier

Ouvrir `index.html` suffit pour la page d'accueil. Les couleurs, rayons et ombres sont des variables
CSS en tête de `assets/style.css`, reprises de l'esthétique d'[UsageAtlas](https://usageatlas.com/).

Servir le dossier en local plutôt qu'ouvrir le fichier directement, pour que les chemins absolus
(`/assets/...`) se résolvent :

```bash
python -m http.server 8000
```

## Crédits

Glyphi dérive d'[UsageAtlas](https://github.com/SRX9/UsageAtlas), publié sous licence MIT par SRX9.
Les visuels des fiches sont des illustrations abstraites, pas des captures d'écran.

## Licence

MIT — voir [License.md](License.md).
