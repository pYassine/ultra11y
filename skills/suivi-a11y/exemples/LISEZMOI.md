# Exemples

Un dossier par projet. Copier un exemple dans un dossier vide :

```sh
node <skill>/scripts/suivi.mjs exemples                 # la liste
node <skill>/scripts/suivi.mjs init --exemple           # valmont
node <skill>/scripts/suivi.mjs init --exemple domifa    # un exemple réel
```

| Dossier | Sites | Sources | Contenu |
|---|---|---|---|
| `valmont` | Démarches en ligne, Agenda | un rapport au format Ara, un audit ultra11y | **Fictif et complet** : sources, tickets (dont cinq rédigés), suivi de recette en cours. Fonctionne hors ligne, sert aux tests. |
| `domifa` | DomiFa, Mon DomiFa | deux rapports Ara publics | Deux applications d'un même produit, auditées séparément : le cas à plusieurs sites. |
| `docs` | Docs (La Suite numérique) | un rapport Ara public | Un site, un audit récent, des captures jointes aux remarques. |
| `tacct` | TACCT (ADEME) | un rapport Ara public | Un site proche de la conformité : peu de critères restants. |
| `basegun` | BaseGun (ministère de l'Intérieur) | un rapport Ara public | Un site avec une vingtaine de critères à traiter. |

## Les exemples réels

Ils ne contiennent **qu'une configuration**. Leurs rapports sont publiés sur Ara par les
équipes concernées ; rien n'en est recopié dans ce dépôt. Après la copie :

```sh
node <skill>/scripts/suivi.mjs ara       # télécharge les rapports depuis l'API publique d'Ara
node <skill>/scripts/suivi.mjs tickets   # un ticket par critère non conforme
node <skill>/scripts/suivi.mjs serve
```

Ce que vous verrez est l'audit tel qu'il a été publié, à sa date : ni les corrections faites
depuis, ni le suivi de ces équipes. Les tickets créés sont des squelettes à compléter
(`references/tickets.md`). Un rapport retiré d'Ara par son auteur ne pourra plus être importé.

## Ajouter le vôtre

Un dossier, un `suivi-a11y.config.json` (voir `references/onboarding.md`). N'ajoutez un
exemple réel que pour un rapport Ara public.
