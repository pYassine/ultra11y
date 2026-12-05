# Rapports de suivi

```bash
$SUIVI rapport                 # un rapport par site, dans rapports/
$SUIVI rapport demarches       # un seul site
$SUIVI rapport --out livrables # ailleurs
```

Chaque rapport est écrit deux fois, à partir du même contenu : `suivi-<site>-<date>.md` et
`suivi-<site>-<date>.html` (une page autonome, imprimable, sans dépendance).

## Ce qu’il contient

1. **En bref** : taux de l’audit de référence, estimation à ce jour, état de la recette.
2. **Sources** : chaque audit pris en compte, sa nature, sa date, son taux.
3. **Critères non conformes de l’audit de référence** : pages concernées, remarques résolues
   (dont écartées), ticket, état de recette.
4. **Tickets à corriger** : pour chacun, le problème en clair, où vérifier, les vérifications
   avec leur résultat, les remarques d’audit et leur statut, les notes de recette.
5. **Recommandations** : les constats sur des critères que l’audit de référence ne juge pas
   non conformes. Ils ne comptent dans aucun taux.
6. **Problèmes signalés pendant la recette.**

## Les trois chiffres, et ce qu’ils ne disent pas

| Chiffre | Calcul | À ne pas lui faire dire |
|---|---|---|
| Taux de l’audit | celui publié par l’audit de référence, repris tel quel | il ne change que si l’audit change |
| Estimation | on retire des non conformes les critères dont **toutes** les remarques sont marquées corrigées ou écartées dans le suivi (ou estimées corrigées dans `data/estimations.json`) | ce n’est pas un taux de conformité : personne n’a ré-audité |
| Validés en recette | tickets dont toutes les vérifications sont OK | un ticket validé ne rend pas le critère conforme |

Quand tu présentes un rapport, cite le taux de l’audit d’abord, l’estimation ensuite, en la
nommant. Si l’estimation monte parce que des remarques ont été **écartées**, dis-le : le
rapport donne le décompte.

## `data/estimations.json` (facultatif)

Permet de distinguer ce qui est corrigé dans le code de ce qui est livré. Une entrée par
remarque que tu as relue dans le code, preuve à l’appui :

```json
{ "items": { "demarches-ara-104": { "est": "corrige", "preuve": "date.component.html : saisie directe acceptée, calendrier aux flèches", "horsProd": true } } }
```

`est` vaut `corrige`, `partiel` ou `present`. `horsProd: true` signifie « dans le code, pas
encore en production ». N’écris `corrige` que pour ce que tu as effectivement lu.
