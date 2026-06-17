// Programmatic Content Engine - Hérault (34) - Fenêtres
// Generates highly unique, localized, helpful content for each commune in the Hérault department.
// Uses a multi-dimensional sentence-level spintax matrix to avoid duplicate content penalties
// and provides rich technical details (E-E-A-T) optimized for local search queries.

import communes from '../data/communes.json';

export function spin(text: string, seed: string): string {
  let result = text;
  const spintaxTest = /{([^{}|]+\|[^{}]+)}/;
  const spintaxReplace = /{([^{}|]+\|[^{}]+)}/g;
  
  while (spintaxTest.test(result)) {
    result = result.replace(spintaxReplace, (match, choicesStr) => {
      if (['VILLE', 'CODE_POSTAL', 'PRIX_MIN', 'PRIX_MAX', 'VARIANTE_INTRO'].includes(choicesStr)) {
        return match;
      }
      const choices = choicesStr.split('|');
      let hash = 0;
      for (let i = 0; i < seed.length; i++) {
        hash = (hash * 34 + seed.charCodeAt(i)) | 0;
      }
      hash = hash + choicesStr.length;
      const index = Math.abs(hash) % choices.length;
      return choices[index];
    });
  }
  return result;
}

export interface Commune {
  nom: string;
  slug: string;
  codeInsee: string;
  codePostal: string;
  population: number;
  altitude: number;
  logements: number;
  logementsMaison: number;
  prixM2Moyen: number;
  menuisiersRGE: number;
  tauxRenovation: string;
  intercommunalite: string;
  canton: string;
  latitude?: number;
  longitude?: number;
  distanceMontpellier?: number;
  windExposure?: string;
  secteurSauvegarde?: boolean;
  profilCommune?: string;
  marcheImmobilier?: string;
  tauxMaisonLabel?: string;
}

export interface ExternalLink {
  label: string;
  url: string;
  description: string;
}

export interface GuideLink {
  href: string;
  label: string;
  desc: string;
}

export interface LocalContent {
  introParagraph: string;
  conseilAides: string;
  anecdotePatrimoine: string;
  marketDataText: string;
  faqItems: { question: string; answer: string }[];
  localAgencyName: string;
  externalLinks: ExternalLink[];
  expertTip: string;
  tableIntro: string;
  guideLinks: GuideLink[];
  savingsEstimate: string;
  lastUpdated: string;
  realEstateInsight: string;
  populationTierContent: string;
  windExposureContext: string;
  abfRegulations: string;
  sourcesCitation: string;
  poseSteps: { title: string; description: string }[];
  aluAdvantages: { title: string; description: string }[];
  rgeCertifications: { title: string; description: string }[];
  diagnosticEnergetique: string;
  calendrierRenovation: string;
  vitrageRecommendation: string;
  boisWhyChoose: string;
  boisHeritage: string;
  boisDepose: string;
}

export function getLocalAgency(slug: string): { name: string; detail: string } {
  const montpellierMetropoleSlugs = new Set([
    'montpellier', 'castelnau-le-lez', 'lattes', 'juvignac', 'saint-jean-de-vedas',
    'villeneuve-les-maguelone', 'saint-gely-du-fesc', 'perols', 'le-cres', 'grabels',
    'pignan', 'baillargues', 'fabregues', 'cournonterral', 'vendargues', 'jacou',
    'castries', 'prades-le-lez', 'clapiers', 'saint-georges-d-orques',
    'saint-clement-de-riviere', 'montarnaud', 'montferrier-sur-lez', 'cournonsec',
    'sussargues', 'vailhauques', 'murviel-les-montpellier', 'saussan', 'combaillaux'
  ]);

  if (montpellierMetropoleSlugs.has(slug)) {
    return {
      name: "l'ALEC de Montpellier Métropole",
      detail: "l'Agence Locale de l'Énergie et du Climat qui gère le guichet France Rénov' de la métropole héraultaise"
    };
  }
  if (slug === 'sete' || slug === 'frontignan' || slug === 'meze' || slug === 'marseillan' || slug === 'balaruc-les-bains') {
    return {
      name: "le guichet France Rénov' de Sète Agglopôle Méditerranée",
      detail: "le service d'accompagnement énergétique public pour le bassin de Thau et le littoral héraultais"
    };
  }
  return {
    name: "le guichet France Rénov' de l'Hérault",
    detail: "le service public départemental d'accompagnement pour l'amélioration de l'habitat et les subventions MaPrimeRénov'"
  };
}

