# Recette : faire vérifier chaque correction

La recette est faite par une personne qui sait auditer (auditrice, référent accessibilité,
PO formé), sur le **site de recette** déclaré pour le site.

## Avant de lancer une recette

Vérifie que le site de recette porte bien le code à recetter. Une recette menée sur un
environnement en retard d’un déploiement produit des refus qui n’apprennent rien, et il
faudra la refaire. En cas de doute, ouvre une page corrigée récemment et compare.

## Les états d’un ticket

| État | Ce qu’il veut dire | Qui le pose |
|---|---|---|
| Pas encore prêt | rien à vérifier pour l’instant | par défaut |
| Prêt à recetter | la correction est sur le site de recette | l’équipe, sur la fiche du ticket |
| En recette | des vérifications sont faites, pas toutes | automatique |
| Validé | toutes les vérifications sont OK | automatique |
| Refusé | au moins une vérification est KO | automatique |

Ne marque un ticket « prêt à recetter » que si la correction est réellement déployée. Si
elle n’est que partielle, dis-le dans une note : la personne qui recette saura quoi attendre.

## Ce que fait la personne qui recette

1. Page **Tickets**, filtre « À recetter » : elle ouvre le premier ticket.
2. Elle lit « Ce qui posait problème », puis ouvre les écrans de « Où vérifier » (les liens
   mènent au site de recette).
3. Pour chaque vérification, elle fait le geste indiqué avec l’outil indiqué et répond
   **OK** ou **KO**. Le bouton « Mode d’emploi » rappelle comment se servir de l’outil.
4. Elle ajoute une **note** : ce qui a été testé, ce qui reste, sur quelle version.
5. Un défaut hors ticket ? Page **Signaler un bug** : deux champs, la page et le problème.

Chaque saisie est datée et, si la personne a donné son nom à l’ouverture, signée. La page
**Dernières modifications** montre qui a changé quoi.

## Lire le résultat

- **Validé en recette** ne veut pas dire **conforme** : seul l’audit de référence fixe la
  conformité. La recette dit qu’une correction a été vérifiée.
- **Écarté** (statut d’une remarque) veut dire que l’équipe décide de ne pas la traiter :
  doublon, page appelée à disparaître, dérogation. Une remarque écartée compte comme résolue
  dans l’estimation ; le rapport de suivi l’indique à part, pour que cela se voie.
- Un **refus** s’accompagne d’une note. Sans note, redemande-la avant de rouvrir le ticket.
