# Portfolio de Mohamed Nennouche

Site personnel de recherche : statique, bilingue (FR/EN), accessible (WCAG 2.2 AA) et optimisé pour le SEO. Il est construit avec [Astro](https://astro.build) et déployé sur GitHub Pages par GitHub Actions.

- **Contenu** : fichiers Markdown/YAML dans `src/content/` et `src/data/`. Le guide de saisie est dans [CONTRIBUTING.md](CONTRIBUTING.md).
- **Publications** : récupérées automatiquement par DOI (doi.org/CrossRef) et sur HAL (idHAL), puis rafraîchies chaque semaine.
- **CV** : sources LaTeX dans `cv/`, compilées en PDF avec Tectonic à chaque déploiement.
- **Design** : thème « eau profonde » sombre ou clair, fond animé interactif (canvas) désactivé si `prefers-reduced-motion`.

## Mise en ligne (une seule fois)

1. Sur GitHub, créez un dépôt public nommé **`MohamedNennouche.github.io`**, sans README.
2. Dans ce dossier :
   ```bash
   git remote add origin https://github.com/MohamedNennouche/MohamedNennouche.github.io.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
4. Suivez le déploiement dans l’onglet **Actions**. Le site est ensuite en ligne sur https://mohamednennouche.github.io.
5. (Recommandé) Déclarez le site dans [Google Search Console](https://search.google.com/search-console) et soumettez `https://mohamednennouche.github.io/sitemap-index.xml`.

### Domaine personnel (plus tard)

Ajoutez un fichier `public/CNAME` contenant le domaine (ex. `nennouche.fr`), remplacez `site` dans `astro.config.mjs` et l’URL du sitemap dans `public/robots.txt`, puis configurez le DNS comme indiqué dans Settings → Pages.

## Développement local

```bash
npm install
npm run dev
```

Toutes les commandes sont listées dans [CONTRIBUTING.md](CONTRIBUTING.md#commandes-utiles).

## Structure

```
cv/                    sources LaTeX du CV (FR, EN)
scripts/               build-cv.mjs, fetch-publications.mjs (+ tests)
src/content/           actualités, activités, expérience, formation, présentation, recherche
src/data/              site.yaml, publications.yaml (+ .json généré), courses.yaml
src/i18n/ui.ts         libellés FR/EN et routes
src/views/             pages (partagées FR/EN) ; src/pages/ ne fait que les instancier
src/scripts/           fond animé
.github/workflows/     CI/CD (tests, CV, publications, build, Lighthouse, déploiement)
```