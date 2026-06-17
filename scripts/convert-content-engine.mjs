import fs from 'fs';
import path from 'path';

const sourceFile = '/Users/wade/Sites/fenetre-haute-garonne.fr/src/lib/contentEngine.ts';
const targetFile = '/Users/wade/Sites/fenetre-herault.fr/src/lib/contentEngine.ts';

console.log('Reading source contentEngine.ts...');
let content = fs.readFileSync(sourceFile, 'utf8');

// Perform global replacements
console.log('Running replacements...');
content = content
  .replace(/\/\/ Programmatic Content Engine - Haute-Garonne \(31\) - Fenêtres/g, '// Programmatic Content Engine - Hérault (34) - Fenêtres')
  .replace(/Haute-Garonne/g, 'Hérault')
  .replace(/haute-garonne/g, 'herault')
  .replace(/toulousain/g, 'héraultais')
  .replace(/toulousaine/g, 'héraultaise')
  .replace(/toulousains/g, 'héraultais')
  .replace(/toulousaines/g, 'héraultais')
  .replace(/Toulouse/g, 'Montpellier')
  .replace(/toulouse/g, 'montpellier')
  .replace(/\b31\b/g, '34')
  .replace(/vent d'autan/gi, 'Tramontane')
  .replace(/vent d’autan/gi, 'Tramontane')
  .replace(/l'autan/gi, 'la Tramontane')
  .replace(/l’autan/gi, 'la Tramontane')
  .replace(/brique rose/gi, 'garrigue méditerranéenne')
  .replace(/briques roses/gi, 'villa languedocienne')
  .replace(/brique/gi, 'pierre calcaire')
  .replace(/briques/gi, 'pierres')
  .replace(/Comminges/g, 'Pic Saint-Loup')
  .replace(/Lauragais/g, 'littoral héraultais')
  .replace(/lauragaise/g, 'littorale')
  .replace(/lauragaises/g, 'littorales')
  .replace(/pose-fenetre/g, 'installation-fenetre')
  .replace(/fenetre-bois/g, 'baie-vitree')
  .replace(/menuisier-certifie/g, 'pro-rge');

// Update Guide URL mappings
content = content
  .replace(/\/guides\/combien-coute-remplacement-fenetre-toulouse-2026\//g, '/guides/prix-fenetres-montpellier-2026/')
  .replace(/\/guides\/aides-maprimerenov-eco-ptz-haute-garonne\//g, '/guides/cumuler-aides-fenetres-herault-cee-maprimerenov/')
  .replace(/\/guides\/bois-pvc-aluminium-guide-menuisier-toulousain\//g, '/guides/aluminium-pvc-bord-de-mer-littoral-heraultais/')
  .replace(/\/guides\/maison-brique-toulousaine-choix-materiau-fenetre\//g, '/guides/renovation-fenetres-patrimoine-ecusson-montpellier-abf/')
  .replace(/\/guides\/remplacement-fenetre-copropriete-toulouse-syndic\//g, '/guides/baie-vitree-coulissante-galandage-villa-mediterraneenne/')
  .replace(/\/guides\/impact-dpe-interdiction-location-fenetres-toulouse\//g, '/guides/performance-thermique-dpe-changement-fenetres-herault/')
  .replace(/\/guides\/vent-d-autan-menuiseries-classement-aev-haute-garonne\//g, '/guides/choisir-menuisier-rge-herault-certifications-pieges/')
  .replace(/\/guides\/fenetres-anti-chaleur-vitrage-controle-solaire-toulouse\//g, '/guides/vitrage-controle-solaire-anti-canicule-herault/');

// Rewrite getLocalAgency mapping for Hérault (34)
const newLocalAgency = `export function getLocalAgency(slug: string): { name: string; detail: string } {
  const montpellierMetropoleSlugs = new Set([
    'montpellier', 'castelnau-le-lez', 'lattes', 'perols', 'saint-jean-de-vedas',
    'villeneuve-les-maguelone', 'juvignac', 'clapiers', 'castries', 'grabels',
    'vendargues', 'baillargues', 'pignan', 'cournonterral', 'cournonsec',
    'fabregues', 'jacou'
  ]);

  if (montpellierMetropoleSlugs.has(slug)) {
    return {
      name: "l'ALEC de Montpellier Méditerranée Métropole",
      detail: "l'Agence Locale de l'Énergie et du Climat qui gère le guichet France Rénov' du bassin montpelliérain"
    };
  }
  return {
    name: "le guichet France Rénov' de l'Hérault",
    detail: "le service public départemental d'accompagnement pour l'amélioration de l'habitat et les subventions MaPrimeRénov'"
  };
}`;

content = content.replace(/export function getLocalAgency[\s\S]+?return \{\s+name: "le guichet France Rénov' de l'Hérault",\s+detail: "le service public départemental d'accompagnement pour l'amélioration de l'habitat et les subventions MaPrimeRénov'"\s+\};\s+\}/, newLocalAgency);

// Rewrite getAnecdotePatrimoine custom anecdotes for Hérault (34)
const newAnecdotes = `export function getAnecdotePatrimoine(slug: string, nom: string, commune: Commune): string {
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
  }`;

content = content.replace(/export function getAnecdotePatrimoine[\s\S]+?return genericAnecdotes\[Math\.abs\(hashVal\) % genericAnecdotes\.length\];\s+\}/, (match) => {
  // We keep the generic anecdotes fallback code at the end
  const genericFallback = match.substring(match.indexOf('const genericAnecdotes = ['));
  return newAnecdotes + '\n\n' + genericFallback;
});

// Fix any population check references
content = content.replace(/commune\.population > 400000/g, 'commune.population > 250000'); // Montpellier population is ~310k

// Make sure target folder exists
fs.mkdirSync(path.dirname(targetFile), { recursive: true });
fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully wrote Hérault contentEngine.ts!');
