# Suivi d'accessibilité — Agenda

Rapport du 5 décembre 2026 · Suivi RGAA — commune de Valmont (exemple fictif)

## En bref

- **Audit de référence** : ultra11y Agenda, publié le 2026-04-14 — 69 critères conformes sur 77 applicables, soit **90 %**.
- **Estimation à ce jour** : **90 %**. Reste 6 critères non conformes : 1.1, 3.2, 6.1, 9.1, 11.1, 11.10.
- **Recette** : 0 ticket validé sur 6, 0 refusé, 0 à recetter, 6 pas encore prêts.

> Le taux de l'audit ne change que si l'audit change. L'estimation retire les critères dont toutes les remarques sont marquées corrigées ou écartées dans le suivi : elle ne vaut pas constat d'audit.

## Sources

| Audit | Nature | Publié | Pages | Taux de l'audit | Estimation |
|---|---|---|---|---|---|
| ultra11y Agenda (référence) | Audit outillé (ultra11y) | 2026-04-14 | 4 | 90 % | 90 % |

## Critères non conformes de l'audit de référence

| Critère | Intitulé | Pages concernées | Remarques résolues | Ticket | Recette |
|---|---|---|---|---|---|
| 1.1 | Chaque image porteuse d’information a-t-elle une alternative textuelle ? | Agenda — accueil | 0/1 | AGE-1.1 | Pas encore prêt |
| 3.2 | Dans chaque page web, le contraste entre la couleur du texte et la couleur de son arrière-plan est-il suffisamment élevé (hors cas particuliers) ? | Agenda — fiche d'un événement | 0/1 | AGE-3.2 | Pas encore prêt |
| 6.1 | Chaque lien est-il explicite (hors cas particuliers) ? | Agenda — fiche d'un événement | 0/1 | AGE-6.1 | Pas encore prêt |
| 9.1 | Dans chaque page web, l’information est-elle structurée par l’utilisation appropriée de titres ? | Agenda — accueil | 0/1 | AGE-9.1 | Pas encore prêt |
| 11.1 | Chaque champ de formulaire a-t-il une étiquette ? | Agenda — proposer un événement | 0/1 | AGE-11.1 | Pas encore prêt |
| 11.10 | Dans chaque formulaire, le contrôle de saisie est-il utilisé de manière pertinente (hors cas particuliers) ? | Agenda — proposer un événement | 0/1 | AGE-11.10 | Pas encore prêt |

## Tickets à corriger (6)

### AGE-1.1 — Chaque image porteuse d’information a-t-elle une alternative textuelle ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/`

Remarques d'audit (1) :

- Agenda — accueil — L'image de l'affiche du mois n'a pas d'alternative textuelle. *(à faire)*

### AGE-3.2 — Dans chaque page web, le contraste entre la couleur du texte et la couleur de son arrière-plan est-il suffisamment élevé (hors cas particuliers) ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/evenements/fete-de-la-musique`

Remarques d'audit (1) :

- Agenda — fiche d'un événement — Le texte de la date, gris sur fond gris clair, a un rapport de contraste de 2,9:1. *(à faire)*

### AGE-6.1 — Chaque lien est-il explicite (hors cas particuliers) ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/evenements/fete-de-la-musique`

Remarques d'audit (1) :

- Agenda — fiche d'un événement — Le lien « Cliquez ici » ne dit pas où il mène. *(à faire)*

### AGE-9.1 — Dans chaque page web, l’information est-elle structurée par l’utilisation appropriée de titres ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/`

Remarques d'audit (1) :

- Agenda — accueil — La page passe d'un titre de niveau 1 à un titre de niveau 4 : la hiérarchie des titres est rompue. *(à faire)*

### AGE-11.1 — Date de l'événement sans étiquette

**À corriger** · Pas encore prêt

**Le champ de date du formulaire de proposition n'a pas d'étiquette : au lecteur d'écran, on ne sait pas quoi y saisir.**

- Proposer un événement, champ de date : aucune étiquette n'est rattachée au champ.

Où vérifier : `/proposer`

| # | Écran | Ce qu'il faut faire | Outil | Attendu | Résultat |
|---|---|---|---|---|---|
| 1 | /proposer | Atteindre le champ de date avec Tab. | NVDA + Firefox | « Date de l'événement, zone d'édition » est annoncé. | À faire |

Remarques d'audit (1) :

- Agenda — proposer un événement — Le champ de la date de l'événement n'a pas d'étiquette. *(à faire)*

### AGE-11.10 — Dans chaque formulaire, le contrôle de saisie est-il utilisé de manière pertinente (hors cas particuliers) ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/proposer`

Remarques d'audit (1) :

- Agenda — proposer un événement — Le format attendu de la date n'est indiqué nulle part avant la saisie. *(à faire)*

