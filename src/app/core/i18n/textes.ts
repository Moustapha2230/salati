import { Ecole, MethodeCalcul, Theme } from '../models';

/**
 * Tous les textes de l'interface, en français et en arabe.
 * Le type « Textes » est déduit du français : si une clé manque en arabe,
 * la compilation échoue (impossible d'oublier une traduction).
 */
const FR = {
  appNom: 'صلاتي',
  appNomLatin: 'Salati',
  appSousTitre: 'Les cinq prières, au rythme du ksar',

  // Navigation
  navPrieres: 'Prières',
  navQibla: 'Qibla',
  navCoran: 'Coran',
  navTasbih: 'Tasbih',
  navAdhkar: 'Adhkar',
  navParametres: 'Paramètres',
  menuPrincipal: 'Navigation principale',
  allerAuContenu: 'Aller au contenu',

  // Écran d'ouverture
  passer: 'Passer',
  chargementApp: 'Ouverture de l’application',

  // Accueil
  prochainePriere: 'Prochaine prière',
  dans: 'dans',
  demain: 'demain',
  enCours: 'En cours',
  horairesDuJour: 'Horaires du jour',
  laJournee: 'La journée de prière',
  horlogeAria: (prochaine: string, pourcentage: number): string =>
    `Avancement de la journée entre Fajr et Isha : ${pourcentage} %. Prochaine prière : ${prochaine}.`,
  heureLocale: 'Heure locale',
  changerVille: 'Changer de ville',
  adhkarLien: 'Adhkar du matin et du soir',
  tempsRestantAria: (priere: string, temps: string): string => `${priere} dans ${temps}`,

  // Qibla
  qiblaTitre: 'Direction de la Qibla',
  qiblaSousTitre: 'La Kaaba, à La Mecque',
  angle: 'Angle',
  depuisNord: 'depuis le nord, dans le sens des aiguilles d’une montre',
  distance: 'Distance jusqu’à La Mecque',
  activerBoussole: 'Activer la boussole',
  aligne: 'Vous êtes face à la Qibla',
  tourner: 'Tournez lentement jusqu’à ce que le pétale s’allume',
  capteurIndisponible: (angle: number): string =>
    `Boussole indisponible sur cet appareil. Repérez le nord, puis tournez-vous de ${angle}° vers l’est (sens des aiguilles d’une montre).`,
  capteurRefuse: 'L’accès à la boussole a été refusé.',
  cap: 'Cap du téléphone',
  nord: 'N',

  // Coran
  coranTitre: 'Le Coran',
  coranSousTitre: 'Lecture dans le style des manuscrits de Chinguetti',
  sourates: 'Sourates',
  nbVersets: (n: number): string => `${n} versets`,
  mecquoise: 'Mecquoise',
  medinoise: 'Médinoise',
  reprendre: 'Reprendre la lecture',
  marquePage: 'Marque-page',
  placerMarque: (n: number): string => `Placer le marque-page au verset ${n}`,
  marqueIci: 'Marque-page ici',
  afficherTraduction: 'Afficher la traduction',
  retourSourates: 'Toutes les sourates',
  noteCoran:
    'Données d’exemple : trois sourates courtes (lecture Hafs). La traduction donne le sens, elle ne remplace pas le texte arabe.',
  souratePrecedente: 'Sourate précédente',
  sourateSuivante: 'Sourate suivante',

  // Tasbih
  tasbihTitre: 'Tasbih',
  tasbihSousTitre: 'Le chapelet, perle après perle',
  compter: 'Compter',
  objectif: 'Objectif',
  tours: (n: number): string => `${n} tour${n > 1 ? 's' : ''} complété${n > 1 ? 's' : ''}`,
  reinitialiser: 'Remettre à zéro',
  compteurAria: (n: number, total: number): string => `${n} sur ${total}`,
  vibrationInfo: 'Le téléphone vibre légèrement à chaque palier de 33.',

  // Adhkar
  adhkarTitre: 'Adhkar',
  adhkarSousTitre: 'Invocations du matin et du soir',
  matin: 'Matin',
  soir: 'Soir',
  restant: (n: number): string => `encore ${n}`,
  termine: 'Terminé',
  toucherPourCompter: 'Touchez le compteur rond après chaque répétition.',
  repetitions: (n: number): string => `${n} fois`,

  // Paramètres
  parametresTitre: 'Paramètres',
  parametresSousTitre: 'Enregistrés sur cet appareil',
  ville: 'Ville',
  geolocaliser: 'Utiliser ma position',
  geolocalisation: 'Localisation…',
  maPosition: 'Ma position',
  positionActive: 'Position GPS utilisée',
  geoErreur: 'Position indisponible : choisissez une ville dans la liste.',
  calcul: 'Calcul des horaires',
  methode: 'Méthode de calcul',
  ecole: 'Heure de Asr',
  ajustements: 'Ajustements manuels (minutes)',
  ajustementsAide: 'Pour s’aligner sur la mosquée du quartier.',
  moins: (priere: string): string => `Retirer une minute à ${priere}`,
  plus: (priere: string): string => `Ajouter une minute à ${priere}`,
  apparence: 'Apparence',
  langue: 'Langue',
  theme: 'Thème',
  notifications: 'Notifications d’adhan',
  notifActiver: 'Prévenir à l’heure de chaque prière',
  notifRefusee: 'Notifications bloquées par le navigateur. Autorisez-les dans les réglages du site.',
  notifIndisponible: 'Ce navigateur ne gère pas les notifications.',
  notifLimite: 'Les notifications fonctionnent tant que l’application est ouverte (même en arrière-plan).',
  notifTitre: (priere: string): string => `C’est l’heure de ${priere}`,
  notifCorps: (ville: string): string => `Heure de la prière à ${ville}`,

  // Navigation (suite)
  navCalendrier: 'Calendrier',
  navRamadan: 'Ramadan',
  navComparer: 'Comparer',
  navAPropos: 'À propos',
  plusTitre: 'Aller plus loin',

  // Partage
  partager: 'Partager',
  partageTitre: 'Horaires de prière',
  partageOk: 'Horaires partagés',
  partageCopie: 'Horaires copiés dans le presse-papiers',
  partageErreur: 'Impossible de partager sur cet appareil.',

  // Son de l'adhan
  adhanSon: 'Son de l’adhan',
  adhanSonActiver: 'Jouer l’adhan à l’heure de la prière',
  adhanVolume: 'Volume',
  adhanPrieres: 'Prières concernées',
  ecouter: 'Écouter',
  arreter: 'Arrêter',
  adhanEnCours: 'L’adhan est en cours',
  sonBloque: 'Le navigateur a bloqué le son de l’adhan.',
  activerSon: 'Activer le son',
  adhanAide: 'Comme les notifications, le son ne retentit que si l’application est ouverte.',

  // Recherche de ville et favoris
  rechercheVille: 'Chercher une ville dans le monde',
  rechercher: 'Rechercher',
  sourceApi: (methode: string) => `Horaires : API AlAdhan · ${methode}`,
  sourceChargement: 'Horaires : interrogation de l’API AlAdhan…',
  sourceLocale: 'Horaires : calcul local (API AlAdhan injoignable)',
  coordonnees: (lat: string, lon: string) => `Lat. ${lat} · Long. ${lon}`,
  rechercheAide: 'Tapez au moins 2 lettres. Seule la recherche a besoin d’Internet.',
  rechercheEnCours: 'Recherche…',
  rechercheAucun: 'Aucune ville trouvée.',
  rechercheHorsLigne:
    'Hors ligne : la recherche mondiale a besoin d’Internet. Les villes de la liste et les favoris restent disponibles.',
  rechercheErreur: 'La recherche a échoué. Réessayez dans un instant.',
  resultats: (n: number): string => `${n} ville${n > 1 ? 's' : ''} trouvée${n > 1 ? 's' : ''}`,
  villesMauritanie: 'Villes de Mauritanie',
  favoris: 'Villes favorites',
  favorisVide: 'Aucune favorite pour l’instant : ajoutez la ville choisie avec l’étoile.',
  ajouterFavori: 'Ajouter aux favoris',
  retirerFavori: (ville: string): string => `Retirer ${ville} des favoris`,
  choisirFavori: (ville: string): string => `Utiliser ${ville}`,
  villeChoisie: 'Ville utilisée',

  // Calendrier
  calendrierTitre: 'Calendrier du mois',
  moisPrecedent: 'Mois précédent',
  moisSuivant: 'Mois suivant',
  moisActuel: 'Revenir au mois actuel',
  colDate: 'Date',
  colHegire: 'Hégire',
  aujourdhui: 'Aujourd’hui',
  calendrierAide: 'Calculé sur l’appareil avec vos réglages (méthode, école, ajustements).',

  // Ramadan
  ramadanTitre: 'Ramadan',
  ramadanMoubarak: 'Ramadan moubarak !',
  ramadanJour: (n: number): string => `${n}e jour du Ramadan`,
  ramadanDans: (n: number, date: string): string =>
    `Le prochain Ramadan commence dans ${n} jour${n > 1 ? 's' : ''}, le ${date} (date estimée).`,
  ramadanPeriode: (debut: string, fin: string): string => `Du ${debut} au ${fin} (dates estimées)`,
  suhoor: 'Suhoor (fin à l’Imsak)',
  iftar: 'Iftar (Maghrib)',
  finSuhoorDans: 'Fin du Suhoor dans',
  iftarDans: 'Iftar dans',
  jeuneEcoule: 'du jeûne écoulé',
  dureeJeune: 'Durée du jeûne',
  ramadanAide:
    'Imsak = 10 minutes avant Fajr. Les dates suivent le calendrier Umm al-Qura : le début réel dépend de l’observation du croissant.',

  // Comparer
  comparerTitre: 'Comparer deux villes',
  comparerSousTitre: 'Horaires d’aujourd’hui, côte à côte',
  villeA: 'Première ville',
  villeB: 'Deuxième ville',
  inverser: 'Inverser les deux villes',
  ecart: 'Écart',
  ecartAide: 'L’écart est le temps réel entre les deux prières (fuseaux horaires compris).',
  memeMoment: 'même moment',
  ecartMinutes: (n: number): string => {
    const signe = n > 0 ? '+' : '−';
    const a = Math.abs(n);
    return a >= 60 ? `${signe}${Math.floor(a / 60)} h ${String(a % 60).padStart(2, '0')}` : `${signe}${a} min`;
  },
  autreVille: 'Autre ville (recherche)…',

  // À propos
  aproposTitre: 'À propos',
  aproposSousTitre: 'Salati, application de prière',
  aproposTexte:
    'Salati affiche les horaires des cinq prières, le calendrier du mois, les horaires du Ramadan, la direction de la Qibla, le Coran, le tasbih et les adhkar. Les horaires sont calculés sur votre appareil : l’application fonctionne sans Internet et ne demande aucune clé d’API.',
  fonctionsTitre: 'Ce que fait l’application',
  fonctions: [
    'Horaires du jour, prochaine prière et compte à rebours',
    'Calendrier du mois avec les dates hégiriennes',
    'Page Ramadan : Suhoor, Iftar, durée du jeûne',
    'Comparaison des horaires de deux villes',
    'Recherche de n’importe quelle ville et villes favorites',
    'Notifications et son de l’adhan',
    'Partage des horaires (WhatsApp, SMS…)',
    'Qibla, Coran, tasbih et adhkar',
    'Français et arabe, quatre thèmes, installable et hors ligne'
  ],
  sourcesTitre: 'Sources',
  sourceAdhan: 'Librairie adhan (calcul astronomique des horaires et de la Qibla)',
  sourceGeocodage: 'Open-Meteo Geocoding (recherche de villes, sans clé)',
  sourceAudio: 'Beautiful adhan, Wikimedia Commons (domaine public, CC0)',
  confidentialite:
    'Vos réglages restent sur cet appareil. Seul le texte tapé dans la recherche de ville est envoyé à Open-Meteo.',

  // Commun
  chargement: 'Chargement…',
  erreurChargement: 'Impossible de charger les données.',
  reessayer: 'Réessayer',

  // Listes de choix
  methodes: {
    MuslimWorldLeague: 'Ligue islamique mondiale',
    Egyptian: 'Autorité égyptienne',
    Karachi: 'Université de Karachi',
    UmmAlQura: 'Umm al-Qura (La Mecque)',
    Dubai: 'Dubaï',
    Qatar: 'Qatar',
    Kuwait: 'Koweït',
    MoonsightingCommittee: 'Moonsighting Committee',
    NorthAmerica: 'ISNA (Amérique du Nord)',
    Turkey: 'Diyanet (Turquie)',
    Tehran: 'Téhéran',
    Singapore: 'Singapour',
    France: 'UOIF (France)',
    Tunisie: 'Tunisie',
    Algerie: 'Algérie',
    Maroc: 'Maroc'
  } satisfies Record<MethodeCalcul, string>,
  ecoles: {
    malikite: 'Malékite : ombre égale à l’objet (aussi chaféite, hanbalite)',
    hanafite: 'Hanafite : ombre double de l’objet'
  } satisfies Record<Ecole, string>,
  themes: {
    oualata: 'Oualata : chaleureux, frises rouges et blanches',
    chinguetti: 'Chinguetti : minimal, pierre',
    nuit: 'Nuit : bois d’acacia et indigo',
    priere: 'Selon la prière : la couleur suit la journée'
  } satisfies Record<Theme, string>
};

