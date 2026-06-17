#!/usr/bin/env node
/**
 * Enriches communes.json with calculated SEO-unique fields for Hérault (34):
 * - distanceMontpellier (distance to Montpellier center - Place de la Comédie)
 * - windExposure (wind exposure level, regarding Tramontane, Marin, and sea spray)
 * - secteurSauvegarde (whether it falls under ABF regulations)
 * - profilCommune (textual profile)
 * - marcheImmobilier (real estate market description)
 * - tauxMaisonLabel (housing description)
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const communesPath = resolve(__dirname, '../src/data/communes.json');
const communes = JSON.parse(readFileSync(communesPath, 'utf-8'));

// Montpellier center coordinates (Place de la Comédie)
const MONTPELLIER_LAT = 43.608248;
const MONTPELLIER_LON = 3.876733;

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getProfilCommune(pop, slug) {
  if (slug === 'montpellier') return 'métropole régionale majeure et premier pôle économique du Languedoc';
  if (slug === 'beziers') return 'deuxième ville du département et pôle historique viticole';
  if (slug === 'sete') return 'cité maritime singulière et port de commerce historique';
  if (['agde', 'palavas-les-flots', 'la-grande-motte'].includes(slug)) return 'station balnéaire phare du littoral héraultais';
  if (['castelnau-le-lez', 'lattes', 'perols', 'juvignac'].includes(slug)) return 'commune résidentielle très prisée de la première couronne montpelliéraine';
  if (pop >= 15000) return 'ville moyenne dynamique de l\'Hérault';
  if (pop >= 5000) return 'commune périurbaine en pleine croissance démographique';
  if (pop >= 2000) return 'bourg héraultais typique entouré de vignobles';
  return 'commune ou village résidentiel du 34';
}

function getMarcheImmobilier(prixM2) {
  if (!prixM2) return 'non renseigné';
  if (prixM2 >= 4000) return 'très recherché et haut de gamme (littoral ou première couronne)';
  if (prixM2 >= 3200) return 'dynamique et attractif (bassin montpelliérain)';
  if (prixM2 >= 2400) return 'stable et équilibré';
  return 'accessible (arrière-pays ou bassin biterrois)';
}

function getTauxMaisonLabel(pct) {
  if (pct === undefined || pct === null) return 'mixte';
  if (pct >= 85) return 'très majoritairement composé de villas individuelles et de mas traditionnels';
  if (pct >= 65) return 'principalement composé de maisons individuelles et de pavillons récents';
  if (pct >= 45) return 'mixte et équilibré entre appartements et maisons de village';
  if (pct >= 25) return 'majoritairement collectif avec des résidences récentes et appartements de vacances';
  return 'très dense et à forte dominante d\'habitat collectif (cœur de métropole)';
}

function getWindExposure(longitude, latitude, slug) {
  const coastalSlugs = new Set(['sete', 'agde', 'palavas-les-flots', 'la-grande-motte', 'frontignan', 'marseillan', 'meze', 'perols', 'lattes']);
  
  if (coastalSlugs.has(slug)) {
    return 'Très élevé (Exposition directe aux vents marins, sel et embruns corrosifs)';
  }
  
  // Western plain of Hérault is highly exposed to the Tramontane
  if (longitude < 3.4) {
    return 'Élevé (Couloir de la Tramontane - Bassin de Béziers)';
  }
  
  if (['montpellier', 'castelnau-le-lez', 'juvignac', 'saint-jean-de-vedas'].includes(slug)) {
    return 'Modéré à Fort (Soumis aux rafales de Tramontane et aux épisodes méditerranéens)';
  }
  
  return 'Modéré (Partiellement abrité dans l\'arrière-pays ou en fond de vallée)';
}

function getSecteurSauvegarde(slug) {
  const protectedZones = new Set([
    'montpellier', 'pezenas', 'lodeve', 'beziers', 'sete', 'agde', 'clermont-l-herault'
  ]);
  return protectedZones.has(slug);
}

let enriched = 0;
for (const c of communes) {
  // Distance to Montpellier
  if (c.latitude && c.longitude) {
    c.distanceMontpellier = Math.round(haversineKm(c.latitude, c.longitude, MONTPELLIER_LAT, MONTPELLIER_LON) * 10) / 10;
  } else {
    c.distanceMontpellier = null;
  }

  // Wind exposure
  c.windExposure = getWindExposure(c.longitude, c.latitude, c.slug);

  // Sector protected by Architectes des Bâtiments de France (ABF)
  c.secteurSauvegarde = getSecteurSauvegarde(c.slug);

  // Commune profile label
  c.profilCommune = getProfilCommune(c.population, c.slug);

  // Real estate market tier
  c.marcheImmobilier = getMarcheImmobilier(c.prixM2Moyen);

  // Housing type label
  c.tauxMaisonLabel = getTauxMaisonLabel(c.logementsMaison);

  enriched++;
}

writeFileSync(communesPath, JSON.stringify(communes, null, 2) + '\n', 'utf-8');
console.log(`✅ Enriched ${enriched} communes with Hérault (34) SEO data fields.`);

// Print sample
const sample = communes[0]; // Montpellier
console.log(`\nSample (${sample.nom}):`);
console.log(`  distanceMontpellier: ${sample.distanceMontpellier} km`);
console.log(`  windExposure: ${sample.windExposure}`);
console.log(`  secteurSauvegarde: ${sample.secteurSauvegarde}`);
console.log(`  profilCommune: ${sample.profilCommune}`);
console.log(`  marchéImmobilier: ${sample.marcheImmobilier}`);
console.log(`  tauxMaisonLabel: ${sample.tauxMaisonLabel}`);
