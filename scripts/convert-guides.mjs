import fs from 'fs';
import path from 'path';

const sourceDir = '/Users/wade/Sites/fenetre-haute-garonne.fr/src/content/guides';
const targetDir = '/Users/wade/Sites/fenetre-herault.fr/src/content/guides';

const fileMap = {
  'combien-coute-remplacement-fenetre-toulouse-2026.md': {
    target: 'prix-fenetres-montpellier-2026.md',
    image: '/images/guides/budget-fenetres-montpellier-2026.png',
    titleReplace: 'à Montpellier en 2026',
    descReplace: 'à Montpellier et dans l\'Hérault en 2026.'
  },
  'aides-maprimerenov-eco-ptz-haute-garonne.md': {
    target: 'cumuler-aides-fenetres-herault-cee-maprimerenov.md',
    image: '/images/guides/cumuler-aides-fenetres-herault-cee-maprimerenov.png',
    titleReplace: 'dans l\'Hérault (34)',
    descReplace: 'dans l\'Hérault.'
  },
  'bois-pvc-aluminium-guide-menuisier-toulousain.md': {
    target: 'aluminium-pvc-bord-de-mer-littoral-heraultais.md',
    image: '/images/guides/aluminium-pvc-bord-de-mer-littoral-heraultais.png',
    titleReplace: 'Aluminium ou PVC en bord de mer : le choix crucial pour le littoral héraultais',
    descReplace: 'Découvrez si l\'aluminium ou le PVC convient le mieux face au vent, au soleil et aux embruns du littoral de l\'Hérault.'
  },
  'maison-brique-toulousaine-choix-materiau-fenetre.md': {
    target: 'renovation-fenetres-patrimoine-ecusson-montpellier-abf.md',
    image: '/images/guides/renovation-fenetres-patrimoine-ecusson-montpellier-abf.png',
    titleReplace: 'Fenêtres et patrimoine : rénover dans l\'Écusson de Montpellier sans enfreindre les règles ABF',
    descReplace: 'Le guide complet pour choisir vos fenêtres bois ou alu sous les contraintes ABF de l\'Écusson de Montpellier.'
  },
  'remplacement-fenetre-copropriete-toulouse-syndic.md': {
    target: 'baie-vitree-coulissante-galandage-villa-mediterraneenne.md',
    image: '/images/guides/baie-vitree-coulissante-galandage-villa-mediterraneenne.png',
    titleReplace: 'Baie vitrée coulissante à galandage : le guide complet pour les villas méditerranéennes',
    descReplace: 'Comment installer et choisir une baie vitrée à galandage pour ouvrir votre salon sur le jardin dans l\'Hérault.'
  },
  'impact-dpe-interdiction-location-fenetres-toulouse.md': {
    target: 'performance-thermique-dpe-changement-fenetres-herault.md',
    image: '/images/guides/performance-thermique-dpe-changement-fenetres-herault.png',
    titleReplace: 'Performance thermique et DPE : quel impact réel du changement de fenêtres sur votre étiquette ?',
    descReplace: 'Estimez le gain thermique de nouvelles fenêtres sur votre DPE pour valoriser votre logement dans l\'Hérault.'
  },
  'vent-d-autan-menuiseries-classement-aev-haute-garonne.md': {
    target: 'choisir-menuisier-rge-herault-certifications-pieges.md',
    image: '/images/guides/choisir-menuisier-rge-herault-certifications-pieges.png',
    titleReplace: 'Comment choisir son menuisier RGE dans l\'Hérault : certifications, assurances et pièges à éviter',
    descReplace: 'Suivez nos conseils pour sélectionner un poseur qualifié RGE, vérifier Qualibat et éviter les arnaques dans le 34.'
  },
  'fenetres-anti-chaleur-vitrage-controle-solaire-toulouse.md': {
    target: 'vitrage-controle-solaire-anti-canicule-herault.md',
    image: '/images/guides/vitrage-controle-solaire-anti-canicule-herault.png',
    titleReplace: 'Vitrage à contrôle solaire : la solution anti-canicule pour vos fenêtres dans le 34',
    descReplace: 'Découvrez comment le double vitrage à contrôle solaire protège votre maison contre les chaleurs extrêmes de l\'Hérault.'
  }
};

console.log('Converting guides...');
fs.mkdirSync(targetDir, { recursive: true });

