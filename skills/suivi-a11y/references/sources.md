# Sources : rapport Ara et audit ultra11y

## L’audit de référence

Chaque site a un audit de référence et un seul :

- son **rapport Ara** s’il en a un : c’est un audit humain, il fait foi ;
- sinon son **audit ultra11y**.

Quand un site a les deux, l’audit ultra11y est un **complément** : ses constats apparaissent
dans le suivi, mais ils ne changent ni le statut d’un critère ni le taux de référence.
Concrètement, à la construction :

| L’audit de référence dit | Le ticket dit | Résultat affiché |
|---|---|---|
| non conforme | rien à faire, recommandation, à vérifier | **à corriger** (l’avis de l’outil est gardé à part) |
| conforme ou non applicable | à corriger, à vérifier | **recommandation** |

Cette règle ne se contourne pas dans `data/tickets.json`. Si l’auditrice estime qu’une
remarque relève d’un autre critère, c’est le rapport Ara qu’il faut corriger, puis réimporter.
En attendant, le champ `araEnAttente` d’un ticket permet d’afficher une phrase d’explication
sur sa fiche ; le critère reste compté non conforme.

## Rapport Ara

```bash
$SUIVI ara            # tous les sites qui ont un rapport
$SUIVI ara demarches  # un seul
```

L’import lit l’API publique d’Ara, en lecture seule, et écrit `sources/ara/<identifiant>/` :
le rapport, l’export CSV, la déclaration et les captures jointes aux remarques. Les adresses
électroniques sont retirées. Relancer la commande met le rapport à jour ; les captures déjà
présentes ne sont pas retéléchargées.

Ce que le suivi en tire :

- la **grille** critère × page de l’échantillon, et le statut global de chaque critère ;
- le **taux** et les décomptes publiés par Ara, repris tels quels ;
- chaque **remarque** de non-conformité, avec son impact et ses captures ;
- les « éléments transverses » comme une page à part. Une remarque qui se contente d’y
  renvoyer (« voir éléments transverses ») n’est pas comptée deux fois.

Les pages sont identifiées par le chemin de leur adresse dans l’échantillon. Une page de
l’échantillon sans adresse reçoit un nom dérivé de son intitulé.

## Audit ultra11y

Le suivi lit le dossier de sortie d’un audit mené en vue RGAA :

```bash
node <skill ultra11y>/scripts/ultra11y.mjs audit … --standard rgaa --out sources/ultra11y/<site>
```

- `audit-latest.json` (obligatoire) : statut de chaque critère et constats ;
- `pages.json` (recommandé) : la grille par page. Sans lui, tous les constats sont rattachés
  à « Code source (sans page rendue) ».

Un critère resté « à évaluer » dans l’audit le reste dans le suivi : il n’est compté ni
conforme ni non conforme.

## Après une mise à jour d’audit

1. `$SUIVI ara` ou copie du nouvel audit ultra11y ;
2. `$SUIVI tickets` crée les tickets des critères nouvellement non conformes. Les tickets
   existants, et tout ce qui a été saisi en recette, ne sont pas touchés ;
3. un critère redevenu conforme dans l’audit sort de la liste « à corriger » de lui-même :
   son ticket devient une recommandation, ou peut être passé à `"verdict": "rien"`.
