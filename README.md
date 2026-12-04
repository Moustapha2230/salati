# صلاتي · Salati

**Démo en ligne :** https://moustapha2230.github.io/salati/

Application de prière (PWA) en Angular 19, à l'identité visuelle arabesque inspirée de la Mauritanie : les maisons peintes de **Oualata**, les ksour de **Chinguetti** et **Ouadane**, les portes en bois d'acacia et le cuir artisanal maure.

| Ouverture | Accueil | Arabe · nuit | Qibla | Tasbih |
|---|---|---|---|---|
| ![](docs/captures/splash-scene.png) | ![](docs/captures/accueil-mobile.png) | ![](docs/captures/accueil-ar-nuit.png) | ![](docs/captures/qibla.png) | ![](docs/captures/tasbih.png) |

![Accueil sur ordinateur](docs/captures/accueil-bureau.png)

## Lancer le projet

```bash
npm install
npm start            # http://localhost:4200 (service worker désactivé en développement)
npm run build        # build de production dans dist/salati/browser
npm run serve:pwa    # build + serveur local pour tester l'installation et le hors-ligne
npm test             # tests unitaires (Karma + Jasmine, Chrome headless)
npm run lint         # ESLint (angular-eslint)
npm run format       # Prettier
npm run verifier     # format + lint + tests + build
```

**Horaires : API REST AlAdhan** (`https://api.aladhan.com/v1/timings`, gratuite et sans clé). La méthode de calcul, l'école (Asr) et les ajustements choisis sont envoyés à l'API, et l'accueil affiche la source utilisée. Sans Internet, l'application bascule automatiquement sur un calcul local (librairie `adhan`) et continue de fonctionner. La Qibla, le calendrier du mois et le Ramadan sont calculés sur l'appareil. La recherche mondiale de villes utilise l'API gratuite Open-Meteo.

## Fonctionnalités

- **Écran d'ouverture** : animation SVG du ksar (ciel, lune, maisons qui s'élèvent, minaret de Chinguetti, 5 œufs d'autruche), puis porte en acacia qui se ferme et s'ouvre sur l'accueil. Version longue à la première ouverture, version courte (1 s) ensuite, simple fondu si « réduire les animations » est activé, bouton « Passer ».
- **/accueil** : ville, dates grégorienne et hégirienne, prochaine prière en grand (Amiri), compte à rebours à la seconde, horloge en niche, 6 horaires avec la prière en cours en indigo.
- **/qibla** : boussole en rosace (capteur d'orientation, iOS compris) ; le pétale s'allume quand on est aligné à ±5°. Message de repli sans capteur.
- **/coran** : style « manuscrit de Chinguetti », 3 sourates d'exemple (JSON local), traduction affichable, marque-page sauvegardé.
- **/tasbih** : grand bouton, 33 perles de cuir, objectif 33 ou 99, frise de triangles qui se remplit, vibration à chaque palier.
- **/adhkar** : invocations du matin et du soir dans des arches de niche, avec compteur de répétitions.
- **/calendrier** : horaires de tout le mois avec la date hégirienne, mois précédent / suivant, aujourd'hui surligné.
- **/ramadan** : Suhoor (Imsak = Fajr − 10 min), Iftar, compte à rebours, progression et durée du jeûne, dates estimées du Ramadan en cours ou du prochain.
- **/comparer** : horaires du jour de deux villes côte à côte, avec l'écart réel (fuseaux compris).
- **/a-propos** : présentation, sources, confidentialité.
- **/parametres** : 10 villes de Mauritanie, **recherche de n'importe quelle ville du monde**, **villes favorites**, géolocalisation, méthode de calcul (16 méthodes, dont UOIF France, Tunisie, Algérie, Maroc), Asr malékite par défaut, ajustements ±30 min, langue, thème, notifications, **son de l'adhan** (volume, prières concernées, écoute).
- **Partage** des horaires du jour depuis l'accueil (menu de partage du téléphone ou copie).
- Sur téléphone, les pages Calendrier, Ramadan, Comparer, Adhkar et À propos sont proposées dans « Aller plus loin » sur l'accueil ; sur ordinateur, elles sont dans la barre latérale.
- **Thèmes** : Oualata (défaut), Chinguetti (minimal), Nuit, et « selon la prière » (chaux à Fajr, ocre à Dhuhr, latérite à Asr et Maghrib, indigo à Isha).
- **FR / AR** avec RTL via `@angular/cdk/bidi`.
- **PWA** : installable, fonctionne hors ligne (les horaires sont calculés sur l'appareil avec la librairie `adhan`, sans réseau).

## Architecture

```
src/
  styles/            _tokens.scss (palette ksar + tokens sémantiques), _themes.scss, _typographie.scss
  app/
    core/            PrayerTimesService, LocationService, ThemeService, SettingsService,
                     NotificationService, AdhanService, PartageService, GeocodageService
                     (+ I18nService, ContenuService, SplashService)
                     calcul.ts : fonctions pures (horaires d'un jour, hégire, Ramadan) + tests
    shared/motifs/   frise-oualata, losange, rosace, arche-niche, bordure-cuir (SVG, aria-hidden)
    shared/ui/       carte, bouton, en-tete, barre-navigation, porte-acacia
    shared/ui/       … + recherche-ville
    features/        splash, accueil (+ horloge-niche), qibla, coran, tasbih, adhkar, calendrier,
                     ramadan, comparer, a-propos, parametres
public/
  data/              sourates.json, adhkar.json
  audio/             adhan.mp3 (Wikimedia Commons, domaine public)
  icons/             icônes SVG de l'application
```

- Composants standalone, `OnPush` partout, signals, nouveau control flow `@if` / `@for` / `@switch`.
- Toutes les pages en lazy loading.
- Les thèmes ne changent que des variables CSS, via une seule classe sur `<body>`.
- Réglages, marque-page et compteur du tasbih sauvegardés en `localStorage`.
- Aucune image raster : décors en SVG et en CSS, icônes en SVG.

## Accessibilité

- Contrastes WCAG AA vérifiés pour chaque thème (valeurs notées dans `_tokens.scss` et `_themes.scss`).
- SVG décoratifs en `aria-hidden="true"` ; icônes de navigation accompagnées de leur libellé.
- Navigation au clavier, lien d'évitement, `aria-current` sur la page et sur la prière en cours.
- Mise en page vérifiée en LTR et en RTL.
- Les animations respectent `prefers-reduced-motion`.

## Limites connues

- **Dates du Ramadan** : elles suivent le calendrier Umm al-Qura ; le début réel dépend de l'observation du croissant.
- **Son de l'adhan** : le navigateur exige un clic avant de jouer un son ; si le son est bloqué, l'accueil affiche un bouton « Activer le son ».
- **Notifications** : elles fonctionnent tant que l'application est ouverte, même en arrière-plan. Une application complètement fermée ne peut pas être réveillée sans serveur de notifications push.
- **Icônes PWA en SVG** : Chrome, Edge et Android les acceptent. iOS demande une icône PNG pour l'écran d'accueil.
- **Coran** : il s'agit de données d'exemple (lecture Hafs). La traduction donne le sens du texte.
- **Polices** : elles sont chargées depuis Google Fonts au premier lancement, puis mises en cache par le service worker.

## Auteurs

Projet réalisé en binôme dans le cadre du cours Angular. Développement : **Mohamed El Moustapha Mohamed El Maouloud** — [Portfolio](https://moustapha2230.github.io) · [LinkedIn](https://www.linkedin.com/in/mohamed-el-moustapha-mohamed-el-maouloud)