export type Textes = typeof FR;

const AR: Textes = {
  appNom: 'صلاتي',
  appNomLatin: 'صلاتي',
  appSousTitre: 'الصلوات الخمس على إيقاع القصر',

  navPrieres: 'الصلاة',
  navQibla: 'القبلة',
  navCoran: 'القرآن',
  navTasbih: 'التسبيح',
  navAdhkar: 'الأذكار',
  navParametres: 'الإعدادات',
  menuPrincipal: 'التنقل الرئيسي',
  allerAuContenu: 'انتقل إلى المحتوى',

  passer: 'تخطَّ',
  chargementApp: 'جارٍ فتح التطبيق',

  prochainePriere: 'الصلاة القادمة',
  dans: 'بعد',
  demain: 'غدًا',
  enCours: 'الآن',
  horairesDuJour: 'مواقيت اليوم',
  laJournee: 'يوم الصلاة',
  horlogeAria: (prochaine: string, pourcentage: number): string =>
    `تقدّم اليوم بين الفجر والعشاء: ${pourcentage}٪. الصلاة القادمة: ${prochaine}.`,
  heureLocale: 'الوقت المحلي',
  changerVille: 'تغيير المدينة',
  adhkarLien: 'أذكار الصباح والمساء',
  tempsRestantAria: (priere: string, temps: string): string => `${priere} بعد ${temps}`,

  qiblaTitre: 'اتجاه القبلة',
  qiblaSousTitre: 'الكعبة المشرفة بمكة المكرمة',
  angle: 'الزاوية',
  depuisNord: 'من الشمال باتجاه عقارب الساعة',
  distance: 'المسافة إلى مكة المكرمة',
  activerBoussole: 'تفعيل البوصلة',
  aligne: 'أنت في اتجاه القبلة',
  tourner: 'استدر ببطء حتى تضيء البتلة',
  capteurIndisponible: (angle: number): string =>
    `البوصلة غير متوفرة على هذا الجهاز. حدّد الشمال ثم استدر ${angle}° نحو الشرق (باتجاه عقارب الساعة).`,
  capteurRefuse: 'تم رفض الوصول إلى البوصلة.',
  cap: 'اتجاه الهاتف',
  nord: 'ش',

  coranTitre: 'القرآن الكريم',
  coranSousTitre: 'قراءة على طريقة مخطوطات شنقيط',
  sourates: 'السور',
  nbVersets: (n: number): string => `${n} آيات`,
  mecquoise: 'مكية',
  medinoise: 'مدنية',
  reprendre: 'متابعة القراءة',
  marquePage: 'العلامة',
  placerMarque: (n: number): string => `ضع العلامة عند الآية ${n}`,
  marqueIci: 'العلامة هنا',
  afficherTraduction: 'إظهار الترجمة الفرنسية',
  retourSourates: 'كل السور',
  noteCoran: 'بيانات تجريبية: ثلاث سور قصيرة (رواية حفص). الترجمة لبيان المعنى ولا تُغني عن النص العربي.',
  souratePrecedente: 'السورة السابقة',
  sourateSuivante: 'السورة التالية',

  tasbihTitre: 'التسبيح',
  tasbihSousTitre: 'السبحة، حبةً بعد حبة',
  compter: 'سبّح',
  objectif: 'العدد',
  tours: (n: number): string => `${n} دورة مكتملة`,
  reinitialiser: 'إعادة إلى الصفر',
  compteurAria: (n: number, total: number): string => `${n} من ${total}`,
  vibrationInfo: 'يهتز الهاتف قليلًا عند كل 33.',

  adhkarTitre: 'الأذكار',
  adhkarSousTitre: 'أذكار الصباح والمساء',
  matin: 'الصباح',
  soir: 'المساء',
  restant: (n: number): string => `بقي ${n}`,
  termine: 'تمّ',
  toucherPourCompter: 'المس العدّاد بعد كل مرة.',
  repetitions: (n: number): string => `${n} مرات`,

  parametresTitre: 'الإعدادات',
  parametresSousTitre: 'محفوظة على هذا الجهاز',
  ville: 'المدينة',
  geolocaliser: 'استخدام موقعي',
  geolocalisation: 'جارٍ تحديد الموقع…',
  maPosition: 'موقعي',
  positionActive: 'يُستخدم موقع GPS',
  geoErreur: 'الموقع غير متاح: اختر مدينة من القائمة.',
  calcul: 'حساب المواقيت',
  methode: 'طريقة الحساب',
  ecole: 'وقت العصر',
  ajustements: 'تعديل يدوي (بالدقائق)',
  ajustementsAide: 'لمطابقة مسجد الحي.',
  moins: (priere: string): string => `إنقاص دقيقة من ${priere}`,
  plus: (priere: string): string => `إضافة دقيقة إلى ${priere}`,
  apparence: 'المظهر',
  langue: 'اللغة',
  theme: 'السمة',
  notifications: 'تنبيهات الأذان',
  notifActiver: 'التنبيه عند دخول وقت كل صلاة',
  notifRefusee: 'التنبيهات محظورة في المتصفح. اسمح بها من إعدادات الموقع.',
  notifIndisponible: 'هذا المتصفح لا يدعم التنبيهات.',
  notifLimite: 'تعمل التنبيهات ما دام التطبيق مفتوحًا (ولو في الخلفية).',
  notifTitre: (priere: string): string => `حان وقت صلاة ${priere}`,
  notifCorps: (ville: string): string => `وقت الصلاة في ${ville}`,

  navCalendrier: 'التقويم',
  navRamadan: 'رمضان',
  navComparer: 'المقارنة',
  navAPropos: 'حول التطبيق',
  plusTitre: 'المزيد',

  partager: 'مشاركة',
  partageTitre: 'مواقيت الصلاة',
  partageOk: 'تمت مشاركة المواقيت',
  partageCopie: 'تم نسخ المواقيت',
  partageErreur: 'تعذّرت المشاركة على هذا الجهاز.',

  adhanSon: 'صوت الأذان',
  adhanSonActiver: 'تشغيل الأذان عند دخول وقت الصلاة',
  adhanVolume: 'مستوى الصوت',
  adhanPrieres: 'الصلوات المعنية',
  ecouter: 'استماع',
  arreter: 'إيقاف',
  adhanEnCours: 'الأذان قيد التشغيل',
  sonBloque: 'منع المتصفح تشغيل صوت الأذان.',
  activerSon: 'تفعيل الصوت',
  adhanAide: 'كالتنبيهات، لا يُسمع الأذان إلا والتطبيق مفتوح.',

  rechercheVille: 'البحث عن مدينة في العالم',
  rechercher: 'بحث',
  sourceApi: (methode: string) => `المواقيت: واجهة AlAdhan · ${methode}`,
  sourceChargement: 'المواقيت: جارٍ الاتصال بواجهة AlAdhan…',
  sourceLocale: 'المواقيت: حساب محلي (تعذّر الاتصال بـ AlAdhan)',
  coordonnees: (lat: string, lon: string) => `خط العرض ${lat} · خط الطول ${lon}`,
  rechercheAide: 'اكتب حرفين على الأقل. البحث وحده يحتاج إلى الإنترنت.',
  rechercheEnCours: 'جارٍ البحث…',
  rechercheAucun: 'لم يُعثر على أي مدينة.',
  rechercheHorsLigne: 'لا يوجد اتصال: البحث العالمي يحتاج إلى الإنترنت. مدن القائمة والمفضلة متاحة دائمًا.',
  rechercheErreur: 'فشل البحث. أعد المحاولة بعد قليل.',
  resultats: (n: number): string => `${n} نتيجة`,
  villesMauritanie: 'مدن موريتانيا',
  favoris: 'المدن المفضلة',
  favorisVide: 'لا توجد مدن مفضلة بعد: أضف المدينة المختارة بالنجمة.',
  ajouterFavori: 'إضافة إلى المفضلة',
  retirerFavori: (ville: string): string => `إزالة ${ville} من المفضلة`,
  choisirFavori: (ville: string): string => `استخدام ${ville}`,
  villeChoisie: 'المدينة المستخدمة',

  calendrierTitre: 'تقويم الشهر',
  moisPrecedent: 'الشهر السابق',
  moisSuivant: 'الشهر التالي',
  moisActuel: 'العودة إلى الشهر الحالي',
  colDate: 'التاريخ',
  colHegire: 'الهجري',
  aujourdhui: 'اليوم',
  calendrierAide: 'محسوب على الجهاز وفق إعداداتك (الطريقة، المذهب، التعديلات).',

  ramadanTitre: 'رمضان',
  ramadanMoubarak: 'رمضان مبارك!',
  ramadanJour: (n: number): string => `اليوم ${n} من رمضان`,
  ramadanDans: (n: number, date: string): string => `يبدأ رمضان القادم بعد ${n} يومًا، في ${date} (تاريخ تقديري).`,
  ramadanPeriode: (debut: string, fin: string): string => `من ${debut} إلى ${fin} (تواريخ تقديرية)`,
  suhoor: 'السحور (ينتهي عند الإمساك)',
  iftar: 'الإفطار (المغرب)',
  finSuhoorDans: 'ينتهي السحور بعد',
  iftarDans: 'الإفطار بعد',
  jeuneEcoule: 'من الصيام انقضى',
  dureeJeune: 'مدة الصيام',
  ramadanAide: 'الإمساك = 10 دقائق قبل الفجر. التواريخ وفق تقويم أم القرى، وبداية الشهر الفعلية مرتبطة برؤية الهلال.',

  comparerTitre: 'مقارنة مدينتين',
  comparerSousTitre: 'مواقيت اليوم جنبًا إلى جنب',
  villeA: 'المدينة الأولى',
  villeB: 'المدينة الثانية',
  inverser: 'تبديل المدينتين',
  ecart: 'الفارق',
  ecartAide: 'الفارق هو الوقت الحقيقي بين الصلاتين (مع احتساب فارق التوقيت).',
  memeMoment: 'في الوقت نفسه',
  ecartMinutes: (n: number): string => {
    const signe = n > 0 ? '+' : '−';
    const a = Math.abs(n);
    return a >= 60 ? `${signe}${Math.floor(a / 60)} س ${String(a % 60).padStart(2, '0')}` : `${signe}${a} د`;
  },
  autreVille: 'مدينة أخرى (بحث)…',

  aproposTitre: 'حول التطبيق',
  aproposSousTitre: 'صلاتي، تطبيق للصلاة',
  aproposTexte:
    'يعرض «صلاتي» مواقيت الصلوات الخمس وتقويم الشهر ومواقيت رمضان واتجاه القبلة والقرآن والتسبيح والأذكار. تُحسب المواقيت على جهازك: يعمل التطبيق دون إنترنت ولا يحتاج إلى أي مفتاح API.',
  fonctionsTitre: 'ماذا يقدّم التطبيق',
  fonctions: [
    'مواقيت اليوم والصلاة القادمة والعدّ التنازلي',
    'تقويم الشهر مع التاريخ الهجري',
    'صفحة رمضان: السحور والإفطار ومدة الصيام',
    'مقارنة مواقيت مدينتين',
    'البحث عن أي مدينة والمدن المفضلة',
    'التنبيهات وصوت الأذان',
    'مشاركة المواقيت (واتساب، رسائل…)',
    'القبلة والقرآن والتسبيح والأذكار',
    'الفرنسية والعربية، أربع سمات، قابل للتثبيت ويعمل دون اتصال'
  ],
  sourcesTitre: 'المصادر',
  sourceAdhan: 'مكتبة adhan (الحساب الفلكي للمواقيت والقبلة)',
  sourceGeocodage: 'Open-Meteo Geocoding (البحث عن المدن، دون مفتاح)',
  sourceAudio: 'Beautiful adhan، ويكيميديا كومنز (ملكية عامة CC0)',
  confidentialite: 'تبقى إعداداتك على هذا الجهاز. لا يُرسل إلى Open-Meteo إلا النص المكتوب في البحث عن المدينة.',

  chargement: 'جارٍ التحميل…',
  erreurChargement: 'تعذّر تحميل البيانات.',
  reessayer: 'إعادة المحاولة',

  methodes: {
    MuslimWorldLeague: 'رابطة العالم الإسلامي',
    Egyptian: 'الهيئة المصرية العامة للمساحة',
    Karachi: 'جامعة العلوم الإسلامية بكراتشي',
    UmmAlQura: 'أم القرى (مكة المكرمة)',
    Dubai: 'دبي',
    Qatar: 'قطر',
    Kuwait: 'الكويت',
    MoonsightingCommittee: 'لجنة رؤية الهلال',
    NorthAmerica: 'الجمعية الإسلامية لأمريكا الشمالية',
    Turkey: 'رئاسة الشؤون الدينية التركية',
    Tehran: 'طهران',
    Singapore: 'سنغافورة',
    France: 'اتحاد المنظمات الإسلامية بفرنسا',
    Tunisie: 'تونس',
    Algerie: 'الجزائر',
    Maroc: 'المغرب'
  },
  ecoles: {
    malikite: 'المالكي: ظل الشيء مثله (وكذلك الشافعي والحنبلي)',
    hanafite: 'الحنفي: ظل الشيء مثليه'
  },
  themes: {
    oualata: 'ولاتة: دافئ، زخارف حمراء وبيضاء',
    chinguetti: 'شنقيط: بسيط، لون الحجر',
    nuit: 'الليل: خشب الطلح والنيلي',
    priere: 'حسب الصلاة: يتبدّل اللون مع اليوم'
  }
};

export const TEXTES: Record<'fr' | 'ar', Textes> = { fr: FR, ar: AR };
