---
name: suivi-a11y
description: "À utiliser pour SUIVRE dans le temps la mise en conformité RGAA d’un ou plusieurs sites, une fois l’audit fait : tableau de bord par site, tickets par critère, recette par une auditrice ou un PO (vérifications OK/KO, notes, bugs signalés), rapports de suivi datés. Part d’un rapport Ara (audit humain) et/ou d’un audit ultra11y pour chaque site. Demandes typiques : « mets en place le suivi RGAA », « où en est-on de la mise en conformité ? », « prépare la recette des corrections », « importe notre rapport Ara », « fais le rapport de suivi » ('track our accessibility remediation', 'accessibility dashboard', 'import our Ara report'). Utiliser `ultra11y` pour PRODUIRE un audit, et `review-a11y` pour relire un changement de code."
license: MIT
metadata:
  version: 9.7.1
---

# suivi-a11y — visualiser et suivre une mise en conformité RGAA

Un audit dit où l’on en est un jour donné. Ensuite commence le vrai travail : corriger, faire
vérifier chaque correction par quelqu’un qui sait auditer, et pouvoir dire à tout moment ce
qui est fait, ce qui est refusé et ce qui reste. **Cette skill tient ce suivi**, pour un ou
plusieurs sites, à partir des audits qui existent déjà.

Elle embarque un outil sans dépendance (`scripts/suivi.mjs`, Node ≥ 20) qui produit :

- **un site de suivi** (une page statique, publiable telle quelle) : critères, tickets,
  recette, livraisons, dernières modifications, signalement de bugs, exports ;
- **un rapport de suivi daté par site**, en Markdown et en HTML imprimable.

> **Les quatre règles du suivi**
> 1. **L’audit de référence fait foi.** Pour chaque site, c’est son audit humain (Ara)
>    quand il existe, sinon son audit ultra11y. Aucune analyse outillée ne reclasse ce qu’il
>    a jugé : un critère non conforme reste « à corriger » tant que l’audit ne change pas ;
>    un constat de l’outil sur un critère que l’audit juge conforme ou non applicable est
>    une **recommandation**, jamais une non-conformité. L’outil applique cette règle à la
>    construction, quoi que contienne le ticket.
> 2. **Le taux de l’audit ne bouge pas.** Le suivi affiche à côté une *estimation* (remarques
>    marquées corrigées ou écartées) et ce qui est *validé en recette*. Ne jamais présenter
>    l’estimation comme un taux de conformité.
> 3. **Un ticket se lit en dix secondes.** Le bloc « Ce qui posait problème » est écrit pour
>    la personne qui vérifie, pas pour celle qui corrige : voir `references/tickets.md`.
> 4. **Rien d’inventé.** Un ticket, une vérification ou un état d’avancement vient d’une
>    remarque d’audit, du code lu ou d’une saisie de recette. Ce qui n’a pas été vérifié est
>    dit « à vérifier ».

## Démarrer : l’onboarding

À la première demande, **pose ces questions avant toute commande** (une seule fois, groupées),
puis écris la configuration. Le détail et les cas particuliers sont dans
`references/onboarding.md`.

1. **Combien de sites** faut-il suivre, et comment s’appellent-ils ?
2. Pour chaque site : **un rapport Ara existe-t-il ?** Si oui, son adresse
   (`https://ara.numerique.gouv.fr/rapport/<identifiant>`).
3. Pour chaque site sans rapport Ara, ou en complément : **un audit ultra11y existe-t-il ?**
   Sinon, propose d’en lancer un avec la skill `ultra11y` avant de continuer.
4. Pour chaque site : l’adresse du **site de recette** (là où les corrections se vérifient)
   et celle de la production ; le dépôt du code s’il est sur la machine.
5. Le suivi sera-t-il **tenu à plusieurs** ? Seul sur un poste, le fichier local suffit ;
   à plusieurs, voir `references/publication.md` avant de choisir.

```bash
SUIVI="node <chemin de la skill>/scripts/suivi.mjs"
$SUIVI init                 # crée le dossier de suivi et un suivi-a11y.config.json à compléter
$SUIVI verifier             # contrôle la configuration et dit quelles sources manquent
$SUIVI ara                  # importe les rapports Ara (API publique, lecture seule)
$SUIVI tickets              # crée un ticket par critère non conforme
$SUIVI serve                # ouvre le suivi en local
```

Pour voir le résultat sans rien configurer : `$SUIVI init --exemple` dans un dossier vide
copie « valmont », un projet fictif complet à deux sites, l’un audité avec Ara, l’autre avec
ultra11y. `$SUIVI exemples` liste les autres : des projets réels (DomiFa et Mon DomiFa, Docs,
TACCT, BaseGun) fournis en configuration seule, dont les rapports Ara publics sont
téléchargés par `$SUIVI ara`. Voir `exemples/LISEZMOI.md`.

## Choisir selon la situation

- **« Mets en place le suivi »** → l’onboarding ci-dessus, puis `references/onboarding.md`.
- **« On a un nouveau rapport Ara » / « l’audit a été mis à jour »** → `$SUIVI ara`, puis
  `$SUIVI tickets` ; les tickets existants ne sont jamais modifiés. `references/sources.md`.
- **« Ajoute l’audit ultra11y de ce site »** → produire l’audit avec la skill `ultra11y`
  en vue RGAA, puis déclarer son dossier de sortie dans la configuration.
  `references/sources.md`.
- **« Rédige les tickets » / « ce ticket est illisible »** → `references/tickets.md` :
  le bloc « Ce qui posait problème », les vérifications, et le contrôle `probleme verifier`.
- **« Prépare la recette »** → `references/recette.md` : ce que voit l’auditrice, comment un
  ticket devient « prêt à recetter », ce que veulent dire OK, KO et les notes.
- **« Où en est-on ? » / « fais le rapport »** → `$SUIVI rapport` écrit un rapport par site
  dans `rapports/`. `references/rapports.md` dit comment le lire et quoi ne pas lui faire dire.
- **« Publie le suivi » / « on veut le tenir à plusieurs »** → `references/publication.md` :
  site statique, partage du suivi, et ce que cela expose.

## Ce que la skill ne fait pas

- Elle **n’audite pas** : c’est le rôle de `ultra11y`. Elle ne décide jamais qu’un critère
  est conforme.
- Elle **ne remplace pas l’auditeur** : « validé en recette » veut dire qu’une personne a
  refait les vérifications du ticket, pas que le critère est conforme. Seul un nouvel audit
  change le taux.
- Elle **ne corrige pas le code** : les tickets décrivent quoi faire, la skill `ultra11y`
  aide à le faire (sa référence sur l’application des correctifs).

## La bibliothèque de références

| Référence | Contenu |
|---|---|
| `references/onboarding.md` | Les questions de départ, le fichier de configuration, un ou plusieurs sites |
| `references/sources.md` | Rapport Ara et audit ultra11y : import, mise à jour, audit de référence |
| `references/tickets.md` | Forme d’un ticket, rédaction du problème en clair, vérifications, contrôle |
| `references/recette.md` | Le parcours de recette et le sens de chaque état |
| `references/rapports.md` | Le rapport de suivi par site : contenu, taux, limites |
| `references/publication.md` | Publier le site, partager le suivi, sécurité et données personnelles |
