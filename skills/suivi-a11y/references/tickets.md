# Tickets : un par critère à traiter

`suivi.mjs tickets` crée, pour chaque site, un ticket par critère non conforme
(`<PREFIXE>-<critère>`), avec ses remarques d’audit et les pages concernées. Ce squelette est
exact mais brut. **Le compléter est ton travail** : problème en clair, actions, vérifications.

## Forme d’un ticket (`data/tickets.json`)

```json
{
  "id": "DEM-7.3", "espace": "demarches", "critere": "7.3",
  "titre": "Calendrier de la demande d'acte inutilisable au clavier",
  "verdict": "a-corriger",
  "constatsAudit": ["demarches-ara-104"],
  "constatsCode": [{ "route": "/etat-civil/demande", "audite": true, "fichier": "src/…/date.component.html", "ligne": 12, "constat": "…" }],
  "resume": "Résumé technique, pour qui corrige.",
  "probleme": { "bref": "…", "points": ["Endroit : défaut.", "…"] },
  "actions": ["Ce qu'il faut changer, une action par ligne."],
  "tests": [{ "ref": "7.3.1", "ecran": "/etat-civil/demande", "comment": "Le geste à faire.", "outil": "Clavier seul", "attendu": "Ce qu'on doit constater." }],
  "acceptation": ["Ce qui doit être vrai pour valider le ticket."]
}
```

| Champ | Qui le lit | Règle |
|---|---|---|
| `titre` | tout le monde | le défaut, pas l’intitulé du critère |
| `verdict` | — | `a-corriger`, `recommandation`, `a-verifier` ou `rien`. L’outil le corrige d’après l’audit de référence (`sources.md`) : inutile d’y écrire un avis contraire. |
| `constatsAudit` | — | identifiants des remarques d’audit. Ne pas en retirer : c’est ce qui relie le ticket à l’audit. |
| `constatsCode` | dév | une entrée par écran touché ; `route` alimente « Où vérifier ». `audite: false` pour un écran absent de l’audit. |
| `resume` | dév | peut citer fichiers, composants, versions |
| `probleme` | recette | voir ci-dessous |
| `tests` | recette | une vérification = un écran, un geste, un outil, un résultat attendu observable |
| `acceptation` | recette | une à trois phrases vérifiables |

Une vérification ne vaut que si une personne peut la refaire sans lire le code. « Inspecter
`input#date` » n’en est pas une ; « atteindre le champ de date avec Tab : NVDA annonce
“Date de l’événement, zone d’édition” » en est une.

## Le bloc « Ce qui posait problème »

Il ouvre la fiche de recette. Sa lectrice est **l’auditrice ou le PO qui va vérifier la
correction** : elle connaît le RGAA, pas le code. Après lecture, elle doit pouvoir dire
« je sais quoi chercher, et sur quel écran ».

- `bref` : **une seule phrase**, 200 caractères au plus. L’effet pour la personne (au
  clavier, au lecteur d’écran, en zoom…), pas la cause dans le code.
- `points` : **1 à 5 puces**, 170 caractères au plus. Chacune commence par **l’endroit** tel
  qu’on le voit à l’écran (70 caractères au plus), puis « : » (espace avant et après), puis
  le défaut observable. Au-delà de cinq défauts, regrouper par mécanisme commun.

Règles :

1. **L’audit fait foi.** Si le ticket porte des remarques d’audit, le bloc reprend *leur*
   constat. Ne jamais y écrire qu’un critère jugé non conforme est « conforme », « hors
   périmètre », « une simple recommandation » ou « à relativiser ».
2. **Décrire ce qui se voit ou s’entend**, pas l’implémentation. « Le message de succès
   disparaît sans être annoncé », pas « le composant d’alerte n’a pas de rôle ».
3. **Rien de ce qui suit** : chemin ou nom de fichier, numéro de ligne, identifiant de
   commit, numéro de version, nom de composant ou de classe, identifiant de remarque,
   décompte de remarques.
4. **Pas d’état d’avancement** (« corrigé depuis », « partiel », « reste à faire ») : le bloc
   décrit le problème tel qu’il a été constaté.
5. **Pas de solution** : elles sont dans `actions`.
6. **Vocabulaire.** Phrases courtes au présent. Les noms d’attributs, d’éléments et de rôles
   restent en anglais et ne sont cités que si la lectrice en a besoin pour vérifier, deux au
   plus par bloc. Les libellés d’interface entre guillemets français, tels qu’affichés.
7. **Ticket sans remarque d’audit** : `bref` commence par « Repéré à la lecture du code : »,
   pour qu’on sache qu’aucun auditeur ne l’a constaté.
8. **Ne rien inventer.** En cas de doute sur un écran, ne pas le citer.

Exemple. Résumé technique (à ne pas reproduire) :

> Le seul canal des succès et des erreurs est une alerte dont le rôle est désactivé, créée
> à la volée et masquée après 10 s […] 54 des 64 remarques […] conforme depuis la v2.3 […]

Bloc attendu :

```json
{
  "bref": "Les messages de confirmation et d'erreur ne sont pas annoncés par le lecteur d'écran : la personne ne sait pas si son action a réussi.",
  "points": [
    "Tous les écrans : le message qui apparaît en haut après une action n'est pas lu et disparaît au bout de 10 secondes.",
    "Formulaires de contact et d'inscription : les erreurs de champ ne sont pas annoncées au moment où elles apparaissent."
  ]
}
```

## Rédiger en lot, sous contrôle

```bash
$SUIVI probleme lots brouillons/            # un fichier par lot de 20 tickets sans bloc (--tous pour tout reprendre)
#   chaque ticket du lot porte le texte des remarques d'audit, source prioritaire
#   rédiger { "<id>": { "bref": "…", "points": ["…"] }, … } dans un fichier par lot
$SUIVI probleme verifier brouillons/out-01.json
$SUIVI probleme integrer brouillons/out-01.json   # n'écrit que le champ « probleme »
```

`verifier` refuse les blocs hors format et les interdits des règles 1, 3 et 4. Les règles 2,
5 et 8 ne se contrôlent pas par script : relis-les toi-même. Ne contourne pas un refus par
une tournure artificielle : reformule.
