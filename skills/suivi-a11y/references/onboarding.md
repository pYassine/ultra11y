# Onboarding : mettre en place un suivi

## Les questions à poser

Pose-les en une fois, dans la langue de la personne, et n’invente aucune réponse.

| Question | Pourquoi |
|---|---|
| Combien de sites, et leurs noms ? | Un site = un espace de suivi séparé, avec ses propres taux. Deux applications auditées séparément sont deux sites, même si elles partagent un dépôt. |
| Un rapport Ara existe-t-il pour ce site ? Son adresse ? | S’il existe, c’est l’audit de référence du site : il fait foi. |
| Un audit ultra11y existe-t-il ? Dans quel dossier ? | Il sert de référence quand il n’y a pas d’audit humain, de complément sinon. |
| Adresse du site de recette ? De la production ? | Les liens « Où vérifier » des tickets pointent sur le site de recette. Vérifie que cette adresse porte bien le code à recetter : une recette faite sur un environnement en retard produit de faux refus. |
| Le code est-il sur la machine ? | Facultatif. Sert à rédiger des tickets précis et à relire les corrections. |
| Le suivi est-il tenu à plusieurs ? | Détermine le partage : fichier local, ou suivi partagé (`publication.md`). |

Si un site n’a **ni** rapport Ara **ni** audit ultra11y, arrête-toi : il n’y a rien à suivre.
Propose de lancer un audit avec la skill `ultra11y`, puis reprends.

## Le fichier de configuration

`suivi-a11y.config.json`, à la racine du dossier de suivi. Un dossier de suivi est un dossier
à part (souvent un petit dépôt), pas le dépôt du code audité.

```json
{
  "titre": "Suivi RGAA — Mairie de Valmont",
  "sites": [
    {
      "id": "demarches",
      "nom": "Démarches en ligne",
      "description": "démarches administratives des habitants",
      "prefixe": "DEM",
      "ara": "https://ara.numerique.gouv.fr/rapport/<identifiant>",
      "ultra11y": null,
      "recette": "https://demarches-recette.valmont.example",
      "prod": "https://demarches.valmont.example",
      "depot": "../demarches"
    },
    {
      "id": "agenda",
      "nom": "Agenda",
      "prefixe": "AGE",
      "ara": null,
      "ultra11y": "sources/ultra11y/agenda"
    }
  ],
  "partage": { "type": "aucun" }
}
```

| Champ | Règle |
|---|---|
| `id` | minuscules, chiffres, tirets. Ne plus le changer : il sert de clé aux pages et au suivi. |
| `prefixe` | 2 à 6 majuscules, distinct par site. Les tickets s’appellent `<PREFIXE>-<critère>` (`DEM-11.10`). |
| `ara` | adresse ou identifiant du rapport Ara, ou `null`. |
| `ultra11y` | dossier qui contient `audit-latest.json` (vue RGAA) et, si possible, `pages.json`, relatif au dossier de suivi, ou `null`. |
| `recette`, `prod` | adresses http(s), sans chemin. |
| `partage` | `{ "type": "aucun" }` ou `{ "type": "grist", "serveur": "https://…", "document": "<id>" }`. |

`suivi.mjs verifier` relit le fichier, signale la première erreur en clair et liste les
sources manquantes.

## L’ordre des premières commandes

```bash
$SUIVI init        # dossiers data/, sources/, rapports/, .gitignore, configuration à compléter
$SUIVI verifier
$SUIVI ara         # seulement s’il y a des rapports Ara
$SUIVI tickets     # un ticket par critère non conforme, à compléter ensuite (tickets.md)
$SUIVI serve       # http://127.0.0.1:4310
```

## Ce que contient le dossier de suivi

| Chemin | Contenu | À versionner |
|---|---|---|
| `suivi-a11y.config.json` | les sites et leurs sources | oui |
| `sources/ara/<id>/` | rapport Ara importé, captures, export CSV | oui |
| `data/tickets.json` | les tickets | oui |
| `data/suivi.json` | l’avancement : statuts, recette, notes, signalements | oui |
| `data/estimations.json` | facultatif : ce que la lecture du code estime corrigé | oui |
| `rapports/` | rapports de suivi datés | au choix |
| `public/` | le site construit | non |
| `.env` | clés éventuelles | **jamais** |
