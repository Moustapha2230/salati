// ─────────────────────────────────────────────────────────────
//  Géométrie de la scène du ksar (écran d'ouverture).
//  Calculée une fois en TypeScript pour garder le gabarit lisible.
//  Repère : viewBox 400 × 300, le sol est à y = 250.
// ─────────────────────────────────────────────────────────────

export const SOL = 250;

export interface Maison {
  mur: string;
  ombre: string;
  creneaux: string;
  porte: string;
  cadrePorte: string;
  triangles: string;
  fenetres: { x: number; y: number }[];
}

interface Plan {
  x: number;
  largeur: number;
  haut: number;
  porte: number; // centre de la porte
  fenetres: { x: number; y: number }[];
}

const PLANS: Plan[] = [
  {
    x: 22,
    largeur: 82,
    haut: 172,
    porte: 52,
    fenetres: [
      { x: 32, y: 190 },
      { x: 84, y: 190 }
    ]
  },
  { x: 104, largeur: 62, haut: 190, porte: 140, fenetres: [{ x: 112, y: 206 }] },
  { x: 236, largeur: 64, haut: 186, porte: 262, fenetres: [{ x: 282, y: 202 }] },
  {
    x: 300,
    largeur: 80,
    haut: 168,
    porte: 326,
    fenetres: [
      { x: 352, y: 184 },
      { x: 352, y: 212 }
    ]
  }
];

/** Créneaux pointus, comme sur les toits de Chinguetti et Ouadane */
function creneaux(x: number, largeur: number, haut: number): string {
  let d = '';
  for (let cx = x + 3; cx + 6 <= x + largeur - 2; cx += 11) {
    d += `M${cx} ${haut + 8}V${haut + 2}L${cx + 3} ${haut - 1}L${cx + 6} ${haut + 2}V${haut + 8}Z`;
  }
  return d;
}

function maison(p: Plan): Maison {
  const { x, largeur, haut, porte } = p;
  return {
    mur: `M${x} ${SOL}V${haut + 7}H${x + largeur}V${SOL}Z`,
    ombre: `M${x + largeur - 7} ${SOL}V${haut + 7}H${x + largeur}V${SOL}Z`,
    creneaux: creneaux(x, largeur, haut),
    // porte basse arrondie
    porte: `M${porte - 7} ${SOL}V${SOL - 15}A7 7 0 0 1 ${porte + 7} ${SOL - 15}V${SOL}Z`,
    // encadrement peint à la chaux, comme à Oualata
    cadrePorte: `M${porte - 10.5} ${SOL}V${SOL - 15}A10.5 10.5 0 0 1 ${porte + 10.5} ${SOL - 15}V${SOL}`,
    triangles: [-8, -2, 4].map((dx) => `M${porte + dx} ${SOL - 29}l2 -5l2 5Z`).join(''),
    fenetres: p.fenetres
  };
}

export const MAISONS: Maison[] = PLANS.map(maison);

/** Minaret carré de Chinguetti, légèrement effilé */
export const MINARET = {
  corps: 'M185 250L189 97H211L215 250Z',
  ombre: 'M207 250L205 97H211L215 250Z',
  creneaux: [189, 194.5, 200, 205.5, 211].map((x) => `M${x - 2.2} 98L${x} 90L${x + 2.2} 98Z`).join(''),
  /** Œufs d'autruche au sommet : un par prière */
  oeufs: [189, 194.5, 200, 205.5, 211].map((x) => ({ x, y: 86.5 })),
  meurtrieres: [125, 160, 195].map((y) => ({ x: 198.5, y })),
  /** Assises de pierre : lignes horizontales et joints décalés d'une rangée à l'autre */
  assises: ((): string => {
    let d = '';
    let rang = 0;
    for (let y = 106; y < 248; y += 8) {
      const t = (y - 97) / (250 - 97); // effilement : largeur à cette hauteur
      const g = 189 - 4 * t;
      const dr = 211 + 4 * t;
      d += `M${g.toFixed(1)} ${y}H${dr.toFixed(1)}`;
      for (let x = g + (rang % 2 ? 4 : 8); x < dr - 2; x += 8) d += `M${x.toFixed(1)} ${y}v-8`;
      rang++;
    }
    return d;
  })()
};

/** Mosquée basse au pied du minaret */
export const MOSQUEE = {
  mur: 'M160 250V210H240V250Z',
  creneaux: creneaux(160, 80, 203),
  porte: 'M222 250V238A6 6 0 0 1 234 238V250Z'
};

/** Quelques étoiles dans le ciel */
export const ETOILES = [
  { x: 40, y: 40, r: 1.2 },
  { x: 92, y: 70, r: 0.9 },
  { x: 150, y: 28, r: 1.1 },
  { x: 250, y: 46, r: 0.8 },
  { x: 372, y: 108, r: 1 },
  { x: 205, y: 66, r: 0.7 }
];
