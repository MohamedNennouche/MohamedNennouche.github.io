# Mettre à jour le site

Tout le contenu se modifie dans des fichiers texte. À chaque `git push` sur `main`, GitHub Actions reconstruit et redéploie le site (2 à 3 minutes). Si un fichier est mal rempli, le déploiement s’arrête et l’onglet **Actions** de GitHub affiche le fichier et le champ en cause : le site en ligne n’est pas touché.

Règles communes :

- **Texte bilingue.** Un champ texte peut être une simple chaîne (identique en FR et en EN) ou un couple :
  ```yaml
  title:
    fr: Titre en français
    en: Title in English   # facultatif : sans lui, le français est affiché sur le site anglais
  ```
- **Dates** : `2026-03-15` ou `2026-03` (mois seul).
- **Fichiers ignorés** : tout fichier dont le nom commence par `_` (les modèles `_exemple.md`).
- **YAML** : si une valeur contient `: ` (deux-points suivi d’un espace) ou commence par un caractère spécial, mettez-la entre guillemets `"…"`.

## Où se trouve quoi

| Je veux…                                   | Fichier(s)                                     |
| ------------------------------------------ | ---------------------------------------------- |
| changer mon titre, mes emails, mes liens   | `src/data/site.yaml`                           |
| ajouter une publication                    | `src/data/publications.yaml`                   |
| ajouter une actualité                      | `src/content/news/AAAA-MM-JJ-sujet.fr.md` (+ `.en.md`) |
| ajouter une activité (séminaire, etc.)     | `src/content/activities/AAAA-MM-sujet.md`      |
| ajouter un cours réalisé                   | `src/data/courses.yaml`                        |
| ajouter une expérience                     | `src/content/experience/AAAA-sujet.md`         |
| ajouter un diplôme                         | `src/content/education/AAAA-sujet.md`          |
| modifier la présentation (accueil)         | `src/content/profile/fr.md` et `en.md`         |
| modifier la page Recherche                 | `src/content/research/fr.md` et `en.md`        |
| modifier le CV PDF                         | `cv/CV-Mohamed-Nennouche-FR.tex` et `-EN.tex`  |
| changer ma photo                           | remplacer `src/assets/photo.jpg` (carrée de préférence) |

## Publications : `src/data/publications.yaml`

Ajoutez seulement l’identifiant. Titre, auteurs, revue, volume, pages et date sont récupérés automatiquement :

```yaml
items:
  - doi: 10.1109/JPHOT.2026.3691676        # via doi.org (CrossRef, DataCite, arXiv)
  - hal: hal-05665330                      # publication HAL sans DOI
    status: submitted                      # facultatif : « Soumis »
    type: journal                          # facultatif : journal | conference | preprint | thesis | chapter | book | other
    venue: Proceedings of the IEEE         # facultatif : remplace la revue détectée
    note: Prix du meilleur article         # facultatif
```

Avec `idHAL: mohamed-nennouche`, **toute nouvelle publication déposée sur HAL apparaît seule** (rafraîchissement automatique chaque lundi). Les doublons DOI/HAL sont fusionnés. Pour masquer une entrée : `exclude: [hal-01234567]`.

Une publication de moins de 12 mois apparaît aussi automatiquement dans les **Actualités**.

Pour tester en local : `npm run publications` (met à jour `src/data/publications.json`, à committer).

## Actualités : `src/content/news/`

Un fichier par actualité et par langue : `2026-06-01-postdoc.fr.md` et, facultatif, `2026-06-01-postdoc.en.md`.

```markdown
---
title: Nouveau poste au LIS
date: 2026-06-01
link: https://exemple.org          # facultatif (bouton « En savoir plus »)
image: ./photo-evenement.jpg       # facultatif, image dans le même dossier
imageAlt: Description de l’image   # obligatoire si image
---

Texte libre en **Markdown**.
```

## Activités : `src/content/activities/`

```yaml
---
title:
  fr: Séminaire invité au laboratoire X
  en: Invited seminar at laboratory X
date: 2026-03-12
end: 2026-03-14                    # facultatif
tags: [seminaire-invite]           # un ou plusieurs tags, voir la liste ci-dessous
location: Marseille, France        # facultatif
summary:                           # facultatif
  fr: Résumé en une ou deux phrases.
  en: One or two sentence summary.
link: https://exemple.org          # facultatif
---
```

Tags disponibles : `seminaire-invite`, `conference`, `panel`, `webinaire`, `ecole-formation`, `mobilite`, `reseau-scientifique`, `relecture`, `vulgarisation`, `engagement-associatif`, `publication-acceptee`, `soutenance`, `distinction`, `autre`.
Pour en ajouter un : l’ajouter dans `src/lib/constants.ts` **et** son libellé FR/EN (`tag.mon-tag`) dans `src/i18n/ui.ts`.

## Cours réalisés : `src/data/courses.yaml`

Une entrée par cours, par type et par année universitaire. Les totaux d’heures (global, par année, par établissement) sont calculés automatiquement ; chaque établissement a son propre tableau.

```yaml
- title:
    fr: Physique des télécoms
    en: Telecommunications physics
  institution: Aix-Marseille Université – IUT R&T
  program:
    fr: BUT R&T – 2e année
    en: BUT Networks & Telecom – 2nd year
  type: cm            # cm | td | cmtd | tp | seminaire | formation | projet | encadrement
  year: 2024-2025     # ou une période cumulée : 2023-2026
  hours: 24           # facultatif, en heures équivalent TD (HeTD)
```

## Expérience : `src/content/experience/`

```yaml
---
role:
  fr: Chercheur post-doctoral
  en: Postdoctoral Researcher
org: Aix-Marseille Université – LIS (UMR 7020)
location: Marseille, France     # facultatif
start: 2026-06
end: 2027-05                    # absent = « présent »
teaching: false                 # true = affiché aussi dans « Responsabilités pédagogiques »
summary:
  fr: …
  en: …
tools: [Python, PyTorch]        # facultatif
---
```

## Formation : `src/content/education/`

```yaml
---
degree: { fr: Doctorat, en: Ph.D. }
field: { fr: Communications optiques, en: Optical communications }   # facultatif
institution: Centrale Méditerranée
location: Marseille, France
start: 2023-02
end: 2025-11
grade: 17/20             # facultatif
details: { fr: …, en: … }      # facultatif
highlight: { fr: …, en: … }    # facultatif (mis en valeur)
---
```

## CV LaTeX → PDF

- Modifiez `cv/CV-Mohamed-Nennouche-FR.tex` et `cv/CV-Mohamed-Nennouche-EN.tex`. Les PDF du site sont recompilés à chaque déploiement : **ne les ajoutez pas au dépôt**.
- Votre numéro de téléphone est dans `cv/private.tex`, un fichier **non versionné**. Il apparaît dans les PDF compilés en local, mais ni dans ceux du site (le fichier n’existe pas en CI) ni dans le dépôt public.
- Compilation locale : `npm run cv`. Il faut Tectonic, soit dans `.tools/` (non versionné), soit installé sur la machine. Sortie : `public/cv/`.
- Le CV web (page `/cv/`) est construit à partir des fichiers ci-dessus, pas du LaTeX : pensez à mettre à jour les deux.

## Commandes utiles

```bash
npm install          # une fois
npm run dev          # aperçu local avec rechargement : http://localhost:4321
npm run cv           # compile les CV LaTeX en PDF
npm run publications # rafraîchit les publications (DOI/HAL)
npm test             # tests du script de publications
npm run check        # vérifie les types et le format des contenus
npm run build        # construit le site dans dist/
npm run preview      # sert dist/ en local
```