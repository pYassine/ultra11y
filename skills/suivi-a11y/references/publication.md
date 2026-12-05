# Publier le site, partager le suivi

## Publier

```bash
$SUIVI build            # écrit public/ : index.html, data.json, suivi.json, captures Ara
```

`public/` est un site statique : n’importe quel hébergement de fichiers convient (GitHub
Pages, GitLab Pages, un serveur interne). Rien n’est exécuté côté serveur.

**Avant de publier, relis ce qui part** : les remarques d’audit, les captures jointes par
l’auditeur (elles peuvent montrer des données de l’environnement audité), les tickets et les
notes de recette. Un rapport Ara est public ; vos notes de recette ne le sont peut-être pas.
N’y mets jamais un fichier `.env` ni une clé.

## Tenir le suivi à plusieurs

| Mode | Fonctionnement | Convient si |
|---|---|---|
| **Local** (`"partage": { "type": "aucun" }`) | `suivi.mjs serve` enregistre dans `data/suivi.json`, que l’on versionne. Sur le site publié, les saisies restent dans le navigateur de chacun. | une personne tient le suivi, les autres lisent |
| **Grist** (`"partage": { "type": "grist", … }`) | le site publié lit et écrit un document Grist, directement depuis le navigateur | plusieurs personnes saisissent depuis le site |

### Ce que le mode Grist implique

Une page statique ne peut pas garder de secret. Pour que le navigateur écrive dans Grist, le
document doit être **modifiable sans clé**, donc par toute personne qui en connaît l’adresse.
Or cette adresse est dans le site publié. Avant de choisir ce mode, dis-le clairement :

- n’importe qui peut lire le suivi, y compris les noms saisis et les notes ;
- n’importe qui peut modifier ou effacer des lignes ;
- personne ne peut exécuter de code chez les lecteurs du site : tout ce qui vient du
  document passe par un filtre strict (statuts connus, identifiants simples, dates ISO,
  textes limités et échappés à l’affichage).

Réduire le risque, sans rien héberger : dans Grist, des règles d’accès qui interdisent au
public la suppression de lignes et la modification de la structure. Le supprimer : garder le
document privé et faire saisir dans Grist, ou placer un petit relais authentifié entre le
site et Grist. Une clé d’API Grist ne doit **jamais** se trouver dans le site ni dans le
dépôt.

Tables attendues dans le document (colonne `Cle` en tête de chacune) :

| Table | Colonnes |
|---|---|
| `Remarques` | `Cle`, `Statut`, `Chantier`, `Autres`, `Maj` |
| `Tickets` | `Cle`, `A_faire`, `Verifications`, `Autres`, `Maj` |
| `Recette` | `Cle`, `Statut`, `Acceptation`, `Brouillon`, `Pret`, `Autres`, `Maj` |
| `Chantiers` | `Cle`, `Etat`, `Autres`, `Maj` |
| `Parametres` | `Cle`, `Valeur`, `Maj` |
| `Journal_recette` | `Cle`, `Date`, `Ticket`, `Statut`, `Auteur`, `Note`, `Verifications`, `Acceptation` |
| `Signalements` | `Cle`, `Date`, `Espace`, `Titre`, `Page`, `Critere`, `Description`, `Auteur` |

## Le serveur local

`suivi.mjs serve` n’écoute que sur `127.0.0.1` et refuse tout appel dont l’hôte ou l’origine
n’est pas l’adresse locale : une autre page ouverte dans le navigateur ne peut pas le piloter.
Tout ce qui est lu depuis `data/suivi.json` passe par le même filtre que sur le site publié.

## Données personnelles

Le site demande son nom à la personne qui l’ouvre, pour signer ses saisies ; elle peut
continuer sans. Ce nom est enregistré avec le suivi, donc publié avec lui. Préviens les
personnes concernées, et n’y mets pas d’adresse électronique.
