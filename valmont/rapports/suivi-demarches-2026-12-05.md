# Suivi d'accessibilité — Démarches en ligne

Rapport du 5 décembre 2026 · Suivi RGAA — commune de Valmont (exemple fictif)

## En bref

- **Audit de référence** : Ara Démarches en ligne, publié le 2026-03-20 — 69 critères conformes sur 79 applicables, soit **87 %**.
- **Estimation à ce jour** : **90 %**. Reste 8 critères non conformes : 1.1, 3.2, 6.1, 7.1, 10.7, 11.1, 11.10, 12.6.
- **Recette** : 1 ticket validé sur 10, 1 refusé, 2 à recetter, 6 pas encore prêts.

> Le taux de l'audit ne change que si l'audit change. L'estimation retire les critères dont toutes les remarques sont marquées corrigées ou écartées dans le suivi : elle ne vaut pas constat d'audit.

## Sources

| Audit | Nature | Publié | Pages | Taux de l'audit | Estimation |
|---|---|---|---|---|---|
| [Ara Démarches en ligne](https://ara.numerique.gouv.fr/rapport/EXEMPLEvalmontDemarches01/details-des-non-conformites) (référence) | Audit humain (Ara) | 2026-03-20 | 6 | 87 % | 90 % |

## Critères non conformes de l'audit de référence

| Critère | Intitulé | Pages concernées | Remarques résolues | Ticket | Recette |
|---|---|---|---|---|---|
| 1.1 | Chaque image porteuse d’information a-t-elle une alternative textuelle ? | Accueil | 0/1 | DEM-1.1 | Pas encore prêt |
| 3.2 | Dans chaque page web, le contraste entre la couleur du texte et la couleur de son arrière-plan est-il suffisamment élevé (hors cas particuliers) ? | Éléments transverses, Demande d'acte d'état civil | 0/2 | DEM-3.2 | Pas encore prêt |
| 6.1 | Chaque lien est-il explicite (hors cas particuliers) ? | Suivi de mes demandes | 0/1 | DEM-6.1 | Prêt à recetter |
| 7.1 | Chaque script est-il, si nécessaire, compatible avec les technologies d’assistance ? | Éléments transverses | 0/1 | DEM-7.1 | Pas encore prêt |
| 7.3 | Chaque script est-il contrôlable par le clavier et par tout dispositif de pointage (hors cas particuliers) ? | Demande d'acte d'état civil | 1/1 | DEM-7.3 | Validé en recette |
| 8.9 | Dans chaque page web, les balises ne doivent pas être utilisées uniquement à des fins de présentation. Cette règle est-elle respectée ? | Accueil | 1/1 (dont 1 écartée) | DEM-8.9 | Pas encore prêt |
| 10.7 | Dans chaque page web, pour chaque élément recevant le focus, la prise de focus est-elle visible ? | Éléments transverses | 0/1 | DEM-10.7 | Prêt à recetter |
| 11.1 | Chaque champ de formulaire a-t-il une étiquette ? | Contact | 0/1 | DEM-11.1 | Pas encore prêt |
| 11.10 | Dans chaque formulaire, le contrôle de saisie est-il utilisé de manière pertinente (hors cas particuliers) ? | Connexion, Demande d'acte d'état civil | 0/2 | DEM-11.10 | Refusé en recette |
| 12.6 | Les zones de regroupement de contenus présentes dans plusieurs pages web (zones d’en-tête, de navigation principale, de contenu principal, de pied de page et de moteur de recherche) peuvent-elles être atteintes ou évitées ? | Éléments transverses | 0/1 | DEM-12.6 | Pas encore prêt |

## Tickets à corriger (10)

### DEM-1.1 — Chaque image porteuse d’information a-t-elle une alternative textuelle ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/`

Remarques d'audit (1) :

- Accueil — Carte des services sans alternative *(à faire)*

### DEM-3.2 — Dans chaque page web, le contraste entre la couleur du texte et la couleur de son arrière-plan est-il suffisamment élevé (hors cas particuliers) ?

**À corriger** · Pas encore prêt

2 remarques d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/etat-civil/demande`

Remarques d'audit (2) :

- Éléments transverses (Démarches en ligne) — Liens du pied de page peu contrastés *(à faire)*
- Demande d'acte d'état civil — Texte d'aide peu contrasté *(à faire)*

### DEM-6.1 — Liens « Voir » identiques dans le tableau des demandes

**À corriger** · Prêt à recetter

**Dans la liste des demandes, tous les liens s'appellent « Voir » : au lecteur d'écran, on ne sait pas quelle demande on ouvre.**

- Suivi de mes demandes, tableau : chaque ligne porte un lien « Voir » sans numéro ni objet de la demande.

Où vérifier : `/mes-demandes`

| # | Écran | Ce qu'il faut faire | Outil | Attendu | Résultat |
|---|---|---|---|---|---|
| 1 | /mes-demandes | Afficher la liste des liens de la page. | NVDA (Insert+F7) + Firefox | Chaque lien nomme sa demande : « Voir la demande n° … ». | À faire |

Remarques d'audit (1) :

- Suivi de mes demandes — Liens « Voir » identiques *(à faire)*

### DEM-7.1 — Chaque script est-il, si nécessaire, compatible avec les technologies d’assistance ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (Démarches en ligne) — Menu du compte mal restitué *(à faire)*

### DEM-7.3 — Calendrier de la demande d'acte inutilisable au clavier

**À corriger** · Validé en recette

**Au clavier, il est impossible de choisir la date de l'acte : la demande ne peut pas être envoyée sans souris.**

- Demande d'acte d'état civil, champ « Date de l'acte » : le calendrier s'ouvre mais ses jours ne reçoivent pas le focus.
- Même champ : la saisie directe de la date au clavier est refusée.

Où vérifier : `/etat-civil/demande`

| # | Écran | Ce qu'il faut faire | Outil | Attendu | Résultat |
|---|---|---|---|---|---|
| 1 | /etat-civil/demande | Atteindre « Date de l'acte » avec Tab, puis saisir 12/03/1987. | Clavier seul | La date est acceptée sans ouvrir le calendrier. | OK |
| 2 | /etat-civil/demande | Ouvrir le calendrier avec Entrée, changer de jour aux flèches, valider avec Entrée, fermer avec Échap. | Clavier seul | Chaque geste fonctionne, le focus revient sur le champ. | OK |

Remarques d'audit (1) :

- Demande d'acte d'état civil — Sélecteur de date inutilisable au clavier *(corrigé et vérifié)*

Notes de recette :

- 28 avril 2026, Camille Martin : Saisie directe et calendrier testés au clavier, tout passe.

### DEM-8.9 — Dans chaque page web, les balises ne doivent pas être utilisées uniquement à des fins de présentation. Cette règle est-elle respectée ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/`

Remarques d'audit (1) :

- Accueil — Paragraphes vides *(écarté)*

### DEM-10.7 — Focus invisible dans le menu principal

**À corriger** · Prêt à recetter

**Dans le menu principal, rien ne montre où se trouve le focus : la personne au clavier avance à l'aveugle.**

- Toutes les pages, menu principal : aucune entrée ne change d'apparence quand elle reçoit le focus.

| # | Écran | Ce qu'il faut faire | Outil | Attendu | Résultat |
|---|---|---|---|---|---|
| 1 | / | Parcourir le menu principal avec Tab. | Clavier seul | Un contour net entoure l'entrée qui a le focus. | À faire |

Remarques d'audit (1) :

- Éléments transverses (Démarches en ligne) — Focus invisible dans le menu *(corrigé, à vérifier)*

### DEM-11.1 — Chaque champ de formulaire a-t-il une étiquette ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Où vérifier : `/contact`

Remarques d'audit (1) :

- Contact — Champ « Objet » sans étiquette *(à faire)*

### DEM-11.10 — Champs obligatoires et erreurs mal signalés

**À corriger** · Refusé en recette

**Les formulaires ne disent pas ce qui est obligatoire, et l'erreur de connexion n'est pas rattachée aux champs.**

- Connexion : le message « Identifiant ou mot de passe incorrect » n'est pas lu avec les champs.
- Demande d'acte d'état civil : « Nom de naissance » et « Date de l'acte » sont obligatoires sans que rien ne l'indique.

Où vérifier : `/connexion`, `/etat-civil/demande`

| # | Écran | Ce qu'il faut faire | Outil | Attendu | Résultat |
|---|---|---|---|---|---|
| 1 | /etat-civil/demande | Lire les étiquettes des champs avant toute saisie. | NVDA + Firefox | « obligatoire » est annoncé pour les deux champs. | OK |
| 2 | /connexion | Envoyer un mot de passe faux, puis revenir sur le champ. | NVDA + Firefox | Le message d'erreur est lu avec le champ. | KO |

Remarques d'audit (2) :

- Connexion — Erreur de connexion non reliée *(à faire)*
- Demande d'acte d'état civil — Champs obligatoires non signalés *(à faire)*

Notes de recette :

- 28 avril 2026, Camille Martin : Champs obligatoires annoncés. L'erreur de connexion n'est toujours pas lue avec le champ.

### DEM-12.6 — Les zones de regroupement de contenus présentes dans plusieurs pages web (zones d’en-tête, de navigation principale, de contenu principal, de pied de page et de moteur de recherche) peuvent-elles être atteintes ou évitées ?

**À corriger** · Pas encore prêt

1 remarque d'audit sur ce critère. Ticket à compléter : problème en clair, actions, vérifications.

Remarques d'audit (1) :

- Éléments transverses (Démarches en ligne) — Zone de recherche sans repère *(à faire)*

## Problèmes signalés pendant la recette (1)

- 28 avril 2026, Camille Martin — Demande d'acte d'état civil : Le bouton « Joindre un fichier » n'est pas atteignable au clavier. Vu avec Firefox, au clavier seul.