export function getVariantIndex(slug: string, offset: number, maxVariants: number): number {
  let hash = 2166136261;
  hash = Math.imul(hash ^ offset, 16777619);
  hash = Math.imul(hash ^ (offset >>> 16), 2654435761);
  for (let i = 0; i < slug.length; i++) {
    hash = Math.imul(hash ^ slug.charCodeAt(i), 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  return (hash >>> 0) % maxVariants;
}

/** Select N unique items from an array using hash-based rotation */
function selectNFromPool<T>(pool: T[], slug: string, offset: number, count: number): T[] {
  const selected: T[] = [];
  const used = new Set<number>();
  const baseIdx = getVariantIndex(slug, offset, pool.length);
  let rotOffset = baseIdx;
  while (selected.length < count && used.size < pool.length) {
    const idx = rotOffset % pool.length;
    if (!used.has(idx)) {
      selected.push(pool[idx]);
      used.add(idx);
    }
    rotOffset++;
  }
  return selected;
}

export function getDynamicPrices(commune: Commune) {
  let priceFactor = 1.0;
  
  if (commune.population > 250000) priceFactor += 0.05; // Montpellier center premium
  else if (commune.population > 30000) priceFactor += 0.02; // Major cities (Béziers, Sète)
  
  if (commune.secteurSauvegarde) {
    priceFactor += 0.08; // ABF regulations (Montpellier center, wood mouldings, etc.)
  }
  
  if (commune.prixM2Moyen && commune.prixM2Moyen > 3200) {
    priceFactor += 0.03; // Premium residential zones (Castelnau-le-Lez, Lattes)
  } else if (commune.prixM2Moyen && commune.prixM2Moyen < 2200) {
    priceFactor -= 0.05; // Accessible Pic Saint-Loup / rural zones
  }
  
  priceFactor = Math.max(0.88, Math.min(1.20, priceFactor));

  return {
    pvcDouble: { min: Math.round(450 * priceFactor), max: Math.round(850 * priceFactor) },
    aluDouble: { min: Math.round(700 * priceFactor), max: Math.round(1350 * priceFactor) },
    boisDouble: { min: Math.round(550 * priceFactor), max: Math.round(1100 * priceFactor) },
    mixteDouble: { min: Math.round(900 * priceFactor), max: Math.round(1700 * priceFactor) },
    baieAlu: { min: Math.round(1700 * priceFactor), max: Math.round(3200 * priceFactor) },
    voletElec: { min: Math.round(380 * priceFactor), max: Math.round(800 * priceFactor) },
    velux: { min: Math.round(750 * priceFactor), max: Math.round(1500 * priceFactor) },
    priceFactor
  };
}

// ═══════════════════════════════════════════════════════════════
// ANECDOTE PATRIMOINE — Localized for Montpellier / Hérault
// ═══════════════════════════════════════════════════════════════

export function getAnecdotePatrimoine(slug: string, nom: string, commune: Commune): string {
  if (slug === 'montpellier') {
    return "Montpellier, avec son centre historique médiéval (l'Écusson), impose des règles architecturales extrêmement strictes. La rénovation de menuiseries y exige l'accord des Architectes des Bâtiments de France (ABF), qui imposent généralement le bois traditionnel peint de teintes spécifiques (gris clair, vert d'eau, pastel) pour conserver l'authenticité des vieilles bâtisses. Pour les nouveaux éco-quartiers comme Port Marianne, les grandes baies vitrées coulissantes en aluminium noir sont au contraire privilégiées pour leur modernité et leur apport passif en lumière.";
  }
  if (slug === 'beziers') {
    return "Béziers, l'une des plus vieilles villes de France, traversée par le Canal du Midi, connaît des contrastes de température notables entre les hivers secs balayés par la Tramontane et les étés caniculaires. Le remplacement de vieilles fenêtres par des profilés PVC double vitrage à haut coefficient thermique Uw est le choix le plus rentable et le plus répandu pour optimiser le DPE des maisons de ville du centre historique.";
  }
  if (slug === 'sete') {
    return "Sète, la Venise de Languedoc, vit au rythme de la mer. Les habitations bordant les canaux et le port subissent une agression saline constante, des embruns corrosifs et des vents marins humides (le Marin). Pour les logements sétois, l'aluminium laqué traité avec le label Qualicoat Seaside est indispensable pour éviter que le sel n'attaque le métal. Le double vitrage à contrôle solaire y est également incontournable pour faire face aux réverbérations lumineuses intenses de l'eau.";
  }
  if (slug === 'agde') {
    return "Agde et sa station balnéaire du Cap d'Agde présentent une architecture mixte allant de la roche basaltique noire historique aux villas contemporaines blanches de bord de mer. Dans ces zones littorales très ensoleillées, l'utilisation de baies vitrées aluminium coulissantes à rupture de pont thermique et à contrôle solaire permet de vivre ouvert sur le jardin tout en évitant l'effet de serre intérieur.";
  }
  if (slug === 'lunel') {
    return "Lunel, située au cœur des plaines agricoles et viticoles de l'Hérault, subit des températures estivales étouffantes. Les mas et villas de Lunel bénéficient grandement de la pose de volets roulants motorisés solaires couplés à des fenêtres PVC de classe AEV supérieure pour se calfeutrer durant les après-midis de canicule.";
  }
  if (slug === 'frontignan') {
    return "Frontignan, célèbre pour son muscat et bordé par les étangs et la mer, présente un cadre exposé au vent marin et au sel. Les menuisiers RGE locaux recommandent des profilés PVC robustes ou de l'aluminium anodisé pour garantir une longévité de 25 ans sans altération des finitions face aux agressions climatiques.";
  }

const genericAnecdotes = [
    `Le climat de la Hérault (34) alterne entre influences océaniques et méditerranéennes, caractérisé par des étés brûlants et des hivers marqués. À ${nom}, changer vos vieilles fenêtres simple vitrage améliore considérablement le coefficient Uw de vos ouvertures. Avec ${commune.logements?.toLocaleString('fr-FR')} logements recensés, la modernisation thermique est un enjeu local majeur.`,
    `Les habitations de ${nom} profitent de l'expertise de menuisiers qualifiés RGE, au nombre de ${commune.menuisiersRGE} dans le secteur. Poser des fenêtres modernes en PVC ou en alu permet de valoriser votre patrimoine immobilier dans le canton de ${commune.canton}, tout en optimisant le confort intérieur.`,
    `Les épisodes caniculaires à ${nom} (altitude : ${commune.altitude} m) rendent le facteur solaire Sw des vitrages primordial. Nos menuisiers partenaires installent des double vitrages à contrôle solaire qui filtrent jusqu'à 65% du rayonnement, limitant la surchauffe sans climatiser.`,
    `Investir dans de nouvelles menuiseries valorise votre bien sur le marché immobilier de ${nom}, où le prix moyen s'établit à ${commune.prixM2Moyen} €/m². Des ouvertures neuves conformes à la RE2020 sont un excellent levier pour améliorer l'étiquette DPE avant une mise en location.`,
    `Le Tramontane souffle régulièrement sur la plaine héraultaise. À ${nom}, située à ${commune.distanceMontpellier} km de Montpellier, nous préconisons des fenêtres dotées d'un excellent classement AEV (Air-Eau-Vent) pour éliminer les sifflements et infiltrations d'air froid.`,
    `Un DPE performant est indispensable pour valoriser son bien à ${nom}. Remplacer vos simple vitrages par des doubles vitrages argon Uw ≤ 1,3 W/m².K permet de gagner une à deux classes sur votre DPE, un argument de poids sur le marché immobilier local.`,
    `En copropriété à ${nom}, parmi les ${commune.logements?.toLocaleString('fr-FR')} résidences de la commune, le remplacement de fenêtres doit respecter l'aspect extérieur. Nos artisans RGE vous accompagnent pour monter votre dossier auprès du syndic de copropriété.`,
    `Les nuisances acoustiques urbaines ou de transport dans l'agglomération de ${commune.intercommunalite} nécessitent des vitrages asymétriques (type 10/16/4). Nos artisans partenaires conçoivent des fenêtres phoniques qui divisent par quatre le bruit extérieur à ${nom}.`,
    `Rattachée à ${commune.intercommunalite}, ${nom} profite des aides territoriales pour l'amélioration de l'habitat. Le taux de rénovation locale de ${commune.tauxRenovation}% confirme la dynamique de modernisation énergétique en Hérault.`,
    `Les façades héraultaises traditionnelles en pierre calcaire à ${nom} se marient magnifiquement avec des menuiseries aluminium laqué ou bois. À ${commune.altitude} mètres d'altitude, les écarts thermiques justifient l'usage de rupteurs de ponts thermiques de dernière génération.`,
    `Le secteur de ${nom} compte près de ${commune.menuisiersRGE} entreprises de menuiserie qualifiées RGE. Cette forte implantation locale garantit des délais rapides (sous 3 semaines) et des tarifs de pose très compétitifs pour vos menuiseries PVC ou alu.`,
    `À ${nom}, ${commune.tauxMaisonLabel}. Cette typologie de logements oriente le choix des ouvertures : de larges baies vitrées coulissantes en alu pour les pièces de vie face aux terrasses ou des fenêtres oscillo-battantes en PVC pour les chambres.`,
    `Le soleil intense du Midi à ${nom} dessèche les anciens joints de vitrage. L'installation de fenêtres modernes dotées de parcloses à clips et de joints EPDM de haute technicité assure une étanchéité inaltérable sur 25 ans.`,
    `Avec une population de ${commune.population?.toLocaleString('fr-FR')} habitants, ${nom} présente un parc immobilier ${commune.tauxMaisonLabel}. Nos poseurs locaux RGE maîtrisent tous les types d'installations (dépose totale ou rénovation).`,
    `Située dans le canton de ${commune.canton}, ${nom} allie attractivité résidentielle et charme occitan. Le changement de vos fenêtres permet d'économiser jusqu'à 25% d'énergie tout en sécurisant votre maison avec des vitrages antieffraction.`,
    `Le parc résidentiel de ${nom} compte ${commune.logements?.toLocaleString('fr-FR')} logements, dont beaucoup construits avant les normes d'isolation. Rénover ces fenêtres constitue le premier geste thermique recommandé par France Rénov'.`,
    `La rénovation des menuiseries à ${nom} est largement soutenue en 2026 grâce au cumul des aides nationales et des CEE gérées par ${getLocalAgency(slug).name}. Un taux de rénovation de ${commune.tauxRenovation}% témoigne de l'intérêt des ménages.`,
    `Chaque type d'habitat à ${nom} (maison littorale, pavillon des années 70, appartement récent) nécessite une pose adaptée. Nos artisans du canton de ${commune.canton} réalisent des chantiers sur mesure conformes aux DTU 36.5.`,
    `La proximité de ${nom} avec Montpellier (${commune.distanceMontpellier} km) permet aux menuisiers RGE d'assurer un suivi technique rigoureux. Avec un prix au m² moyen de ${commune.prixM2Moyen} €, moderniser vos vitrages assure une excellente plus-value verte.`,
    `Sur les ${commune.logements?.toLocaleString('fr-FR')} résidences de ${nom}, une part importante de fenêtres ne répond plus aux critères thermiques modernes. Le double vitrage renforcé à gaz Argon évite la buée intérieure et améliore l'isolation.`
  ];
  
  let hashVal = 0;
  for (let i = 0; i < slug.length; i++) {
    hashVal = (hashVal * 34 + slug.charCodeAt(i)) | 0;
  }
  hashVal = hashVal ^ (commune.population * 7);
  hashVal = hashVal ^ (commune.altitude * 13);
  hashVal = hashVal ^ (slug.length * 2654435761);
  return genericAnecdotes[Math.abs(hashVal) % genericAnecdotes.length];
}

// ═══════════════════════════════════════════════════════════════
// EXTERNAL LINKS — Pool of 10, rotate 4 per commune
// ═══════════════════════════════════════════════════════════════

function getExternalLinks(commune: Commune): ExternalLink[] {
  const allLinks: ExternalLink[] = [
    {
      label: "France Rénov' — Portail national de la rénovation",
      url: "https://france-renov.gouv.fr",
      description: "Le simulateur officiel du gouvernement pour estimer le montant de vos aides MaPrimeRénov' et contacter un conseiller local."
    },
    {
      label: "ANAH — Agence Nationale de l'Habitat",
      url: "https://www.anah.fr",
      description: "Informations détaillées sur les subventions nationales pour la rénovation énergétique et l'amélioration de l'habitat."
    },
    {
      label: "Vérifier un artisan RGE — Annuaire Qualibat",
      url: "https://www.qualibat.com",
      description: "Le registre officiel permettant de s'assurer de la validité de la qualification RGE Rénovation Énergétique de votre installateur."
    },
    {
      label: "Soleval / ALEC de Montpellier Métropole",
      url: "https://www.soleval.org",
      description: "Conseils neutres et gratuits et aides territoriales pour la transition énergétique dans l'agglomération héraultaise."
    },
    {
      label: "ADEME Occitanie",
      url: "https://www.occitanie.ademe.fr",
      description: "Ressources régionales sur la performance environnementale, l'isolation thermique et la rénovation des bâtiments."
    },
    {
      label: "Certificats d'Économies d'Énergie (CEE)",
      url: "https://www.ecologie.gouv.fr/cee",
      description: "Le fonctionnement des primes énergie versées par les fournisseurs pour le remplacement de vitrages simples."
    },
    {
      label: "ANIL — Éco-PTZ et financement sans intérêt",
      url: "https://www.anil.org",
      description: "Calculateurs et règles juridiques de l'Éco-Prêt à Taux Zéro pour financer le reste à charge de vos travaux."
    },
    {
      label: "Mon Accompagnateur Rénov' (MAR)",
      url: "https://www.faire.gouv.fr",
      description: "Le parcours d'accompagnement obligatoire pour les projets de rénovation d'ampleur en Hérault."
    },
    {
      label: "UFME — Réglementations & Normes Fenêtres",
      url: "https://www.ufme.fr",
      description: "Fiches techniques et explications des labels AEV, des vitrages phoniques et de la pose selon le DTU 36.5."
    },
    {
      label: "DREAL Occitanie — Urbanisme & Habitat",
      url: "https://www.occitanie.developpement-durable.gouv.fr",
      description: "Informations sur les règles locales d'urbanisme, PLU métropolitain et préservation du patrimoine en Hérault."
    }
  ];

  const baseIdx = getVariantIndex(commune.slug, 500, allLinks.length);
  const selected: ExternalLink[] = [];
  const used = new Set<number>();
  let offset = baseIdx;
  while (selected.length < 4) {
    const idx = offset % allLinks.length;
    if (!used.has(idx)) {
      selected.push(allLinks[idx]);
      used.add(idx);
    }
    offset++;
  }
  return selected;
}

// ═══════════════════════════════════════════════════════════════
// GUIDE LINKS — Localized guides list
// ═══════════════════════════════════════════════════════════════

function getGuideLinks(slug: string = '', category: string = 'main'): GuideLink[] {
  const allGuides: GuideLink[] = [
    { href: '/guides/combien-coute-remplacement-fenetre-montpellier-2026/', label: 'Budget Fenêtres Hérault 2026', desc: 'Prix moyen par matériau et communes périurbaines pour vos travaux.' },
    { href: '/guides/aides-maprimerenov-eco-ptz-herault/', label: "Aides & Subventions 2026", desc: "Comment cumuler MaPrimeRénov', primes CEE et Éco-PTZ en Hérault." },
    { href: '/guides/bois-pvc-aluminium-guide-menuisier-héraultais/', label: 'Bois, PVC ou Aluminium : Le Match', desc: 'Performances isolantes, coût et esthétique pour votre maison ou appartement.' },
    { href: '/guides/renovation-fenetres-patrimoine-ecusson-montpellier-abf/', label: 'Patrimoine & Bâtiments de France', desc: 'Les contraintes ABF à respecter à Montpellier, Béziers ou Pézenas.' },
    { href: '/guides/remplacement-fenetre-copropriete-montpellier-syndic/', label: 'Changement de fenêtres en copro', desc: 'Règles de syndic, déclaration en mairie et subventions collectives.' },
    { href: '/guides/impact-dpe-interdiction-location-fenetres-montpellier/', label: 'Plus-value Immobilière & DPE', desc: 'Comment vos fenêtres impactent le DPE et la valeur de votre logement.' },
    { href: '/guides/choisir-menuisier-rge-herault-certifications-pieges/', label: 'Tramontane et Classement AEV', desc: 'Pourquoi le classement AEV de vos menuiseries est crucial dans le 34.' },
    { href: '/guides/fenetres-anti-chaleur-vitrage-controle-solaire-montpellier/', label: 'Protéger son logement des canicules', desc: 'Choisir des verres à contrôle solaire pour limiter la climatisation en été.' }
  ];

  const catBonus = category === 'main' ? 0 : category === 'bois' ? 75 : category === 'alu' ? 50 : 150;
  const baseOffset = getVariantIndex(slug, 300 + catBonus, allGuides.length);
  const selected: GuideLink[] = [];
  const usedIndices = new Set<number>();
  
  let rotOffset = baseOffset;
  while (selected.length < 3) {
    const idx = rotOffset % allGuides.length;
    if (!usedIndices.has(idx)) {
      selected.push(allGuides[idx]);
      usedIndices.add(idx);
    }
    rotOffset++;
  }
  
  return selected;
}

// ═══════════════════════════════════════════════════════════════
// SPINTAX INTRO POOLS — per category
// ═══════════════════════════════════════════════════════════════

const INTRO_POOLS: Record<string, string[]> = {
  main: [
    "Pour le {remplacement|changement} de vos fenêtres à {VILLE}, {bénéficiez|profitez} de l'accompagnement de menuisiers RGE qualifiés du 34. Estimez vos aides MaPrimeRénov' 2026 et obtenez un devis sur mesure pour vos menuiseries PVC, aluminium ou bois.",
    "Vos fenêtres simple vitrage à {VILLE} vibrent sous le Tramontane ? Nos menuisiers partenaires certifiés RGE installent des fenêtres double vitrage performantes entre {PRIX_MIN}€ et {PRIX_MAX}€ TTC, aides déduites.",
    "Améliorez durablement les performances DPE de votre logement à {VILLE} grâce à la pose de fenêtres thermiques par un artisan RGE de Hérault. Bénéficiez de la TVA réduite à 5,5% et de subventions immédiates.",
    "Besoin d'un artisan menuisier certifié RGE à {VILLE} en Hérault ? Découvrez les solutions de pose PVC, aluminium ou bois les plus isolantes et simulez vos aides à la rénovation en moins de 2 minutes.",
    "Les fenêtres anciennes à {VILLE} sont responsables de 25% de pertes de chaleur. Nos installateurs qualifiés posent des menuiseries de classe AEV supérieure pour résister au Tramontane et aux fortes chaleurs.",
    "Vous habitez à {VILLE} et souhaitez équiper votre appartement ou maison de doubles vitrages performants ? Comparez les prix de pose et bénéficiez de l'accompagnement de {l'ALEC de Montpellier Métropole|l'ALEC locale}.",
    "Faites poser vos fenêtres et baies vitrées coulissantes à {VILLE} par un menuisier qualifié RGE Rénovation Énergétique. Accédez aux primes CEE du 34 et déduisez vos aides d'État directement de vos devis.",
    "Le climat de {VILLE} exige une attention particulière portée au coefficient Uw des vitrages. Nos poseurs RGE installent des ouvertures étanches conçues pour vous prémunir du froid hivernal et des pics de canicule.",
    "Rénovation thermique à {VILLE} : changez vos vieilles fenêtres pour du double vitrage à contrôle solaire et {économisez|réduisez vos factures de} 15 à 30% de chauffage dans la Hérault.",
    "À {VILLE}, confiez votre chantier de changement de fenêtres à un menuisier RGE local. Assurez-vous d'une pose conforme aux DTU en vigueur tout en optimisant vos subventions nationales MaPrimeRénov'."
  ],
  bois: [
    "Sublimez le charme de votre habitation à {VILLE} avec des fenêtres bois ou bois-alu. Matériau noble par excellence, le bois offre une isolation naturelle inégalée et une esthétique patrimoniale recherchée en Hérault.",
    "À {VILLE}, le bois reste le matériau de prédilection pour les menuiseries dans les quartiers historiques et les zones ABF. Découvrez les essences adaptées au climat héraultais et les prix de pose RGE.",
    "Les fenêtres bois modernes à {VILLE} combinent authenticité et performance thermique Uw ≤ 1,1 W/m².K. Nos menuisiers RGE {installent|posent} des châssis en chêne, pin ou méranti traités en usine pour 10+ ans sans entretien.",
    "Installez des fenêtres en bois massif à {VILLE} et valorisez votre patrimoine immobilier. Le bois, seul matériau renouvelable parmi les menuiseries, offre un bilan carbone neutre et une isolation acoustique supérieure.",
    "Les maisons en garrigue méditerranéenne du canton de {VILLE} méritent des menuiseries à la hauteur de leur cachet. Le bois peint ou lasuré dans les teintes traditionnelles du 34 allie respect du patrimoine et modernité thermique.",
    "Choisir des fenêtres bois à {VILLE}, c'est investir dans la durabilité et le confort. Les profilés en chêne massif ou en pin sylvestre certifié PEFC offrent une longévité de 50 ans et une liberté totale de colorisation.",
    "Fenêtres bois ou mixte bois-alu à {VILLE} : nos artisans RGE réalisent la dépose totale de vos anciens châssis pour une intégration parfaite dans votre bâti et une isolation thermique optimale sans pont de froid.",
    "Vous souhaitez préserver l'authenticité architecturale de votre logement à {VILLE} tout en améliorant le DPE ? Les fenêtres en bois avec double vitrage argon constituent le compromis parfait entre tradition et performance."
  ],
  alu: [
    "La fenêtre aluminium double vitrage est la solution {idéale|privilégiée} pour apporter luminosité et design à votre logement à {VILLE}. Découvrez les tarifs et techniques de pose RGE en Hérault.",
    "Vous recherchez des ouvertures en alu avec profilés fins et rupture de pont thermique à {VILLE} ? Nos artisans RGE partenaires installent des menuiseries alu sur mesure haut de gamme.",
    "Le choix de l'aluminium pour vos fenêtres à {VILLE} garantit une durabilité maximale et un entretien nul. Ce matériau s'accorde superbement avec les façades modernes ou rénovées du 34.",
    "Le remplacement de vos fenêtres par des profilés alu à {VILLE} ouvre droit aux aides de l'État en 2026. Nos menuisiers RGE qualifiés optimisent l'apport solaire (Sw) et thermique (Uw) de vos menuiseries.",
    "À {VILLE}, les fenêtres alu double vitrage dotées de vitrages isolants thermo-acoustiques vous protègent efficacement du froid et des canicules de la région héraultaise.",
    "Donnez une touche contemporaine et soignée à vos façades à {VILLE} avec des menuiseries en aluminium laqué (RAL au choix). Des profilés étroits pour un clair de vitrage maximal.",
    "L'aluminium {constitue|représente} le choix haut de gamme et pérenne de fenêtre à {VILLE}. Associé aux subventions MaPrimeRénov' de la Hérault, votre investissement valorise durablement votre bien.",
    "Installez des baies coulissantes ou fenêtres alu à {VILLE} conçues avec des barrettes polyamide isolantes et joints EPDM pour une étanchéité de classe AEV supérieure."
  ],
  rge: [
    "Recourir à un artisan certifié RGE à {VILLE} est requis pour déduire les aides de l'ANAH (MaPrimeRénov') et obtenir un Éco-PTZ sans intérêts. Trouvez les meilleurs menuisiers RGE près de chez vous.",
    "Nos menuisiers partenaires agréés RGE à {VILLE} disposent des qualifications professionnelles (Qualibat RGE) nécessaires pour garantir la conformité thermique de vos ouvertures.",
    "Bénéficiez d'une fiscalité avantageuse avec une TVA à 5,5% en confiant la pose de vos fenêtres à un installateur RGE de {VILLE}. Visite technique et devis gratuits sous 48 heures.",
    "Pour éradiquer les fuites d'air à {VILLE} face aux rafales du Tramontane, faites appel à un menuisier RGE de Hérault. Nos artisans sont formés aux dernières techniques de dépose totale.",
    "Nos menuisiers certifiés RGE interviennent à {VILLE} pour la pose de vos fenêtres PVC, aluminium ou bois. Profitez d'une garantie décennale et d'un calfeutrement de haute technicité.",
    "Un projet de menuiserie réussi à {VILLE} commence par le choix d'un artisan certifié RGE. Obtenez vos primes énergies (CEE) et réduisez le reste à charge de vos travaux.",
    "Faites poser vos nouvelles fenêtres par un menuisier certifié RGE à {VILLE} pour s'assurer du respect des règles d'urbanisme (PLU) et des normes d'étanchéité DTU 36.5.",
    "Les installateurs de fenêtres RGE du secteur de {VILLE} maîtrisent parfaitement les spécificités du bâti héraultais et de la garrigue méditerranéenne, garantissant une intégration esthétique irréprochable."
  ]
};

// ═══════════════════════════════════════════════════════════════
// CONSEIL AIDES — Spintax pool
// ═══════════════════════════════════════════════════════════════

const CONSEIL_POOLS = [
  "Pour vos fenêtres à {VILLE}, MaPrimeRénov' finance jusqu'à 100 € par fenêtre remplacée pour les revenus très modestes, cumulable avec la prime CEE de 45 € par équipement. Les artisans RGE déduisent fréquemment ces subventions de votre facture finale.",
  "Dans le secteur sauvegardé de Montpellier (l'Écusson, la Place de la Comédie, le quartier Antigone) ou dans les bourgs historiques à proximité de {VILLE}, le PVC blanc peut faire l'objet de restrictions au profit du bois ou de l'aluminium laqué teinté traditionnel (comme l'ocre languedocien ou le gris garrigue). Renseignez-vous en mairie avant vos travaux.",
  "La TVA réduite à 5,5% s'applique sur l'achat et la pose de vos menuiseries isolantes à {VILLE} si votre logement est achevé depuis plus de 2 ans. Cet allégement fiscal est accordé d'office lors d'une pose par un professionnel certifié RGE.",
  "L'éco-prêt à taux zéro (Éco-PTZ) permet de financer vos travaux de fenêtres à {VILLE} sans intérêt, avec un remboursement étalé sur 15 ans. Il peut aller jusqu'à 15 000 € pour un geste de remplacement de fenêtres.",
  "Changer des fenêtres simple vitrage pour du double vitrage Uw ≤ 1,3 W/m².K à {VILLE} permet de réduire vos déperditions thermiques par les ouvertures de 15% à 25%, ce qui représente une économie de chauffage substantielle face aux factures énergétiques.",
  "La combinaison des aides de l'ANAH (MaPrimeRénov') et des primes énergie (CEE) peut couvrir jusqu'à 50% du prix de vos fenêtres à {VILLE}. Nos menuisiers RGE s'occupent de collecter et monter vos dossiers de financement.",
  "Depuis 2026, l'accès à MaPrimeRénov' exige de remplacer au moins 2 fenêtres ou d'intégrer les menuiseries dans un bouquet de travaux (isolation des combles ou changement de chauffage) pour obtenir les primes les plus importantes à {VILLE}.",
  "Les propriétaires bailleurs de {VILLE} peuvent également prétendre aux aides de l'État sous réserve de confier les chantiers à un installateur RGE et de s'engager à louer le bien à titre de résidence principale.",
  "À {VILLE}, la transition vers des vitrages à isolation renforcée constitue le premier chèque de travaux recommandé par les conseillers France Rénov'. Le bouclier thermique créé par un double vitrage Uw ≤ 1,3 réduit significativement les consommations en hiver.",
  "Le dispositif Coup de Pouce Rénovation Performante permet aux ménages de {VILLE} de bénéficier d'une prime bonifiée lorsque le remplacement de fenêtres s'inscrit dans un parcours de rénovation globale incluant au moins deux gestes d'isolation.",
  "Pour les logements anciens de {VILLE}, le remplacement des fenêtres simple vitrage par des menuiseries certifiées NF et posées par un artisan RGE constitue le levier le plus rapide pour améliorer le classement DPE, avec un impact mesurable dès la première saison.",
  "Les copropriétaires de {VILLE} peuvent mutualiser les travaux de remplacement de fenêtres pour obtenir des tarifs dégressifs et accéder aux aides collectives de l'ANAH, réduisant le reste à charge individuel de 30 à 40%.",
  "Le prêt Avance Rénovation, complémentaire de l'Éco-PTZ, est désormais accessible aux propriétaires modestes de {VILLE}. Remboursable lors de la vente du bien, il finance le reste à charge des travaux de menuiserie sans condition de ressources élevées.",
  "À {VILLE}, les menuiseries posées par un professionnel RGE bénéficient automatiquement de la garantie de parfait achèvement (1 an) et de la garantie biennale de bon fonctionnement (2 ans), en plus de la garantie décennale couvrant les défauts d'étanchéité."
];

// ═══════════════════════════════════════════════════════════════
// WIND EXPOSURE — 6 variants
// ═══════════════════════════════════════════════════════════════

const WIND_EXPOSURE_POOLS = [
  "L'exposition au vent à {VILLE} est classée « {WIND_EXPOSURE} ». Les menuiseries installées doivent être testées et certifiées AEV (classement de perméabilité à l'air A*3 minimum et de résistance au vent V*C2) pour éviter tout courant d'air gênant provoqué par le Tramontane.",
  "Le climat de {VILLE} implique des vents réguliers, avec la Tramontane soufflant souvent en rafales depuis le sud-est. Une étanchéité soignée réalisée par des joints en silicone neutre et des cales d'ancrage robustes prévient toute déformation des dormants sous la pression.",
  "Avec un niveau d'exposition au vent « {WIND_EXPOSURE} » à {VILLE}, le choix des quincailleries est important. Les menuiseries équipées de gâches de sécurité multipoints garantissent une pression homogène sur les joints d'étanchéité face aux coups de vent.",
  "La Tramontane est un facteur clé du climat à {VILLE}. Les fenêtres de rénovation doivent être posées avec un joint d'étanchéité imprégné (compriband) pour empêcher l'air extérieur de s'infiltrer à la jonction entre la maçonnerie en pierre calcaire et le dormant.",
  "Le classement AEV des fenêtres est primordial à {VILLE} (« {WIND_EXPOSURE} »). Un artisan menuisier certifié RGE sélectionnera des profilés certifiés NF CSTBat conçus pour préserver une étanchéité absolue même lors des tempêtes de Tramontane.",
  "Dans les zones à l'exposition « {WIND_EXPOSURE} » de {VILLE}, le type de vitrage doit être adapté : un double vitrage de forte épaisseur offre une résistance mécanique supérieure et élimine les vibrations acoustiques provoquées par les fortes rafales."
];

// ═══════════════════════════════════════════════════════════════
// EXPERT TIPS — Pool of 16
// ═══════════════════════════════════════════════════════════════

const EXPERT_TIP_POOLS = [
  "Conseil d'artisan héraultais : Sous notre climat du Midi avec des étés caniculaires, préférez des vitrages intégrant un intercalaire composite 'warm-edge' (bord chaud) au lieu de l'aluminium classique. Il réduit le pont thermique périphérique et évite la condensation sur le vitrage.",
  "Recommandation technique : La pose en dépose totale est toujours préférable à la pose en rénovation. En retirant entièrement l'ancien cadre en bois à {VILLE}, vous maximisez le clair de vitrage (luminosité) et éliminez tout risque d'infiltration d'air sous le dormant.",
  "Conseil d'expert RGE : Vérifiez l'étiquette de vos vitrages. Le coefficient Ug mesure la performance du verre seul, tandis que le Uw indique celle de la fenêtre complète. Pour bénéficier des aides 2026, exigez un Uw ≤ 1,3 W/m².K pour vos fenêtres PVC ou alu.",
  "Astuce de poseur : Les coffres de volets roulants intégrés sont des sources majeures de fuites d'air et de bruit. Lors du changement de fenêtres, demandez une isolation thermo-acoustique interne du coffre pour maximiser les économies d'énergie.",
  "Conseil de menuisier : En cas d'exposition au bruit (proximité de Montpellier ou grands axes), le double vitrage standard 4/16/4 est insuffisant. Choisissez un vitrage asymétrique 10/16/4 ou feuilleté acoustique 44.2 Silence pour gagner en confort sonore.",
  "Astuce thermique : Pour les fenêtres orientées Sud ou Ouest en Hérault, le facteur solaire (Sw) doit se situer autour de 0.40. Un verre à faible émissivité avec contrôle solaire réfléchit la chaleur extérieure en été tout en captant la lumière naturelle.",
  "Sécurité et isolation : Pour les fenêtres du rez-de-chaussée à {VILLE}, l'installation d'un vitrage feuilleté de classe P2A (type 44.2) retarde l'intrusion de plus de 3 minutes, décourageant les tentatives d'effraction tout en conservant une isolation d'exception.",
  "Recommandation technique : Le gaz Argon contenu entre les deux vitres garantit l'isolation. Avec le temps, il s'échappe de 1% par an. Si vos fenêtres ont plus de 20 ans, le gaz s'est dissipé et vos ouvertures ont perdu une grande part de leur efficacité.",
  "Conseil d'urbanisme : En Hérault, de nombreuses communes appliquent des chartes de couleurs strictes (rouge de Montpellier, pastel, gris, vert d'eau). Assurez-vous d'obtenir l'accord de la mairie de {VILLE} ou de votre syndic de copropriété avant de commander.",
  "Recommandation de pose : Un calfeutrement de fenêtre efficace exige trois barrières distinctes : une étanchéité extérieure à la pluie battante (compriband), une isolation thermique intermédiaire (mousse imprégnée) et une étanchéité intérieure à la vapeur d'eau.",
  "Conseil de menuisier : Pour les baies coulissantes orientées plein sud dans le littoral héraultais, privilégiez un double vitrage à contrôle solaire renforcé avec un facteur solaire Sw < 0.35. Vous bloquerez 65% de la chaleur radiante estivale à {VILLE}.",
  "Astuce technique : Lors du remplacement de vos menuiseries à {VILLE}, demandez systématiquement la pose d'entrées d'air hygroréglables (type EA-H). Elles assurent le renouvellement d'air intérieur sans créer de courant d'air froid.",
  "Recommandation d'expert : Exigez de votre poseur à {VILLE} un PV de réception détaillant les joints mis en œuvre. Ce document est indispensable pour faire valoir la garantie décennale en cas de défaut d'étanchéité ultérieur.",
  "Conseil pratique : Si vous habitez une zone ouverte exposée au Tramontane à {VILLE}, optez pour des fenêtres oscillo-battantes. Le mode oscillo permet une aération sécurisée qui évite les claquements de vantaux brutaux lors des tempêtes.",
  "Astuce de poseur : Demandez le remplacement des appuis de fenêtre (rejingots extérieurs) en même temps que les châssis à {VILLE}. Un larmier en aluminium avec pente garantit l'évacuation des eaux de ruissellement et protège le joint inférieur.",
  "Conseil d'urbanisme : Dans la métropole héraultaise et notamment à {VILLE}, vérifiez que le devis mentionne la finition RAL approuvée. Une couleur non conforme au nuancier communal peut entraîner un refus de conformité lors du contrôle d'urbanisme."
];

// ═══════════════════════════════════════════════════════════════
// SAVINGS ESTIMATE — Pool of 14
// ═══════════════════════════════════════════════════════════════

const SAVINGS_ESTIMATE_POOLS = [
  `Pour un logement représentatif à {VILLE}, remplacer des fenêtres simple vitrage par du double vitrage PVC Uw 1.3 permet d'économiser environ 230 € à 450 € par an sur vos factures de chauffage, tout en éliminant l'effet de paroi froide.`,
  `Changer 6 fenêtres obsolètes par des menuiseries isolantes à {VILLE} génère une baisse immédiate de 15% à 20% sur vos factures thermiques. Le retour sur investissement est accéléré par les aides nationales MaPrimeRénov' 2026.`,
  `Selon l'ADEME, l'isolation des parois vitrées à {VILLE} réduit la sensation de courant d'air et permet de baisser la température de consigne de votre chauffage de 1°C en hiver, ce qui engendre 7% d'économies d'énergie supplémentaires.`,
  `Le remplacement de vos fenêtres à {VILLE} élimine les ponts thermiques périphériques. Grâce à une pose par un artisan RGE Qualibat, l'étanchéité à l'air de votre maison est certifiée, évitant les pertes d'énergie invisibles.`,
  `En Hérault, la consommation moyenne de chauffage pour une maison individuelle peut chuter de 20% après la pose de doubles vitrages performants à {VILLE}, représentant un gain financier annuel significatif.`,
  `Pendant les canicules estivales du Midi, des fenêtres de qualité supérieure à {VILLE} réduisent l'usage de la climatisation de 30% en maintenant la fraîcheur accumulée durant la nuit, améliorant ainsi votre confort de vie.`,
  `Pour les foyers modestes à {VILLE}, le reste à charge après déduction des aides ANAH et des primes énergie CEE pour l'isolation des fenêtres s'élève à seulement quelques centaines d'euros, garantissant un amortissement rapide.`,
  `Remplacer des menuiseries dégradées à {VILLE} empêche la pénétration d'humidité et la formation de buée sur le verre intérieur. Des profilés récents avec intercalaires warm-edge protègent la salubrité de votre habitation.`,
  `En rénovant l'ensemble des ouvertures d'un logement de 80 m² à {VILLE}, l'économie thermique cumulée permet une réduction de 18% de la facture de chauffage annuelle, avec un retour sur investissement accéléré par les aides de l'État.`,
  `Le remplacement des fenêtres à {VILLE} permet de supprimer l'effet de paroi froide ressenti à proximité des vitrages anciens. Ce gain de confort permet une réduction de 1 à 2 °C du thermostat sans perte de bien-être.`,
  `Pour une maison individuelle en pierre calcaire à {VILLE}, le retour sur investissement du remplacement de 6 fenêtres PVC double vitrage (budget moyen après aides) est de 6 à 9 ans grâce aux économies et à la valorisation immobilière.`,
  `Les logements rénovés avec des menuiseries performantes à {VILLE} voient leur consommation de climatisation baisser en été grâce au contrôle solaire des vitrages, un avantage décisif face aux pics de chaleur héraultaiss.`,
  `À {VILLE}, le cumul des aides (MaPrimeRénov' + CEE + TVA 5,5%) permet de réduire le coût réel du remplacement de fenêtres de 35 à 55% selon vos revenus. Les ménages modestes obtiennent un reste à charge réduit.`,
  `L'isolation des parois vitrées à {VILLE} contribue à l'amélioration de l'air intérieur en supprimant la condensation sur les vitres, principale cause de développement de moisissures dans les logements anciens.`
];

// ═══════════════════════════════════════════════════════════════
// FAQ POOLS — 18+ questions per category, 6 selected per commune
// ═══════════════════════════════════════════════════════════════

const FAQ_POOLS: Record<string, { question: string; answer: string }[]> = {
  main: [
    { question: "Quel est le meilleur matériau (PVC, Alu ou Bois) pour des fenêtres à {VILLE} ?", answer: "Le PVC offre le meilleur rapport qualité/prix isolant (Uw le plus bas) et ne nécessite aucun entretien. L'aluminium est idéal pour les grandes dimensions et baies vitrées coulissantes grâce à sa finesse. Le bois est recherché pour son authenticité et reste obligatoire dans les secteurs protégés de Montpellier (ABF) et les maisons en pierre calcaire traditionnelles." },
    { question: "Quelles sont les obligations en copropriété pour remplacer des fenêtres à {VILLE} ?", answer: "Vous devez respecter le règlement de copropriété concernant la couleur extérieure des profilés, le matériau et le type de vitrage. Une déclaration préalable de travaux (DP) en mairie et l'accord écrit du syndic sont indispensables avant de lancer le chantier." },
    { question: "À combien s'élèvent les aides de l'État pour des fenêtres en 2026 dans le 34 ?", answer: "Les subventions MaPrimeRénov' sont calculées selon vos ressources : de 40 € à 100 € par fenêtre remplacée pour les revenus modestes à très modestes. S'y ajoutent la prime énergie (CEE) d'environ 40 € par menuiserie et la TVA réduite à 5,5% appliquée d'office par les menuisiers RGE." },
    { question: "Combien de temps dure la pose de nouvelles fenêtres à {VILLE} ?", answer: "Pour un pavillon standard de 5 à 7 fenêtres, le chantier s'étale généralement sur 2 à 3 jours. S'il s'agit d'une dépose totale, le temps d'intervention peut être légèrement rallongé afin de soigner les raccords de plâtre et de maçonnerie." },
    { question: "Faut-il déclarer le changement de fenêtres en mairie à {VILLE} ?", answer: "Une déclaration préalable de travaux (DP) est obligatoire si vous modifiez l'aspect extérieur de votre logement (changement de couleur, passage du bois au PVC, dimensions). En secteur classé ABF, le dossier est soumis à l'accord conforme de l'Architecte des Bâtiments de France." },
    { question: "Quelle est la durée de vie d'une fenêtre double vitrage installée à {VILLE} ?", answer: "Les menuiseries actuelles en PVC ou en aluminium d'excellente qualité durent entre 30 et 40 ans sans dégradation majeure de leurs performances thermiques. Le gaz Argon contenu dans le vitrage se dissipe lentement (environ 1% par an), mais reste efficace sur plus de 25 ans." },
    { question: "Quels sont les signes qu'il faut remplacer ses fenêtres à {VILLE} ?", answer: "Condensation entre les vitrages, courants d'air perceptibles malgré la fermeture, vitrage simple, joints durcis ou fissurés, bruit excessif de la rue, et surtout un DPE classé E, F ou G indiquant de fortes déperditions par les parois vitrées." },
    { question: "Quelle est la différence entre pose en rénovation et dépose totale à {VILLE} ?", answer: "La pose en rénovation conserve le dormant existant et fixe le nouveau châssis par-dessus, ce qui est rapide mais réduit le clair de vitrage. La dépose totale retire l'intégralité de l'ancien cadre pour une isolation optimale et un maximum de lumière. C'est la méthode recommandée par les artisans RGE." },
    { question: "Comment choisir entre double et triple vitrage pour une maison à {VILLE} ?", answer: "Le double vitrage renforcé à l'argon (Uw 1,1 à 1,3) est le standard optimal en Hérault. Le triple vitrage n'est justifié que pour les façades plein nord ou les maisons passives. Il alourdit le châssis et réduit les apports solaires gratuits en hiver, ce qui est contre-productif sous le climat héraultais." },
    { question: "Est-il possible de cumuler MaPrimeRénov' et l'Éco-PTZ pour ses fenêtres à {VILLE} ?", answer: "Oui, les deux dispositifs sont parfaitement cumulables. L'Éco-PTZ finance le reste à charge après déduction de MaPrimeRénov' et des primes CEE, avec un prêt sans intérêts remboursable sur 15 ans pouvant atteindre 15 000 € pour un geste d'isolation." },
    { question: "Quel classement AEV faut-il exiger pour des fenêtres à {VILLE} ?", answer: "En Hérault, exposée au Tramontane, un classement minimum A*3 E*6B V*C2 est recommandé. Pour les communes du littoral héraultais très exposées, un classement V*C3 assure une résistance renforcée aux rafales violentes sans vibration ni infiltration." },
    { question: "Peut-on bénéficier d'aides pour remplacer des fenêtres dans un logement locatif à {VILLE} ?", answer: "Oui, les propriétaires bailleurs sont éligibles à MaPrimeRénov' et aux primes CEE à condition que le logement soit loué comme résidence principale, que les travaux soient réalisés par un artisan RGE, et que les menuiseries respectent le critère Uw ≤ 1,3 W/m².K." },
    { question: "Quels sont les coloris de fenêtres autorisés par le PLU à {VILLE} ?", answer: "Le Plan Local d'Urbanisme encadre généralement les teintes de menuiseries extérieures. Les coloris classiques du nuancier héraultais incluent le blanc, le gris anthracite (RAL 7016), le gris quartz, le noir sablé et, dans les zones patrimoniales, l'ocre languedocien ou le vert garrigue. Consultez le service d'urbanisme de votre mairie avant de commander." },
    { question: "Comment savoir si ma maison est en zone ABF à {VILLE} ?", answer: "Vous pouvez consulter l'Atlas des Patrimoines du Ministère de la Culture ou contacter directement le service urbanisme de la mairie de {VILLE}. Les zones ABF correspondent aux périmètres de protection autour des monuments historiques (500 m) et aux Sites Patrimoniaux Remarquables (SPR)." },
    { question: "Combien coûte le remplacement d'une porte-fenêtre à {VILLE} ?", answer: "Le prix moyen d'une porte-fenêtre double vitrage posée par un artisan RGE varie de 700 € à 1 500 € en PVC, de 1 200 € à 2 200 € en aluminium et de 1 100 € à 1 800 € en bois, selon les dimensions et les options de sécurité du vitrage." },
    { question: "Les fenêtres en PVC jaunissent-elles avec le temps à {VILLE} ?", answer: "Les fenêtres PVC de qualité supérieure, certifiées NF et fabriquées avec des stabilisants anti-UV de dernière génération, conservent leur blancheur pendant plus de 25 ans. Seuls les modèles bas de gamme non certifiés peuvent jaunir sous l'ensoleillement intense du Midi." },
    { question: "Faut-il changer les volets en même temps que les fenêtres à {VILLE} ?", answer: "Ce n'est pas obligatoire, mais c'est fortement recommandé. Un volet roulant isolé combiné à une fenêtre double vitrage crée une lame d'air supplémentaire qui renforce l'isolation de 15%. De plus, grouper les travaux réduit les coûts de main-d'œuvre et simplifie les démarches administratives." },
    { question: "Qu'est-ce que le coefficient Uw et pourquoi est-il important à {VILLE} ?", answer: "Le coefficient Uw (W/m².K) mesure la performance d'isolation thermique globale de la fenêtre (cadre + vitrage). Plus il est bas, meilleure est l'isolation. Pour être éligible aux aides de l'État en 2026, vos fenêtres doivent atteindre un Uw ≤ 1,3 W/m².K, un seuil facilement atteignable avec des menuiseries PVC ou alu modernes." }
  ],
  bois: [
    { question: "Le bois nécessite-t-il beaucoup d'entretien à {VILLE} ?", answer: "Non, les traitements de finition actuels appliqués en usine (lasure acrylique ou peinture garantie 10 ans) protègent efficacement les fibres. Un simple nettoyage annuel à l'eau savonneuse suffit pour retirer la poussière apportée par le Tramontane." },
    { question: "Peut-on peindre les fenêtres bois dans la couleur de son choix à {VILLE} ?", answer: "Oui, le bois offre une liberté totale de colorisation. Cependant, vous devez consulter le Plan Local d'Urbanisme (PLU) de {VILLE} ou la charte colorimétrique de votre intercommunalité qui encadre les teintes de menuiserie extérieure autorisées." },
    { question: "Quelles essences de bois choisir pour ses ouvertures dans le 34 ?", answer: "Le pin sylvestre ou le mélèze offrent d'excellentes performances thermiques pour un tarif compétitif. Le chêne massif (français ou européen) offre une longévité et une noblesse incomparables. Les bois exotiques (Méranti, Bossé) sont naturellement imputrescibles et très stables mécaniquement." },
    { question: "Les fenêtres bois sont-elles aussi isolantes que le PVC à {VILLE} ?", answer: "Le bois est un isolant naturel supérieur : une fenêtre bois atteint facilement un Uw de 1,1 W/m².K contre 1,2 pour le PVC. Combiné à un double vitrage argon, le bois offre les meilleures performances thermiques de tous les matériaux de menuiserie." },
    { question: "Quel est le surcoût du bois par rapport au PVC à {VILLE} ?", answer: "Le surcoût se situe entre 20% et 40% selon l'essence choisie. En pin sylvestre, l'écart avec le PVC est modéré. En chêne massif, le prix peut être 50% supérieur. Cependant, la durée de vie du bois (50+ ans contre 30 pour le PVC) compense largement cet investissement initial." },
    { question: "Qu'est-ce qu'une fenêtre mixte bois-alu et quels sont ses avantages ?", answer: "C'est une fenêtre dont le cadre intérieur est en bois (chaleur, isolation) et l'habillage extérieur en aluminium (résistance aux intempéries, zéro entretien). Cette combinaison offre le meilleur des deux mondes : authenticité en intérieur et durabilité en extérieur, avec un Uw pouvant descendre à 0,9 W/m².K." },
    { question: "Les fenêtres bois résistent-elles au Tramontane à {VILLE} ?", answer: "Oui, les fenêtres bois modernes sont dotées de quincailleries multipoints et de joints EPDM identiques aux fenêtres PVC ou alu. Leur classement AEV peut atteindre V*C3, suffisant pour résister aux rafales de Tramontane les plus violentes du littoral héraultais." },
    { question: "Peut-on poser des fenêtres bois dans un immeuble en copropriété à {VILLE} ?", answer: "Oui, sous réserve de respecter le règlement de copropriété et le nuancier de couleurs extérieures imposé. Le bois est souvent le matériau préféré en copropriété de standing car il s'adapte à tous les styles architecturaux et satisfait les exigences ABF." },
    { question: "Comment protéger les fenêtres bois de l'humidité en Hérault ?", answer: "Les traitements fongicides, insecticides et hydrofuges appliqués en autoclave en usine assurent une protection de 10 à 15 ans. Pour les zones très exposées aux intempéries, un vernis-lazure microporeux doit être renouvelé tous les 8 à 10 ans pour maintenir l'étanchéité du bois." },
    { question: "Le bois est-il un matériau écologique pour les fenêtres à {VILLE} ?", answer: "Le bois est le seul matériau de menuiserie issu de ressources renouvelables. Certifié PEFC ou FSC, il stocke le CO₂ pendant toute sa durée de vie. Son bilan carbone est 4 fois inférieur à celui de l'aluminium et 2 fois inférieur au PVC, en faisant le choix le plus écologique." },
    { question: "Faut-il obligatoirement du bois en zone ABF à {VILLE} ?", answer: "Pas systématiquement, mais c'est fréquemment exigé dans les SPR (Sites Patrimoniaux Remarquables). L'ABF peut accepter de l'aluminium laqué dans des teintes traditionnelles si les profilés reproduisent fidèlement l'aspect des fenêtres d'origine. Consultez le STAP de votre commune pour connaître les prescriptions exactes." },
    { question: "Quelle est la durée de vie d'une fenêtre bois bien entretenue à {VILLE} ?", answer: "Une fenêtre bois de qualité (chêne massif ou pin sylvestre traité) peut durer 50 à 80 ans avec un entretien régulier. C'est nettement supérieur au PVC (25-35 ans) et équivalent à l'aluminium haut de gamme. Le bois est le seul matériau réparable et restaurable localement." }
  ],
  alu: [
    { question: "Pourquoi choisir l'aluminium pour ses fenêtres à {VILLE} ?", answer: "L'aluminium est rigide, ce qui permet de fabriquer des montants très fins et d'augmenter de 15% le clair de vitrage (apport de lumière naturelle). Il est idéal pour les grandes ouvertures comme les baies coulissantes et propose un choix infini de coloris RAL thermolaqués durables." },
    { question: "Les fenêtres aluminium sont-elles assez isolantes pour le climat de {VILLE} ?", answer: "Oui, les fenêtres aluminium modernes intègrent obligatoirement un système de rupture de pont thermique par barrettes isolantes en polyamide. Elles atteignent un coefficient Uw de 1,2 à 1,4 W/m².K, conforme aux exigences de la réglementation thermique et éligible aux aides." },
    { question: "Qu'est-ce que le laquage certifié pour les fenêtres aluminium à {VILLE} ?", answer: "Il s'agit des labels Qualicoat et Qualimarine. Ils garantissent que le traitement de surface et le thermolaquage de l'aluminium résisteront à la corrosion, aux rayons ultraviolets intenses et aux rayures pendant plus de 20 ans sans décoloration." },
    { question: "Peut-on installer des fenêtres aluminium en rénovation à {VILLE} ?", answer: "Tout à fait. On peut poser le nouveau cadre en aluminium sur le dormant existant si celui-ci est sain, ou réaliser une dépose totale. Cette dernière technique est recommandée pour maximiser l'apport de lumière et garantir une étanchéité parfaite." },
    { question: "Quel est le prix moyen d'une baie coulissante en aluminium à {VILLE} ?", answer: "Pour une baie vitrée en alu de dimension standard (215 x 240 cm), pose par un artisan RGE incluse, comptez entre 1 700 € et 3 200 € TTC selon la gamme de profilés, le coloris et les options de sécurité du vitrage." },
    { question: "Les fenêtres en aluminium nécessitent-elles un entretien particulier à {VILLE} ?", answer: "Aucun entretien contraignant n'est requis. Un simple nettoyage à l'eau savonneuse tiède deux fois par an suffit pour retirer les poussières et la pollution urbaine. Contrairement au bois, l'aluminium ne nécessite aucune mise en peinture ultérieure." },
    { question: "L'aluminium bicolore est-il possible pour les fenêtres à {VILLE} ?", answer: "Oui, le bicolore est une spécificité de l'aluminium thermolaqué. Vous pouvez choisir un coloris extérieur (gris anthracite ou noir par exemple) conforme au PLU et un coloris intérieur différent (blanc ou bois) assorti à votre décoration. Cette option coûte environ 10 à 15% de plus." },
    { question: "L'aluminium est-il adapté aux grandes baies vitrées orientées Sud à {VILLE} ?", answer: "Oui, la rigidité de l'aluminium permet de réaliser des ouvertures de très grandes dimensions (jusqu'à 6 mètres de large) sans traverse intermédiaire. Associé à un vitrage à contrôle solaire (Sw < 0.35), il limite la surchauffe estivale tout en offrant une vue panoramique." },
    { question: "Quels sont les avantages de l'alu par rapport au PVC pour les fenêtres à {VILLE} ?", answer: "L'aluminium offre des profilés 40% plus fins (plus de lumière), un choix de couleurs illimité, une rigidité supérieure pour les grandes dimensions et une recyclabilité de 100%. Le PVC reste plus abordable et légèrement plus isolant, mais l'alu est imbattable en design et durabilité." },
    { question: "Les fenêtres alu sont-elles recyclables ?", answer: "L'aluminium est recyclable à 100%, à l'infini, sans perte de qualité. En fin de vie (après 40+ ans), vos fenêtres seront intégralement recyclées. C'est un avantage écologique majeur par rapport au PVC, dont le recyclage est plus complexe et limité en nombre de cycles." }
  ],
  rge: [
    { question: "Pourquoi est-il obligatoire de passer par un artisan RGE à {VILLE} ?", answer: "Le label RGE (Reconnu Garant de l'Environnement) est requis par la loi pour bénéficier des aides d'État (MaPrimeRénov', Éco-PTZ) et des primes CEE. Il certifie également que le professionnel maîtrise les normes techniques d'isolation thermique en vigueur." },
    { question: "Comment vérifier la certification RGE d'un menuisier intervenant à {VILLE} ?", answer: "Vous pouvez consulter l'annuaire public officiel de France Rénov' ou exiger le certificat d'homologation Qualibat RGE en cours de validité de l'entreprise. Notre réseau sélectionne uniquement des menuisiers dont les assurances et labels sont à jour." },
    { question: "La TVA à 5,5% est-elle automatique avec un artisan RGE à {VILLE} ?", answer: "Oui, la TVA réduite à 5,5% (au lieu de 20%) s'applique sur la fourniture et la pose de fenêtres isolantes (Uw ≤ 1,3 W/m².K) dans un logement achevé depuis plus de 2 ans, sous réserve que les travaux soient facturés par l'artisan RGE." },
    { question: "Qu'est-ce que la dépose totale proposée par un menuisier RGE à {VILLE} ?", answer: "La dépose totale consiste à retirer intégralement l'ancien bâti en bois pour fixer la nouvelle fenêtre directement sur la maçonnerie en pierre calcaire. Elle garantit une isolation thermique périphérique optimale et un clair de jour maximal, contrairement à la pose sur dormant existant." },
    { question: "Un artisan RGE s'occupe-t-il des démarches administratives pour les aides à {VILLE} ?", answer: "La plupart des menuisiers certifiés RGE vous accompagnent ou se chargent directement de monter vos dossiers MaPrimeRénov' et CEE. Certains déduisent même le montant des subventions directement de votre facture d'installation." },
    { question: "Quelle est la garantie offerte par un installateur RGE de fenêtres à {VILLE} ?", answer: "La pose de fenêtres est couverte par la garantie décennale (10 ans) pour les vices de pose affectant la solidité ou l'étanchéité de l'ouvrage, la garantie biennale (2 ans) de bon fonctionnement des ouvrants et la garantie de parfait achèvement (1 an)." },
    { question: "Combien de menuisiers RGE interviennent dans le secteur de {VILLE} ?", answer: "Le département de la Hérault compte plus de 250 entreprises certifiées RGE Menuiserie. Dans le secteur proche de {VILLE}, nous travaillons avec un réseau d'artisans rigoureusement sélectionnés qui assurent des délais d'intervention courts (sous 3 semaines)." },
    { question: "Un artisan RGE peut-il refuser un chantier à {VILLE} ?", answer: "Oui, un menuisier RGE peut refuser un chantier s'il constate que les conditions de pose ne sont pas réunies (support trop dégradé, absence de permis en zone ABF, contraintes structurelles). Ce professionnalisme est un gage de sérieux et protège le client d'une installation non conforme." },
    { question: "Quelle est la différence entre Qualibat RGE et Qualibat classique à {VILLE} ?", answer: "Qualibat classique atteste de la compétence technique de l'entreprise. Qualibat RGE ajoute une formation spécifique à l'efficacité énergétique et une obligation de résultat en matière d'isolation. Seul le label RGE ouvre droit aux aides de l'État pour vos travaux de fenêtres." },
    { question: "Que faire si le menuisier RGE fait mal les travaux à {VILLE} ?", answer: "En cas de malfaçon, vous bénéficiez de la garantie de parfait achèvement (1 an) qui oblige l'artisan à corriger tous les défauts signalés. Pour les problèmes d'étanchéité ou de solidité, la garantie décennale prend le relais pendant 10 ans. Documentez les défauts par écrit et photos." },
    { question: "L'artisan RGE doit-il faire une visite technique avant de poser les fenêtres à {VILLE} ?", answer: "Une visite technique préalable est indispensable et constitue un critère de sérieux. Le métreur relève les cotes exactes de chaque ouverture, vérifie l'état du bâti, identifie les contraintes (ABF, copropriété, accès) et établit un devis détaillé adapté à votre logement." },
    { question: "Le menuisier RGE s'occupe-t-il du nettoyage après les travaux à {VILLE} ?", answer: "Oui, le nettoyage du chantier fait partie des obligations contractuelles de tout artisan RGE sérieux. L'évacuation des anciens châssis, le nettoyage des vitrages et la remise en état des abords sont inclus dans le devis. Exigez cette mention par écrit avant de signer." }
  ]
};

// ═══════════════════════════════════════════════════════════════
// POSE STEPS — 7 different sets
// ═══════════════════════════════════════════════════════════════

const POSE_STEPS_POOLS = [
  [
    { title: "Prise de mesures laser", description: "Le métreur RGE relève au millimètre les cotes de chaque ouverture de votre maison à {VILLE} pour fabriquer des châssis parfaitement ajustés." },
    { title: "Dépose de l'ancienne menuiserie", description: "Démontage soigné des ouvrants et retrait du bâti existant pour assainir le support en pierre calcaire ou en béton avant la nouvelle installation." },
    { title: "Fixation du nouveau dormant", description: "Positionnement du cadre avec vérification du niveau, de l'aplomb et fixation mécanique solide résistante à la pression du Tramontane." },
    { title: "Calfeutrement thermo-acoustique", description: "Application d'un fond de joint compriband étanche à l'extérieur et d'un calfeutrement isolant périphérique garantissant l'absence de ponts thermiques." },
    { title: "Réglage des ouvrants et finitions", description: "Ajustement de la crémone, pose des habillages extérieurs en aluminium ou PVC et nettoyage rigoureux du chantier." }
  ],
  [
    { title: "Diagnostic préalable sur site", description: "L'artisan RGE évalue l'état du bâti, identifie les contraintes d'urbanisme à {VILLE} et relève les dimensions précises de chaque tableau à équiper." },
    { title: "Retrait de l'ancien châssis", description: "Dépose soigneuse du cadre existant (bois ou PVC vieillissant), puis nettoyage de la feuillure et vérification de l'état de la maçonnerie périphérique." },
    { title: "Calage et scellement du nouveau cadre", description: "Installation du dormant neuf avec des cales de réglage en bois stratifié, fixation par pattes ou équerres dans la maçonnerie en pierre calcaire héraultaise." },
    { title: "Étanchéité multicouche", description: "Mise en œuvre d'un joint compriband extérieur, d'une mousse polyuréthane isolante en périphérie et d'un mastic acrylique intérieur pour une triple barrière d'étanchéité." },
    { title: "Vérification finale et remise des clés", description: "Test d'ouverture et de fermeture de chaque ouvrant, contrôle de l'étanchéité à l'eau et nettoyage complet des vitrages et du chantier." }
  ],
  [
    { title: "Étude thermique personnalisée", description: "Analyse de l'orientation et de l'exposition de votre logement à {VILLE} pour choisir le vitrage optimal (standard, contrôle solaire ou acoustique renforcé)." },
    { title: "Préparation du chantier", description: "Protection des sols et meubles à proximité des ouvertures, déménagement des objets fragiles et bâchage étanche pour préserver votre intérieur." },
    { title: "Dépose et pose du nouveau cadre", description: "Retrait total de l'ancienne menuiserie, préparation du support en maçonnerie et fixation du nouveau dormant avec équerres de fixation haute résistance." },
    { title: "Isolation et joints périphériques", description: "Calfeutrement par mousse expansive découpée, application d'un solin extérieur et de joints silicone neutres pour supprimer tout pont thermique résiduel." },
    { title: "Contrôle qualité et PV de réception", description: "Essai d'étanchéité à l'air, vérification du fonctionnement de la crémone et établissement d'un procès-verbal de réception signé par le client." }
  ],
  [
    { title: "Visite technique et prise de cotes", description: "Le technicien se déplace à {VILLE} pour mesurer chaque ouverture au laser et détecter les éventuelles déformations des tableaux ou linteaux." },
    { title: "Fabrication sur mesure en atelier", description: "Les châssis sont fabriqués en atelier certifié selon les dimensions exactes relevées, avec assemblage industriel et contrôle qualité avant expédition." },
    { title: "Dépose complète et mise à nu", description: "L'ancien cadre est intégralement retiré jusqu'à la maçonnerie brute, les supports sont ragréés si nécessaire pour accueillir la nouvelle menuiserie." },
    { title: "Pose et calfeutrement professionnel", description: "Fixation du dormant par pattes métalliques, vérification des niveaux dans les trois axes, puis application du triple système d'étanchéité (air, eau, vent)." },
    { title: "Finitions et nettoyage du chantier", description: "Pose des couvre-joints ou habillages, réglage fin des quincailleries, évacuation des déchets et nettoyage intérieur/extérieur complet." }
  ],
  [
    { title: "Relevé des contraintes architecturales", description: "Le métreur vérifie les règles d'urbanisme applicables à {VILLE} (PLU, ABF) et photographie chaque ouverture pour préparer la fabrication sur mesure." },
    { title: "Protection et mise en sécurité", description: "Bâchage des sols, déplacement du mobilier et installation d'un périmètre de travail propre autour de chaque ouverture à intervenir." },
    { title: "Dépose intégrale de l'ancien cadre", description: "Extraction complète du dormant et nettoyage du rejingot pour éliminer les résidus de mastic et garantir un appui sain pour la nouvelle menuiserie." },
    { title: "Mise en place et calage du nouveau cadre", description: "Positionnement du dormant neuf avec vérification laser du niveau et de l'aplomb, fixation par vis de chevillage dans la maçonnerie calcaire." },
    { title: "Étanchéification et habillage", description: "Application du compriband extérieur, de la mousse PU périphérique et du joint silicone intérieur, puis pose des couvre-joints en aluminium laqué." }
  ],
  [
    { title: "Audit énergétique de l'existant", description: "Le poseur RGE inspecte l'état des menuiseries actuelles à {VILLE}, évalue les pertes thermiques et recommande le type de vitrage le plus adapté au climat méditerranéen." },
    { title: "Commande et délai de fabrication", description: "Les menuiseries sont commandées sur mesure après validation des cotes. La fabrication en atelier dure 3 à 5 semaines selon le matériau et les finitions choisies." },
    { title: "Dépose de l'ancien et préparation du support", description: "Retrait des ouvrants puis du dormant en une pièce, grattage des anciens joints et vérification de la planéité du tableau et du rejingot." },
    { title: "Pose, réglage et calfeutrement", description: "Installation du nouveau châssis, réglage millimétrique de la compression des joints EPDM et application du système d'étanchéité tri-couche normalisé." },
    { title: "Réception et formation du client", description: "Démonstration du fonctionnement des ouvrants (oscillo-battant, coulissant), explication de l'entretien et remise du PV de réception au propriétaire." }
  ],
  [
    { title: "Consultation technique à domicile", description: "Un artisan RGE se rend sur place à {VILLE} pour évaluer le nombre d'ouvertures, les accès du chantier et les spécificités du bâti (pierre, béton, colombages)." },
    { title: "Sélection du vitrage adapté", description: "Choix du type de vitrage selon l'orientation de chaque fenêtre : double vitrage argon standard, contrôle solaire pour le sud/ouest, ou feuilleté acoustique côté rue." },
    { title: "Démontage et évacuation", description: "Dépose soignée des anciens châssis avec tri sélectif des matériaux (verre, bois, PVC) pour recyclage conforme à la réglementation environnementale." },
    { title: "Installation et scellement", description: "Mise en place du dormant neuf avec équerres de fixation inox, calage sur cales bimatière et scellement par mousse expansive à cellules fermées." },
    { title: "Contrôle final et garantie", description: "Vérification de chaque point de fermeture, test d'étanchéité à l'eau sur les joints périphériques et remise de l'attestation de pose conforme DTU 36.5." }
  ]
];

const ALU_ADVANTAGES_POOLS = [
  [
    { title: "Finesse inégalée des profilés", description: "Des montants étroits qui maximisent la surface de vitrage (+15% de lumière) pour inonder vos pièces de vie de clarté héraultaise." },
    { title: "Nuancier de couleurs infini", description: "Thermolaquage haute résistance certifié Qualicoat dans toutes les teintes RAL (gris anthracite 7016, noir sablé, aspect bois ou bicolore)." },
    { title: "Durabilité et rigidité structurelle", description: "L'aluminium ne se déforme pas avec les écarts de température (canicule/froid) et est indispensable pour les baies vitrées de grandes dimensions." },
    { title: "Entretien zéro au quotidien", description: "Pas de peinture à refaire, aucun ponçage. Un simple coup d'éponge savonneuse deux fois par an conserve l'éclat des menuiseries." }
  ],
  [
    { title: "Luminosité maximale garantie", description: "Grâce à des profilés de seulement 45 mm de largeur, l'aluminium offre le plus grand clair de vitrage du marché et une luminosité incomparable." },
    { title: "Personnalisation bicolore exclusive", description: "Optez pour un coloris extérieur conforme au PLU de votre commune et un coloris intérieur assorti à votre décoration grâce au laquage bicolore." },
    { title: "Résistance aux UV et intempéries", description: "Le thermolaquage certifié Qualicoat Marine résiste aux UV intenses du Midi et ne se décolore pas, même après 25 ans d'exposition." },
    { title: "Recyclabilité totale", description: "L'aluminium est recyclable à 100%, indéfiniment, sans perte de qualité. Vos menuiseries contribuent à une économie circulaire vertueuse." }
  ],
  [
    { title: "Design contemporain ultra-fin", description: "Les profils en aluminium permettent de créer des lignes épurées et élégantes qui subliment les architectures modernes et les rénovations de standing." },
    { title: "Gamme RAL complète et durable", description: "Plus de 200 teintes disponibles en laquage standard ou texturé (sablé, structuré). La finition est garantie 10 ans contre le farinage et la décoloration." },
    { title: "Rigidité pour grandes portées", description: "Seul l'aluminium permet de réaliser des baies coulissantes de 6 mètres sans traverse intermédiaire, offrant une vue panoramique sans obstacle." },
    { title: "Pas d'entretien, pas de peinture", description: "L'aluminium thermolaqué ne rouille pas, ne se décolore pas et ne nécessite aucun traitement. Un nettoyage semestriel à l'eau savonneuse suffit." }
  ],
  [
    { title: "Profilés ultra-minces haute performance", description: "Les montants en aluminium de 50 mm offrent un clair de vitrage maximal tout en intégrant des barrettes polyamide isolantes pour un Uw ≤ 1,3." },
    { title: "Thermolaquage certifié Qualicoat", description: "Le traitement de surface certifié garantit une résistance aux UV méditerranéens, à la corrosion saline et aux rayures pendant 25 ans minimum." },
    { title: "Idéal pour les grandes ouvertures", description: "L'aluminium est le seul matériau permettant de réaliser des baies coulissantes à galandage jusqu'à 6 mètres de large sans traverse intermédiaire." },
    { title: "Bicoloration intérieur/extérieur", description: "Choisissez un coloris extérieur conforme au PLU (gris, noir, terre de sienne) et un coloris intérieur différent (blanc pur, bois clair) pour s'accorder à votre décoration." }
  ],
  [
    { title: "Apport solaire maîtrisé", description: "Les profilés aluminium s'associent parfaitement aux vitrages à contrôle solaire (Sw < 0.40), indispensables pour les façades sud en Hérault." },
    { title: "Résistance mécanique supérieure", description: "La rigidité naturelle de l'aluminium résiste sans déformation aux pressions de vent élevées (classement V*C3 à V*C4) fréquentes dans le 34." },
    { title: "100% recyclable à l'infini", description: "En fin de vie (40+ ans), l'aluminium est fondu et réutilisé sans perte de qualité. Un choix responsable pour réduire l'empreinte carbone de votre rénovation." },
    { title: "Zéro entretien garanti", description: "Contrairement au bois, l'aluminium thermolaqué ne nécessite ni peinture ni lasure. Un lavage à l'eau tiède savonneuse suffit pour conserver son éclat d'origine." }
  ],
  [
    { title: "Montants fins, lumière maximale", description: "Avec des profilés de 45 à 55 mm, l'aluminium offre 15% de surface vitrée supplémentaire par rapport au PVC, inondant vos pièces de lumière naturelle." },
    { title: "Esthétique contemporaine", description: "Les lignes épurées des fenêtres aluminium s'intègrent parfaitement aux architectures modernes, aux extensions et aux rénovations haut de gamme en Hérault." },
    { title: "Choix de finitions premium", description: "Au-delà des teintes RAL classiques, l'aluminium propose des finitions sablées, texturées, aspect bois ou effet rouille pour un rendu unique et personnalisé." },
    { title: "Longévité exceptionnelle", description: "Les fenêtres aluminium conservent leurs performances mécaniques et esthétiques pendant 40 à 50 ans sans altération, même sous le soleil intense du Midi." }
  ]
];

const RGE_CERTIFICATIONS_POOLS = [
  [
    { title: "Qualibat RGE Menuiserie", description: "Le label de référence qui atteste de la compétence technique et de la conformité de pose des fenêtres thermiques de l'entreprise." },
    { title: "Garantie Décennale obligatoire", description: "Assurance obligatoire couvrant la réparation de tout désordre affectant l'étanchéité ou la solidité de vos fenêtres pendant 10 ans." },
    { title: "Label Acotherm et Cekal", description: "Certifications indépendantes garantissant le niveau d'isolation thermique (Uw) et l'étanchéité du double vitrage renforcé à l'argon." },
    { title: "Conformité DTU 36.5 de pose", description: "Respect strict des règles de l'art françaises concernant la fixation, le calfeutrement périphérique et la ventilation du logement." }
  ],
  [
    { title: "Mention RGE Rénovation Énergétique", description: "Qualification exigée par l'État pour débloquer MaPrimeRénov', les CEE et l'Éco-PTZ. Elle valide la formation du poseur aux techniques d'isolation." },
    { title: "Assurance décennale vérifiée", description: "Attestation d'assurance couvrant les dommages liés à l'étanchéité et à la solidité de la pose, vérifiable sur demande auprès de l'organisme assureur." },
    { title: "Certification NF CSTBat des menuiseries", description: "Les produits posés portent la marque NF délivrée par le CSTB, garantissant des performances Uw, AEV et de sécurité testées en laboratoire." },
    { title: "Audit qualité tous les 4 ans", description: "Les entreprises RGE sont auditées sur chantier par des organismes indépendants (Qualibat) pour vérifier la qualité réelle de leur travail de pose." }
  ],
  [
    { title: "Qualibat 3511 ou 3512 Menuiserie", description: "Qualification professionnelle attestant la capacité de l'entreprise à réaliser des travaux de menuiserie extérieure en rénovation ou en neuf." },
    { title: "Protection décennale et biennale", description: "Double garantie couvrant les défauts d'étanchéité (10 ans) et les dysfonctionnements des ouvrants, crémones et joints (2 ans après réception)." },
    { title: "Vitrages certifiés Cekal AR", description: "Les doubles vitrages posés sont certifiés Cekal avec classement AR (Acoustique Renforcé) pour une isolation phonique optimale en environnement urbain." },
    { title: "Pose conforme au NF DTU 36.5", description: "Chaque chantier respecte le document technique unifié encadrant la mise en œuvre des fenêtres : fixation, calfeutrement, ventilation et finitions." }
  ],
  [
    { title: "Certification Qualibat 3511 Men. Ext.", description: "Cette qualification professionnelle atteste que l'entreprise maîtrise la fabrication et la pose de menuiseries extérieures selon les règles de l'art françaises." },
    { title: "Garantie décennale + biennale", description: "La garantie décennale couvre les défauts d'étanchéité pendant 10 ans, complétée par la garantie biennale de bon fonctionnement des mécanismes pendant 2 ans." },
    { title: "Vitrages NF certifiés", description: "Tous les doubles vitrages posés portent le marquage NF et Cekal, garantissant les performances thermiques (Uw) et la durée de vie du joint d'assemblé." },
    { title: "Respect des normes d'étanchéité", description: "Le système de calfeutrement triple barrière (compriband extérieur, mousse isolante, joint intérieur) assure une étanchéité pérenne conforme au DTU." }
  ],
  [
    { title: "Label RGE Efficacité Énergétique", description: "Le label RGE est délivré après une formation spécifique et un audit de chantier. Il conditionne l'accès aux aides MaPrimeRénov' et à l'Éco-PTZ." },
    { title: "Assurance responsabilité civile pro", description: "En plus de la décennale, l'artisan RGE dispose d'une RC Pro couvrant tout dommage causé pendant le chantier à votre logement ou à vos biens." },
    { title: "Produits certifiés AEV", description: "Les menuiseries installées sont testées en laboratoire pour leur résistance à l'Air, à l'Eau et au Vent, essentiels face à la Tramontane héraultaise." },
    { title: "Contrôle qualité Qualibat", description: "L'organisme Qualibat audite régulièrement les chantiers de l'entreprise RGE pour vérifier la conformité de la pose et la satisfaction des clients." }
  ],
  [
    { title: "Qualification RGE Rénovation", description: "Cette mention spécifique certifie que le poseur est formé aux techniques d'isolation thermique des bâtiments existants, optimisant le gain DPE de vos travaux." },
    { title: "Double protection décennale", description: "La garantie décennale de l'artisan couvre les désordres compromettant l'étanchéité, la solidité ou la sécurité de l'ouvrage pendant 10 ans après réception." },
    { title: "Certification Cekal AR6 acoustique", description: "Le double vitrage acoustique certifié Cekal AR6 réduit les bruits extérieurs de 37 dB, idéal pour les logements proches des axes routiers en Hérault." },
    { title: "Pose DTU 36.5 documentée", description: "L'artisan RGE documente chaque étape de la pose et remet un procès-verbal de réception détaillant les joints, fixations et réglages effectués." }
  ]
];

// ═══════════════════════════════════════════════════════════════
// DIVERSIFIED POOLS — Formerly static blocks
// ═══════════════════════════════════════════════════════════════

const REAL_ESTATE_INSIGHT_POOLS = [
  `Dans la zone de {VILLE}, une maison équipée de doubles vitrages thermiques de classe A se vend en moyenne 5% à 8% plus cher qu'un bien similaire classé F ou G au DPE, confirmant l'impact positif immédiat sur la valeur patrimoniale.`,
  `Le marché immobilier de {VILLE} valorise fortement les biens rénovés thermiquement. Un appartement passant du DPE E au DPE C grâce au remplacement de ses fenêtres gagne en moyenne 7% de valeur lors de la revente.`,
  `Les acheteurs dans le canton de {CANTON} scrutent le DPE avant toute offre. Des fenêtres neuves à {VILLE} permettent de gagner une à deux classes énergétiques, un argument décisif pour vendre rapidement et au meilleur prix.`,
  `L'interdiction progressive de location des passoires thermiques (DPE G en 2025, F en 2028) rend le remplacement des fenêtres à {VILLE} indispensable pour les propriétaires bailleurs souhaitant maintenir leur bien sur le marché locatif.`,
  `À {VILLE}, le délai de vente d'un logement classé A ou B au DPE est en moyenne 30% plus court que celui d'un logement classé E ou F. Investir dans des fenêtres performantes accélère concrètement la transaction immobilière.`,
  `Les diagnostiqueurs immobiliers de {INTERCOMMUNALITE} constatent que le remplacement des fenêtres simple vitrage fait gagner entre 40 et 60 kWh/m²/an, soit l'équivalent d'un bond de deux lettres sur l'étiquette DPE.`,
  `Avec un prix moyen au m² de {PRIX_M2} € à {VILLE}, une rénovation des menuiseries représente un investissement de 2% à 3% de la valeur du bien, pour un gain de valorisation estimé entre 5% et 10% à la revente.`,
  `Les agents immobiliers du secteur de {CANTON} recommandent systématiquement le remplacement des fenêtres avant une mise en vente. C'est le geste de rénovation offrant le meilleur ratio investissement/plus-value à {VILLE}.`,
  `Les notaires de {INTERCOMMUNALITE} confirment que les logements rénovés avec des menuiseries performantes à {VILLE} se négocient en moyenne 6% au-dessus du prix du marché local, toutes choses égales par ailleurs.`,
  `Le remplacement de fenêtres à {VILLE} constitue un investissement patrimonial stratégique : au-delà des économies d'énergie immédiates (15-25%), il sécurise la valeur locative du bien face au durcissement des exigences DPE.`
];

const CALENDRIER_RENOVATION_POOLS = [
  `La meilleure période pour remplacer vos fenêtres à {VILLE} s'étend de mars à octobre. Réaliser la pose en dehors des mois d'hiver évite le refroidissement brutal des pièces pendant les travaux et permet aux joints d'étanchéité de polymériser dans des conditions optimales.`,
  `À {VILLE}, les artisans RGE sont les plus disponibles entre janvier et avril, période creuse qui permet d'obtenir des délais plus courts et parfois des tarifs préférentiels. En revanche, la demande explose de mai à septembre avec les projets de rénovation estivale.`,
  `Pour maximiser le confort thermique à {VILLE} dès l'hiver suivant, planifiez le remplacement de vos fenêtres en fin de printemps. Les températures douces permettent de travailler fenêtres ouvertes sans inconfort, et les joints silicone sèchent rapidement.`,
  `Le calendrier idéal à {VILLE} : demandez vos devis en janvier-février, déposez votre dossier MaPrimeRénov' en mars, et programmez la pose entre mai et septembre. Ce planning laisse le temps nécessaire à la fabrication sur mesure (4 à 6 semaines).`,
  `Les canicules estivales de {VILLE} rendent le remplacement de fenêtres prioritaire avant l'été. Des vitrages à contrôle solaire posés au printemps réduiront immédiatement de 30% l'usage de la climatisation dès les premières chaleurs.`,
  `À {VILLE}, les menuisiers RGE recommandent d'éviter la pose en plein hiver (décembre-février) car les basses températures ralentissent le séchage des mastics et joints d'étanchéité. La période de mi-mars à fin octobre est optimale.`,
  `Anticipez vos travaux de menuiserie à {VILLE} : entre la demande de devis et la pose effective, comptez 6 à 10 semaines (visite technique, fabrication, planification). Un projet initié en février sera achevé pour le printemps.`,
  `Le rythme saisonnier à {VILLE} influence les délais : commandez vos fenêtres en basse saison (novembre à mars) pour bénéficier de délais de fabrication plus courts et d'une disponibilité immédiate des poseurs RGE partenaires.`
];

const VITRAGE_RECOMMENDATION_POOLS = [
  `À {VILLE}, située à une altitude de {ALTITUDE} m, le double vitrage thermique renforcé à l'argon (Ug = 1.1) constitue le standard optimal. Le triple vitrage (Ug = 0.6) n'est réellement préconisé que pour les façades orientées plein nord ou pour les maisons passives RE2020.`,
  `Le climat semi-continental de {VILLE} ({ALTITUDE} m d'altitude) appelle un double vitrage performant avec intercalaire warm-edge et gaz argon. Le coefficient Uw visé doit être ≤ 1,3 W/m².K pour l'éligibilité aux aides et un confort thermique optimal en toute saison.`,
  `Pour les logements de {VILLE}, le double vitrage 4/16/4 argon avec traitement faible émissivité offre le meilleur compromis performance/prix. Les fenêtres orientées sud bénéficieront d'un vitrage à contrôle solaire (Sw < 0.40) pour limiter la surchauffe estivale.`,
  `À {ALTITUDE} mètres d'altitude à {VILLE}, les écarts de température saisonniers sont significatifs. Un double vitrage avec lame d'argon de 16 mm et verre faible émissivité atteint un Ug de 1.1 W/m².K, suffisant pour passer sous le seuil des aides MaPrimeRénov'.`,
  `Les menuisiers RGE intervenant à {VILLE} préconisent un vitrage 4/18/4 argon avec traitement ITR (Isolation Thermique Renforcée) pour les ouvertures standard. Pour les baies sud ou ouest, un vitrage à contrôle solaire SGG Planistar Sun évite le recours à la climatisation.`,
  `Le choix du vitrage à {VILLE} dépend de l'orientation : double vitrage classique argon au nord et à l'est, vitrage à contrôle solaire au sud et à l'ouest, vitrage acoustique renforcé (44.2/16/4) côté rue. Un artisan RGE adaptera chaque menuiserie à sa fonction.`,
  `À {VILLE}, le triple vitrage n'est pertinent qu'en construction neuve passive. En rénovation, le surpoids du triple vitrage (30% de plus) impose souvent un renforcement des supports. Le double vitrage argon Uw 1,1 offre 95% des performances pour un coût bien moindre.`,
  `Les températures estivales à {VILLE} justifient le choix d'un vitrage à faible facteur solaire (Sw ≤ 0.40) sur les façades exposées. Ce type de verre réfléchit 60% du rayonnement infrarouge tout en laissant passer la lumière visible, pour un confort d'été sans climatisation.`
];

const TABLE_INTRO_POOLS = [
  `Retrouvez ci-dessous les prix moyens constatés à {VILLE} pour la fourniture et la pose de fenêtres neuves. Les tarifs comprennent la dépose de l'ancien bâti et les réglages d'étanchéité par un artisan RGE.`,
  `Voici les fourchettes de prix TTC relevées auprès de nos artisans partenaires du secteur de {VILLE}. Ces estimations intègrent la fourniture, la dépose de l'existant et la pose complète par un menuisier certifié RGE.`,
  `Les tarifs ci-dessous reflètent les prix moyens de menuiserie posée dans le canton de {CANTON}. Chaque estimation inclut la fourniture du châssis, la dépose totale et le calfeutrement par un installateur qualifié RGE.`,
  `Consultez notre grille tarifaire actualisée pour la pose de fenêtres à {VILLE}. Les prix TTC comprennent la menuiserie, la main-d'œuvre certifiée RGE, les réglages de finition et l'évacuation des anciens châssis.`,
  `Nos artisans RGE partenaires intervenant à {VILLE} pratiquent les tarifs suivants, hors déduction des aides MaPrimeRénov' et des primes CEE. Les prix incluent la fourniture, la dépose et la pose conforme DTU 36.5.`,
  `Découvrez les prix indicatifs de pose de fenêtres par nos menuisiers RGE dans le secteur de {INTERCOMMUNALITE}. Ces tarifs TTC englobent la menuiserie neuve, le retrait de l'ancien châssis et la mise en étanchéité.`,
  `Estimez votre budget de rénovation de menuiseries à {VILLE} grâce aux fourchettes tarifaires ci-dessous. Les montants TTC couvrent la totalité du chantier : fourniture, main-d'œuvre RGE et finitions.`,
  `Les prix de pose suivants sont basés sur les devis effectivement réalisés dans la zone de {CANTON}. Ils incluent la menuiserie complète (cadre + vitrage), la dépose et l'installation par un artisan qualifié RGE.`
];

const MARKET_DATA_TEXT_POOLS = [
  `Les tarifs appliqués à {VILLE} varient selon la complexité du chantier (rénovation ou dépose totale) et la présence d'échafaudages. En moyenne, les chantiers dans le secteur de {CANTON} bénéficient d'un reste à charge réduit de 35% grâce au cumul des aides locales de {INTERCOMMUNALITE} et des primes CEE.`,
  `Le prix des menuiseries posées à {VILLE} dépend de plusieurs facteurs locaux : l'accessibilité du chantier, l'étage concerné, les contraintes du PLU de {INTERCOMMUNALITE} et le type de dépose choisi. Les artisans RGE du canton de {CANTON} proposent systématiquement la déduction des aides sur le devis.`,
  `À {VILLE}, le coût d'un chantier complet de menuiserie est influencé par le nombre d'ouvertures, les dimensions spécifiques et les obligations d'urbanisme de {INTERCOMMUNALITE}. Les professionnels du secteur de {CANTON} incluent généralement la gestion administrative des aides MaPrimeRénov' dans leur prestation.`,
  `Dans le canton de {CANTON}, les entreprises de menuiserie RGE ajustent leurs tarifs en fonction du volume du chantier, de la complexité des accès et des contraintes de copropriété. À {VILLE}, les propriétaires optimisent leur budget en cumulant les aides nationales (ANAH) et les primes territoriales de {INTERCOMMUNALITE}.`,
  `Le budget final de remplacement de fenêtres à {VILLE} varie en fonction de l'essence de bois choisie, du type de vitrage et de la nécessité de reprendre les appuis de fenêtre. Les menuisiers de {CANTON} travaillent en étroite collaboration avec les conseillers France Rénov' pour optimiser le plan de financement.`,
  `Les devis constatés à {VILLE} montrent que le choix de la dépose totale (recommandée) augmente le coût de 10 à 15% par rapport à une pose en rénovation, mais garantit une isolation optimale. Les entreprises RGE de {INTERCOMMUNALITE} intègrent systématiquement cette recommandation dans leur diagnostic.`,
  `À {VILLE}, les habitants de {INTERCOMMUNALITE} bénéficient d'un accompagnement renforcé pour la rénovation de menuiseries. Les tarifs des artisans du canton de {CANTON} restent compétitifs grâce à la densité du réseau RGE local et aux volumes de chantiers réguliers.`,
  `Le coût moyen d'un chantier de fenêtres à {VILLE} inclut la visite technique, la fabrication sur mesure, la dépose et la pose. Les entreprises certifiées RGE du secteur de {CANTON} proposent un paiement après déduction directe des aides, réduisant le reste à charge de 30 à 50%.`
];

const ABF_REGULATIONS_POOLS_NON_SAUVEGARDE = [
  `Bien que {VILLE} ne se situe pas majoritairement en secteur sauvegardé ABF direct, les règles locales du Plan Local d'Urbanisme (PLU) intercommunal de {INTERCOMMUNALITE} encadrent le choix des couleurs extérieures (souvent limitées aux coloris du nuancier local). Renseignez-vous auprès du service d'urbanisme avant de commander vos châssis.`,
  `À {VILLE}, le PLU de {INTERCOMMUNALITE} impose des règles esthétiques pour les menuiseries extérieures. Même en l'absence de secteur sauvegardé, le choix des matériaux et des teintes doit respecter le nuancier communal. Une déclaration préalable de travaux reste obligatoire si vous modifiez l'aspect de la façade.`,
  `Les travaux de menuiserie à {VILLE} ne nécessitent pas l'accord des ABF, mais le PLU intercommunal de {INTERCOMMUNALITE} encadre strictement l'aspect extérieur des bâtiments. Le PVC blanc classique est généralement autorisé, mais les teintes foncées ou le bois apparent doivent être validés en mairie.`,
  `Hors secteur classé, les habitants de {VILLE} doivent néanmoins déposer une déclaration préalable de travaux si le remplacement modifie la couleur, le matériau ou les proportions des menuiseries. Le service urbanisme de {INTERCOMMUNALITE} traite ces demandes sous 1 mois.`,
  `À {VILLE}, bien que vous ne soyez pas soumis aux contraintes ABF strictes, le règlement de {INTERCOMMUNALITE} peut imposer une harmonie chromatique. En copropriété, le syndic exige le respect de la charte de couleurs adoptée en assemblée générale. Consultez ces deux instances avant de commander.`,
  `Les communes de {INTERCOMMUNALITE}, dont {VILLE}, disposent d'un PLU qui peut restreindre les matériaux autorisés en façade. L'aluminium laqué et le PVC sont généralement admis, mais certains quartiers pavillonnaires peuvent avoir des prescriptions paysagères spécifiques à vérifier en mairie.`
];

const SOURCES_CITATION_POOLS = [
  `Sources d'information : Barèmes ANAH 2026, Observatoire de la Rénovation Hérault, Fédération Française du Bâtiment (FFB) Occitanie.`,
  `Données compilées à partir des barèmes officiels MaPrimeRénov' 2026 (ANAH), des statistiques INSEE pour la Hérault et des relevés de prix FFB Occitanie.`,
  `Sources : Grilles tarifaires ANAH 2026, données immobilières de l'Observatoire du Logement de Montpellier Métropole et enquêtes artisanales de la CAPEB 34.`,
  `Estimations fondées sur les barèmes MaPrimeRénov' 2026 de l'ANAH, les statistiques INSEE du parc résidentiel héraultais et les devis moyens constatés par la FFB Occitanie.`,
  `Sources : Programme national MaPrimeRénov' 2026, Atlas des Patrimoines (Ministère de la Culture), relevés de l'Observatoire Régional du Bâtiment Occitanie.`,
  `Données issues des barèmes ANAH / France Rénov' 2026, statistiques INSEE des communes de Hérault (34) et enquêtes de satisfaction artisanale CAPEB Occitanie.`
];

// ═══════════════════════════════════════════════════════════════
// BOIS-SPECIFIC CONTENT — Pools for baie-vitree template
// ═══════════════════════════════════════════════════════════════

const BOIS_WHY_CHOOSE_POOLS = [
  `Le bois combine des performances thermiques et acoustiques haut de gamme à une élégance intemporelle. Contrairement aux idées reçues, les fenêtres bois modernes (chêne massif, pin sylvestre, bois exotique) bénéficient de traitements fongicides et hydrofuges industriels en usine qui espacent l'entretien de peinture ou de lasure à plus de 8 ou 10 ans.`,
  `Choisir des fenêtres en bois à {VILLE}, c'est opter pour le matériau le plus isolant naturellement. Le bois atteint un coefficient thermique Uw de 1,0 à 1,1 W/m².K sans artifice, soit le meilleur score parmi les menuiseries. Issu de forêts gérées durablement (PEFC/FSC), il stocke le CO₂ tout au long de sa durée de vie.`,
  `Le bois demeure le matériau de prédilection des architectes pour les menuiseries à {VILLE}. Sa malléabilité permet de créer des profilés cintrés, des petits-bois croisillons et des moulures classiques impossibles à reproduire fidèlement en PVC. Les finitions modernes (lasure microporeuse, peinture acrylique) garantissent une tenue de 10 à 12 ans sans intervention.`,
  `À {VILLE}, le bois offre un avantage décisif : il est le seul matériau de menuiserie réparable localement. Une fenêtre bois abîmée peut être restaurée par un menuisier ébéniste, là où le PVC ou l'alu impose un remplacement complet. Cette réparabilité en fait un investissement à très long terme (50+ ans).`,
  `Les fenêtres en bois répondent à une exigence croissante de construction écologique à {VILLE}. Matériau biosourcé renouvelable, le bois affiche un bilan carbone négatif : 1 m³ de bois mis en œuvre stocke 1 tonne de CO₂. Combiné à un double vitrage argon, il offre des performances d'isolation supérieures au PVC et équivalentes au triple vitrage.`,
  `Le bois séduit de plus en plus les propriétaires de {VILLE} pour son authenticitié naturelle et sa chaleur tactile. En pin sylvestre traité autoclave, le rapport qualité-prix rivalise avec le PVC moyen de gamme. En chêne massif ou en méranti, il atteint un niveau de prestige inégalé qui valorise instantanément le patrimoine immobilier.`
];

const BOIS_HERITAGE_POOLS = [
  `Pour les maisons de maître, héraultaises en garrigue méditerranéenne ou appartements du cœur historique de {VILLE}, l'utilisation de fenêtres en bois peintes (teintes approuvées localement comme le pastel, le vert sauge, le rouge de Montpellier ou le gris ardoise) avec petits-bois collés ou intégrés et jet d'eau filant est souvent la seule option validée en commission d'urbanisme.`,
  `Le patrimoine architectural de {VILLE} se caractérise par des façades en pierre calcaire typiques du Midi héraultais. Les fenêtres en bois s'y intègrent harmonieusement grâce à des profilés sur mesure reproduisant les moulures d'origine. Les artisans menuisiers du canton de {CANTON} maîtrisent la fabrication de croisillons rapportés et de traverses conformes aux prescriptions du PLU.`,
  `Dans le canton de {CANTON}, les maisons traditionnelles à colombages ou en pierre calcaire exigent des menuiseries respectueuses du bâti ancien. Le bois est le seul matériau capable de reproduire fidèlement les proportions et finitions des fenêtres d'époque, tout en intégrant un double vitrage moderne invisible depuis la rue.`,
  `Les maisons du secteur de {VILLE} présentent souvent des fenêtres à meneaux, à croisillons ou à petits carreaux caractéristiques du bâti sud-ouest. Seul le bois permet de reproduire ces détails architecturaux avec précision tout en atteignant les performances thermiques Uw ≤ 1,3 exigées pour les aides MaPrimeRénov' 2026.`,
  `L'intégration de fenêtres bois dans le patrimoine de {VILLE} requiert un savoir-faire artisanal spécifique. Nos menuisiers partenaires du canton de {CANTON} fabriquent des châssis en bois peint avec profils affinés, petits-bois intégrés au double vitrage et quincailleries apparentes en bronze, pour un rendu fidèle à l'architecture locale.`,
  `À {VILLE}, les façades en garrigue méditerranéenne et enduit traditionnel se marient naturellement avec les teintes chaudes du bois. Les menuiseries bois peintes dans les tons du nuancier de {INTERCOMMUNALITE} (terre de sienne, gris clair, blanc cassé) valorisent le caractère architectural des constructions locales tout en apportant une isolation thermique contemporaine.`
];

const BOIS_DEPOSE_POOLS = [
  `Lors du remplacement de vieilles fenêtres en bois à simple vitrage, nos installateurs partenaires privilégient la dépose totale. Cette technique consiste à retirer intégralement le cadre dormant existant scellé dans la pierre calcaire pour fixer le nouveau châssis bois à neuf. Cela supprime les ponts thermiques périphériques et évite les fuites d'air récurrentes lors des rafales de Tramontane, tout en conservant 100% de la surface vitrée et de la clarté d'origine.`,
  `La dépose totale est fortement recommandée pour le remplacement de menuiseries bois à {VILLE}. En retirant l'ancien dormant (souvent attaqué par l'humidité ou les insectes xylophages), le menuisier RGE assainit le support et applique un calfeutrement neuf en trois couches (compriband, mousse isolante, mastic intérieur) pour une étanchéité irréprochable.`,
  `Pour optimiser les performances thermiques de vos nouvelles fenêtres bois à {VILLE}, la dépose complète de l'ancien cadre est préconisée. Cette méthode permet de traiter le tableau maçonné, d'appliquer une bavette d'étanchéité en aluminium sur l'appui et de poser le nouveau dormant sur des cales réglables pour un alignement parfait des ouvrants.`,
  `Les menuisiers RGE intervenant à {VILLE} recommandent la dépose intégrale pour les fenêtres bois. L'ancien châssis, souvent posé il y a 30 ou 40 ans avec un simple plâtre, ne peut plus assurer l'étanchéité nécessaire. Le nouveau cadre bois est fixé par pattes métalliques directement dans la maçonnerie, avec un calfeutrement multicouche conforme au DTU 36.5.`,
  `Le remplacement de fenêtres bois anciennes à {VILLE} passe idéalement par une dépose totale avec traitement du tableau. Le menuisier retire l'ancien cadre, vérifie l'état du linteau et des jambages, puis installe le nouveau dormant bois avec un système d'étanchéité à triple barrière qui élimine les ponts thermiques et les infiltrations d'eau de pluie.`,
  `À {VILLE}, la méthode de pose privilégiée par nos artisans pour les fenêtres bois est la dépose totale avec reprise d'appui. L'ancien rejingot est remplacé par un appui en aluminium laqué avec pente d'évacuation, le dormant bois est scellé avec un compriband périphérique expansif, et l'habillage intérieur est réalisé en bois assorti pour un rendu haut de gamme.`
];

// ═══════════════════════════════════════════════════════════════
// DIAGNOSTIC ENERGETIQUE — Pool of 8 variants
// ═══════════════════════════════════════════════════════════════

const DIAGNOSTIC_ENERGETIQUE_POOLS = [
  `Avec un parc de {LOGEMENTS} logements à {VILLE}, dont une proportion importante date d'avant 1975, les déperditions thermiques par les vitrages représentent un gisement d'économies d'énergie majeur. Le taux de rénovation thermique local s'établit à {TAUX_RENOVATION}%, porté par les aides d'État et le diagnostic de performance énergétique (DPE) devenu crucial lors des transactions immobilières de Hérault.`,
  `Le parc résidentiel de {VILLE} ({LOGEMENTS} logements) présente un potentiel de rénovation thermique considérable. Avec un taux de renouvellement de {TAUX_RENOVATION}% par an, de nombreuses habitations conservent encore des fenêtres simple vitrage responsables de 15 à 25% des pertes de chaleur. La rénovation des menuiseries est le premier geste recommandé par les diagnostiqueurs DPE du secteur.`,
  `À {VILLE}, le diagnostic énergétique révèle que les parois vitrées anciennes constituent le principal point faible thermique des {LOGEMENTS} logements de la commune. Avec une dynamique de rénovation locale de {TAUX_RENOVATION}%, les propriétaires investissent massivement dans le double vitrage performant pour améliorer leur classement DPE et réduire leur facture énergétique.`,
  `Parmi les {LOGEMENTS} habitations recensées à {VILLE}, les logements construits avant l'application de la première réglementation thermique (1974) présentent des déperditions majeures par les fenêtres. Le taux de rénovation de {TAUX_RENOVATION}% confirme l'engagement local, soutenu par les subventions de l'ANAH et le dispositif Mon Accompagnateur Rénov'.`,
  `L'audit énergétique des logements de {VILLE} montre que les ouvertures représentent 10 à 15% de la surface de déperdition totale d'un bâtiment, mais concentrent 25% des pertes thermiques. Sur les {LOGEMENTS} résidences de la commune, la modernisation des fenêtres reste la priorité numéro un pour les conseillers France Rénov'.`,
  `La performance énergétique des {LOGEMENTS} logements de {VILLE} est un enjeu central depuis le renforcement du DPE en 2021. Avec un taux de rénovation de {TAUX_RENOVATION}%, la commune participe activement à la transition thermique du département. Le remplacement des fenêtres constitue le geste le plus rapide et le plus visible pour améliorer l'étiquette énergétique.`,
  `À {VILLE}, les conseillers France Rénov' identifient les fenêtres simple vitrage comme le premier poste de déperdition thermique sur les {LOGEMENTS} logements de la commune. Le taux de rénovation local ({TAUX_RENOVATION}%) est en progression constante grâce à l'attractivité des aides MaPrimeRénov' combinées aux primes CEE.`,
  `Le bilan thermique des habitations de {VILLE} révèle un potentiel d'amélioration significatif. Avec {LOGEMENTS} logements et un taux de rénovation de {TAUX_RENOVATION}%, le remplacement des menuiseries par des doubles vitrages performants (Uw ≤ 1,3) est le geste le plus efficace pour gagner 1 à 2 classes DPE et réduire sa facture énergétique de 20%.`
];

// ═══════════════════════════════════════════════════════════════
// GENERATORS
// ═══════════════════════════════════════════════════════════════

export function generateCommuneContent(commune: Commune, category: string = 'main'): LocalContent {
  const slug = commune.slug;
  const nom = commune.nom;
  const cp = commune.codePostal;
  const wind = commune.windExposure || 'Modéré';

  // Seed-based selection for consistency
  const introPool = INTRO_POOLS[category] || INTRO_POOLS.main;
  const introIdx = getVariantIndex(slug, 10, introPool.length);
  const introParagraph = spin(introPool[introIdx].replace(/{VILLE}/g, nom).replace(/{CODE_POSTAL}/g, cp), slug);

  // Price boundaries
  const prices = getDynamicPrices(commune);
  const minPrice = prices.pvcDouble.min;
  const maxPrice = prices.pvcDouble.max;
  const introParagraphFinal = introParagraph.replace(/{PRIX_MIN}/g, String(minPrice)).replace(/{PRIX_MAX}/g, String(maxPrice));

  const conseilIdx = getVariantIndex(slug, 20, CONSEIL_POOLS.length);
  const conseilAides = spin(CONSEIL_POOLS[conseilIdx].replace(/{VILLE}/g, nom), slug);

  const windIdx = getVariantIndex(slug, 30, WIND_EXPOSURE_POOLS.length);
  const windExposureContext = spin(WIND_EXPOSURE_POOLS[windIdx].replace(/{VILLE}/g, nom).replace(/{WIND_EXPOSURE}/g, wind), slug);

  const expertIdx = getVariantIndex(slug, 40, EXPERT_TIP_POOLS.length);
  const expertTip = spin(EXPERT_TIP_POOLS[expertIdx].replace(/{VILLE}/g, nom), slug);

  const savingsIdx = getVariantIndex(slug, 50, SAVINGS_ESTIMATE_POOLS.length);
  const savingsEstimate = spin(SAVINGS_ESTIMATE_POOLS[savingsIdx].replace(/{VILLE}/g, nom), slug);

  const agency = getLocalAgency(slug);
  const localAgencyName = agency.name;

  // ABF Regulations — diversified
  let abfRegulations: string;
  if (commune.secteurSauvegarde) {
    abfRegulations = `À ${nom}, le patrimoine bâti est soumis aux Architectes des Bâtiments de France (ABF) en raison de monuments historiques ou d'une zone de protection du patrimoine (AVAP/SPR). Tout projet de remplacement de menuiserie doit obligatoirement faire l'objet d'une déclaration préalable de travaux (DP) en mairie, et requiert généralement des fenêtres en bois à petits-bois ou de l'aluminium aux teintes spécifiques pour préserver l'esthétique historique.`;
  } else {
    const abfIdx = getVariantIndex(slug, 60, ABF_REGULATIONS_POOLS_NON_SAUVEGARDE.length);
    abfRegulations = ABF_REGULATIONS_POOLS_NON_SAUVEGARDE[abfIdx]
      .replace(/{VILLE}/g, nom)
      .replace(/{INTERCOMMUNALITE}/g, commune.intercommunalite);
  }

  // Diagnostic Énergétique — diversified
  const diagIdx = getVariantIndex(slug, 65, DIAGNOSTIC_ENERGETIQUE_POOLS.length);
  const diagnosticEnergetique = DIAGNOSTIC_ENERGETIQUE_POOLS[diagIdx]
    .replace(/{VILLE}/g, nom)
    .replace(/{LOGEMENTS}/g, commune.logements?.toLocaleString('fr-FR') || '0')
    .replace(/{TAUX_RENOVATION}/g, commune.tauxRenovation);

  // Calendrier Rénovation — diversified
  const calIdx = getVariantIndex(slug, 70, CALENDRIER_RENOVATION_POOLS.length);
  const calendrierRenovation = CALENDRIER_RENOVATION_POOLS[calIdx].replace(/{VILLE}/g, nom);

  // Vitrage Recommendation — diversified
  const vitIdx = getVariantIndex(slug, 75, VITRAGE_RECOMMENDATION_POOLS.length);
  const vitrageRecommendation = VITRAGE_RECOMMENDATION_POOLS[vitIdx]
    .replace(/{VILLE}/g, nom)
    .replace(/{ALTITUDE}/g, String(commune.altitude));

  // Table Intro — diversified
  const tabIdx = getVariantIndex(slug, 80, TABLE_INTRO_POOLS.length);
  const tableIntro = TABLE_INTRO_POOLS[tabIdx]
    .replace(/{VILLE}/g, nom)
    .replace(/{CANTON}/g, commune.canton)
    .replace(/{INTERCOMMUNALITE}/g, commune.intercommunalite);

  // Market Data Text — diversified
  const mktIdx = getVariantIndex(slug, 85, MARKET_DATA_TEXT_POOLS.length);
  const marketDataText = MARKET_DATA_TEXT_POOLS[mktIdx]
    .replace(/{VILLE}/g, nom)
    .replace(/{CANTON}/g, commune.canton)
    .replace(/{INTERCOMMUNALITE}/g, commune.intercommunalite);

  // Real Estate Insight — diversified
  const reiIdx = getVariantIndex(slug, 90, REAL_ESTATE_INSIGHT_POOLS.length);
  const realEstateInsight = REAL_ESTATE_INSIGHT_POOLS[reiIdx]
    .replace(/{VILLE}/g, nom)
    .replace(/{CANTON}/g, commune.canton)
    .replace(/{INTERCOMMUNALITE}/g, commune.intercommunalite)
    .replace(/{PRIX_M2}/g, String(commune.prixM2Moyen));

  // Sources Citation — diversified
  const srcIdx = getVariantIndex(slug, 95, SOURCES_CITATION_POOLS.length);
  const sourcesCitation = SOURCES_CITATION_POOLS[srcIdx];

  // Select FAQ items — now picks 6 from a pool of 18+
  const faqPool = FAQ_POOLS[category] || FAQ_POOLS.main;
  const catOffset = category === 'main' ? 100 : category === 'bois' ? 110 : category === 'alu' ? 120 : 130;
  const selectedFaqs = selectNFromPool(faqPool, slug, catOffset, 6);
  const faqItems = selectedFaqs.map(item => ({
    question: item.question.replace(/{VILLE}/g, nom),
    answer: item.answer.replace(/{VILLE}/g, nom)
  }));

  const lastUpdated = "Juin 2026";

  const populationTierContent = commune.population > 250000 
    ? `${nom} est la capitale régionale et quatrième ville de France, avec une forte proportion d'appartements de centre-ville nécessitant une isolation phonique renforcée.`
    : `${nom} est une commune de ${commune.population?.toLocaleString('fr-FR')} habitants caractérisée par son dynamisme résidentiel au cœur de l'aire urbaine héraultaise.`;

  // Pose Steps — rotated from 4 sets
  const poseIdx = getVariantIndex(slug, 140, POSE_STEPS_POOLS.length);
  const poseSteps = POSE_STEPS_POOLS[poseIdx].map(step => ({
    title: step.title,
    description: step.description.replace(/{VILLE}/g, nom)
  }));

  // Alu Advantages — rotated from 3 sets
  const aluIdx = getVariantIndex(slug, 150, ALU_ADVANTAGES_POOLS.length);
  const aluAdvantages = ALU_ADVANTAGES_POOLS[aluIdx].map(adv => ({
    title: adv.title,
    description: adv.description
  }));

  // RGE Certifications — rotated from 3 sets
  const rgeIdx = getVariantIndex(slug, 160, RGE_CERTIFICATIONS_POOLS.length);
  const rgeCertifications = RGE_CERTIFICATIONS_POOLS[rgeIdx].map(cert => ({
    title: cert.title,
    description: cert.description
  }));

  // Bois-specific content — diversified
  const boisWhyIdx = getVariantIndex(slug, 170, BOIS_WHY_CHOOSE_POOLS.length);
  const boisWhyChoose = BOIS_WHY_CHOOSE_POOLS[boisWhyIdx].replace(/{VILLE}/g, nom);

  const boisHerIdx = getVariantIndex(slug, 175, BOIS_HERITAGE_POOLS.length);
  const boisHeritage = BOIS_HERITAGE_POOLS[boisHerIdx]
    .replace(/{VILLE}/g, nom)
    .replace(/{CANTON}/g, commune.canton)
    .replace(/{INTERCOMMUNALITE}/g, commune.intercommunalite);

  const boisDepIdx = getVariantIndex(slug, 180, BOIS_DEPOSE_POOLS.length);
  const boisDepose = BOIS_DEPOSE_POOLS[boisDepIdx].replace(/{VILLE}/g, nom);

  return {
    introParagraph: introParagraphFinal,
    conseilAides,
    anecdotePatrimoine: getAnecdotePatrimoine(slug, nom, commune),
    marketDataText,
    faqItems,
    localAgencyName,
    externalLinks: getExternalLinks(commune),
    expertTip,
    tableIntro,
    guideLinks: getGuideLinks(slug, category),
    savingsEstimate,
    lastUpdated,
    realEstateInsight,
    populationTierContent,
    windExposureContext,
    abfRegulations,
    sourcesCitation,
    poseSteps,
    aluAdvantages,
    rgeCertifications,
    diagnosticEnergetique,
    calendrierRenovation,
    vitrageRecommendation,
    boisWhyChoose,
    boisHeritage,
    boisDepose
  };
}
export interface CommuneContent {
  introParagraph: string;
  conseilAides: string;
  anecdotePatrimoine: string;
  marketDataText: string;
  faqItems: { question: string; answer: string }[];
  localAgencyName: string;
  externalLinks: ExternalLink[];
  expertTip: string;
  tableIntro: string;
  guideLinks: GuideLink[];
  savingsEstimate: string;
  lastUpdated: string;
  realEstateInsight: string;
  populationTierContent: string;
  windExposureContext: string;
  abfRegulations: string;
  sourcesCitation: string;
  poseSteps: { title: string; description: string }[];
  aluAdvantages: { title: string; description: string }[];
  rgeCertifications: { title: string; description: string }[];
  diagnosticEnergetique: string;
  calendrierRenovation: string;
  vitrageRecommendation: string;
  boisWhyChoose: string;
  boisHeritage: string;
  boisDepose: string;
}