for (const [sourceFile, meta] of Object.entries(fileMap)) {
  const sourcePath = path.join(sourceDir, sourceFile);
  if (!fs.existsSync(sourcePath)) {
    console.warn(`Source guide not found: ${sourceFile}`);
    continue;
  }

  let text = fs.readFileSync(sourcePath, 'utf8');

  // Convert generic text
  text = text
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

  // Replace frontmatter image
  text = text.replace(/image:\s*".+?"/, `image: "${meta.image}"`);

  // Custom replacements inside specific guides to match Hérault spec details
  if (sourceFile === 'bois-pvc-aluminium-guide-menuisier-toulousain.md') {
    // Alu vs PVC bord de mer littoral héraultais
    text = text.replace(/title:\s*".+?"/, `title: "${meta.titleReplace}"`);
    text = text.replace(/description:\s*".+?"/, `description: "${meta.descReplace}"`);
    text = text.replace(/imageAlt:\s*".+?"/, `imageAlt: "Vue mer depuis un salon équipé de grandes fenêtres"`);
  } else if (sourceFile === 'maison-brique-toulousaine-choix-materiau-fenetre.md') {
    // Rénover dans l'Écusson de Montpellier sans enfreindre les règles ABF
    text = text.replace(/title:\s*".+?"/, `title: "${meta.titleReplace}"`);
    text = text.replace(/description:\s*".+?"/, `description: "${meta.descReplace}"`);
    text = text.replace(/imageAlt:\s*".+?"/, `imageAlt: "Hôtel particulier à Montpellier avec fenêtres bois rénovées"`);
  } else if (sourceFile === 'remplacement-fenetre-copropriete-toulouse-syndic.md') {
    // Baie vitrée coulissante à galandage pour villas méditerranéennes
    text = text.replace(/title:\s*".+?"/, `title: "${meta.titleReplace}"`);
    text = text.replace(/description:\s*".+?"/, `description: "${meta.descReplace}"`);
    text = text.replace(/imageAlt:\s*".+?"/, `imageAlt: "Baie vitrée coulissante s'ouvrant entièrement sur un jardin méditerranéen"`);
    // Adjust sections to focus on sliding and galandage rather than syndic
    text = text
      .replace(/## 1. Copropriété/g, '## 1. Qu\'est-ce que le galandage ?')
      .replace(/## 2. Démarches syndic/g, '## 2. Avantages pour les villas méditerranéennes')
      .replace(/## 3. Autorisations mairie/g, '## 3. Coût de pose et finitions alu');
  } else if (sourceFile === 'impact-dpe-interdiction-location-fenetres-toulouse.md') {
    text = text.replace(/title:\s*".+?"/, `title: "${meta.titleReplace}"`);
    text = text.replace(/description:\s*".+?"/, `description: "${meta.descReplace}"`);
    text = text.replace(/imageAlt:\s*".+?"/, `imageAlt: "Diagnostic performance énergétique avec icône fenêtre"`);
  } else if (sourceFile === 'vent-d-autan-menuiseries-classement-aev-haute-garonne.md') {
    text = text.replace(/title:\s*".+?"/, `title: "${meta.titleReplace}"`);
    text = text.replace(/description:\s*".+?"/, `description: "${meta.descReplace}"`);
    text = text.replace(/imageAlt:\s*".+?"/, `imageAlt: "Artisan menuisier RGE avec son équipement dans son atelier"`);
  } else if (sourceFile === 'fenetres-anti-chaleur-vitrage-controle-solaire-toulouse.md') {
    text = text.replace(/title:\s*".+?"/, `title: "${meta.titleReplace}"`);
    text = text.replace(/description:\s*".+?"/, `description: "${meta.descReplace}"`);
    text = text.replace(/imageAlt:\s*".+?"/, `imageAlt: "Schéma technique des rayons du soleil rebondissant sur du double vitrage traité"`);
  } else {
    // Normal budget/aides guides
    text = text.replace(/title:\s*".+?Toulouse.+?"/, `title: "${text.match(/title:\s*"(.+?)"/)[1].replace(/Toulouse/g, 'Montpellier')}"`);
    text = text.replace(/title:\s*".+?Haute-Garonne.+?"/, `title: "${text.match(/title:\s*"(.+?)"/)[1].replace(/Haute-Garonne/g, 'Hérault')}"`);
  }

  const targetPath = path.join(targetDir, meta.target);
  fs.writeFileSync(targetPath, text, 'utf8');
  console.log(`Converted and saved: ${meta.target}`);
}

console.log('All 8 guides successfully generated!');
