# Suivi d'accessibilité — TACCT

Rapport du 5 décembre 2026 · Suivi RGAA — TACCT (ADEME)

## En bref

- **Audit de référence** : Ara TACCT, publié le 2026-05-19 — 79 critères conformes sur 87 applicables, soit **91 %**.
- **Estimation à ce jour** : **91 %**. Reste 8 critères non conformes : 1.6, 1.7, 3.1, 10.2, 10.3, 10.7, 10.11, 11.1.
- **Recette** : 0 ticket validé sur 8, 0 refusé, 0 à recetter, 8 pas encore prêts.

> Le taux de l'audit ne change que si l'audit change. L'estimation retire les critères dont toutes les remarques sont marquées corrigées ou écartées dans le suivi : elle ne vaut pas constat d'audit.

## Sources

| Audit | Nature | Publié | Pages | Taux de l'audit | Estimation |
|---|---|---|---|---|---|
| [Ara TACCT](https://ara.numerique.gouv.fr/rapport/6ZZBkg91BcH9nw0tj8Sgw/details-des-non-conformites) (référence) | Audit humain (Ara) | 2026-05-19 | 11 | 91 % | 91 % |

## Critères non conformes de l'audit de référence

| Critère | Intitulé | Pages concernées | Remarques résolues | Ticket | Recette |
|---|---|---|---|---|---|
| 1.6 | Chaque image porteuse d’information a-t-elle, si nécessaire, une description détaillée ? | Données, Éléments transverses | 0/1 | TAC-1.6 | Pas encore prêt |
| 1.7 | Pour chaque image porteuse d’information ayant une description détaillée, cette description est-elle pertinente ? | Données, Éléments transverses | 0/1 | TAC-1.7 | Pas encore prêt |
| 3.1 | Dans chaque page web, l’information ne doit pas être donnée uniquement par la couleur. Cette règle est-elle respectée ? | patch 4°C, Éléments transverses | 0/1 | TAC-3.1 | Pas encore prêt |
| 10.2 | Dans chaque page web, le contenu visible porteur d’information reste-t-il présent lorsque les feuilles de styles sont désactivées ? | Roue des thématiques, Éléments transverses | 0/1 | TAC-10.2 | Pas encore prêt |
| 10.3 | Dans chaque page web, l’information reste-t-elle compréhensible lorsque les feuilles de styles sont désactivées ? | Données, Impacts, Roue des thématiques, Éléments transverses | 0/1 | TAC-10.3 | Pas encore prêt |
| 10.7 | Dans chaque page web, pour chaque élément recevant le focus, la prise de focus est-elle visible ? | Boîte à outils, Données, Impacts, patch 4°C, Roue des thématiques, Éléments transverses | 0/1 | TAC-10.7 | Pas encore prêt |
| 10.11 | Pour chaque page web, les contenus peuvent-ils être présentés sans perte d’information ou de fonctionnalité et sans avoir recours soit à un défilement vertical pour une fenêtre ayant une hauteur de 256 px, soit à un défilement horizontal pour une fenêtre ayant une largeur de 320 px (hors cas particuliers) ? | Boîte à outils, Données, Impacts, patch 4°C, Roue des thématiques, Éléments transverses | 0/1 | TAC-10.11 | Pas encore prêt |
| 11.1 | Chaque champ de formulaire a-t-il une étiquette ? | Boîte à outils, Données, Impacts, patch 4°C, Roue des thématiques, Éléments transverses | 0/1 | TAC-11.1 | Pas encore prêt |

## Tickets à corriger (8)

### TAC-1.6 — Chaque image porteuse d’information a-t-elle, si nécessaire, une description détaillée ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — L'application présente de nombreuses cartes thématiques qui portent une information riche (données par commune, par département, etc.). La conformité au critère 1.6 est inégale selon trois cas de figure : Cartes avec export XLSX des données (majorité) : un bouton « Exporter » adjacent à la carte per *(à faire)*

### TAC-1.7 — Pour chaque image porteuse d’information ayant une description détaillée, cette description est-elle pertinente ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — Là où une description détaillée existe (cas des cartes avec export XLSX), elle est pertinente : le tableau exporté restitue les données par commune. Les cartes sans description détaillée relèvent de la non-conformité du critère 1.6. *(à faire)*

### TAC-3.1 — Dans chaque page web, l’information ne doit pas être donnée uniquement par la couleur. Cette règle est-elle respectée ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — 3.1.1 → 3.1.3 ✅ Conforme : Aucune information véhiculée uniquement par couleur de texte ou d'image, alternative texte adjacente présente. 3.1.4 ❌ Non conforme : le composant `circleVisualization.tsx` (cercles dans le Patch4) véhicule le niveau d'aggravation des indices uniquement via `backgroundColo *(à faire)*

### TAC-10.2 — Dans chaque page web, le contenu visible porteur d’information reste-t-il présent lorsque les feuilles de styles sont désactivées ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — La page /thematiques notamment perd de l’information sans les styles css (panneau latéral) *(à faire)*

### TAC-10.3 — Dans chaque page web, l’information reste-t-elle compréhensible lorsque les feuilles de styles sont désactivées ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — Les pages /thematiques, /donnees ou /impact perdent de l’information sans les styles css *(à faire)*

### TAC-10.7 — Dans chaque page web, pour chaque élément recevant le focus, la prise de focus est-elle visible ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — Le composant de recherche en en-tête repose sur une architecture composite combinant trois bibliothèques de styles : le DSFR (Système de Design de l'État) pour la `SearchBar`, MUI pour le `Select` de type de territoire et le composant `Autocomplete` de saisie. Chacune de ces bibliothèques injecte se *(à faire)*

### TAC-10.11 — Pour chaque page web, les contenus peuvent-ils être présentés sans perte d’information ou de fonctionnalité et sans avoir recours soit à un défilement vertical pour une fenêtre ayant une hauteur de 256 px, soit à un défilement horizontal pour une fenêtre ayant une largeur de 320 px (hors cas particuliers) ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — À traiter lors du sprint mobile prévu. Éléments à adapter : (1) `HeaderRechercheTerritoire` — réduire la largeur calculée à 100% sous 640px, empiler verticalement Select + input ou masquer le composant sur mobile ; (2) `MenuLateral` — collapse automatique par défaut sous 400px ou conversion en menu  *(à faire)*

### TAC-11.1 — Chaque champ de formulaire a-t-il une étiquette ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (TACCT) — 11.1.3 — `SelectTypeTerritoire` / ❌ Non conforme / 2026-04-30 / `aria-label` non visible, pas de `title`, pas de texte visible 11.1.1 — `SelectTypeTerritoire` / ❌ Non conforme / 2026-04-30 / `labelId` sans `<InputLabel>` correspondant = sans effet. `inputProps['aria-label']` cible l'`<input type="hi *(à faire)*

