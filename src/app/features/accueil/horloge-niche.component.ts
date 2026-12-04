import { Directionality } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CleHoraire, Horaire } from '../../core/models';

/** Géométrie : un arc de cercle (la niche) de centre (160, 150) et de rayon 112 */
const CX = 160;
const CY = 150;
const R = 112;

interface Repere {
  cle: CleHoraire;
  nomAr: string;
  x: number;
  y: number;
  lx: number; // position de l'étiquette
  ly: number;
  passe: boolean;
  prochain: boolean;
}

/**
 * Horloge en niche : les 5 prières sont posées sur l'arc d'une niche,
 * de Fajr (début) à Isha (fin), à la place qui correspond à leur heure.
 * Un remplissage ocre avance au fil de la journée.
 * En arabe (RTL), la journée se lit de droite à gauche.
 */
@Component({
  selector: 'app-horloge-niche',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="-6 -6 332 246" role="img" [attr.aria-label]="description()" focusable="false">
      <!-- La niche -->
      <path d="M36 234V150A124 124 0 0 1 284 150V234Z" class="niche" />
      <path d="M62 234V150A98 98 0 0 1 258 150V234" class="peinture" />
      <!-- Piste et remplissage ocre -->
      <path [attr.d]="arc()" class="piste" />
      <path
        [attr.d]="arc()"
        class="remplissage"
        pathLength="100"
        [style.stroke-dashoffset]="100 - progression() * 100"
      />
      <!-- Repères des prières -->
      @for (r of reperes(); track r.cle) {
        <circle
          [attr.cx]="r.x"
          [attr.cy]="r.y"
          r="6.5"
          class="repere"
          [class.passe]="r.passe"
          [class.prochain]="r.prochain"
        />
        <text [attr.x]="r.lx" [attr.y]="r.ly" class="etiquette" [class.prochain]="r.prochain" text-anchor="middle">
          {{ r.nomAr }}
        </text>
      }
      <!-- Le « soleil » : position actuelle -->
      <circle [attr.cx]="soleil().x" [attr.cy]="soleil().y" r="14" class="halo" />
      <circle [attr.cx]="soleil().x" [attr.cy]="soleil().y" r="7.5" class="soleil" />
      <!-- Heure au cœur de la niche -->
      <text x="160" y="160" class="heure" text-anchor="middle">{{ heure() }}</text>
      <text x="160" y="184" class="legende" text-anchor="middle">{{ legende() }}</text>
      <path d="M160 204l7 9l-7 9l-7-9Z" class="losange" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      max-width: 460px;
      margin: 0 auto;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      overflow: visible;
    }
    .niche {
      fill: var(--surface-2);
      stroke: var(--deco-1);
      stroke-width: 3;
    }
    .peinture {
      fill: none;
      stroke: var(--deco-3);
      stroke-width: 1.8;
      stroke-dasharray: 0.1 6;
      stroke-linecap: round;
    }
    .piste,
    .remplissage {
      fill: none;
      stroke-width: 9;
      stroke-linecap: round;
    }
    .piste {
      stroke: var(--bordure);
    }
    .remplissage {
      stroke: var(--ksar-ocre);
      stroke-dasharray: 100 100;
      transition: stroke-dashoffset 1s linear;
    }
    .repere {
      fill: var(--surface);
      stroke: var(--deco-1);
      stroke-width: 2.5;
    }
    .repere.passe {
      fill: var(--ksar-ocre);
    }
    .repere.prochain {
      fill: var(--actif);
      stroke: var(--actif);
      animation: battement 1.8s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .etiquette {
      font-family: var(--police-arabe);
      font-size: 15px;
      fill: var(--texte-doux);
    }
    .etiquette.prochain {
      fill: var(--texte);
      font-weight: 700;
    }
    .halo {
      fill: var(--ksar-ocre);
      opacity: 0.25;
    }
    .soleil {
      fill: var(--ksar-ocre);
      stroke: var(--surface);
      stroke-width: 2;
    }
    .heure {
      font-family: var(--police-ui);
      font-size: 30px;
      font-weight: 700;
      fill: var(--texte);
      font-variant-numeric: tabular-nums;
    }
    .legende {
      font-size: 12px;
      fill: var(--texte-doux);
    }
    .losange {
      fill: var(--deco-1);
    }
    @keyframes battement {
      50% {
        transform: scale(1.3);
      }
    }
  `
})
export class HorlogeNicheComponent {
  readonly horaires = input.required<Horaire[]>();
  /** Avancement 0 → 1 entre Fajr et Isha */
  readonly progression = input.required<number>();
  readonly maintenant = input.required<Date>();
  readonly prochaine = input<CleHoraire | null>(null);
  readonly heure = input('');
  readonly legende = input('');
  readonly description = input('');

  // Directionality est fourni par la directive « dir » de @angular/cdk/bidi
  private dir = inject(Directionality);
  private readonly rtl = toSignal(this.dir.change, { initialValue: this.dir.value });

  /** Point de l'arc pour un avancement t (0 = début, 1 = fin) */
  private point(t: number, rayon = R): { x: number; y: number } {
    const theta = Math.PI * (1 - t);
    const sens = this.rtl() === 'rtl' ? -1 : 1;
    return { x: CX + sens * rayon * Math.cos(theta), y: CY - rayon * Math.sin(theta) };
  }

  protected readonly arc = computed(() =>
    this.rtl() === 'rtl'
      ? `M${CX + R} ${CY}A${R} ${R} 0 0 0 ${CX - R} ${CY}`
      : `M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}`
  );

  protected readonly reperes = computed<Repere[]>(() => {
    const prieres = this.horaires().filter((h) => h.estPriere);
    const debut = prieres[0]?.date.getTime() ?? 0;
    const fin = prieres.at(-1)?.date.getTime() ?? 1;
    const maintenant = this.maintenant().getTime();
    return prieres.map((h) => {
      const t = (h.date.getTime() - debut) / (fin - debut || 1);
      const p = this.point(t);
      const e = this.point(t, R + 32);
      return {
        cle: h.cle,
        nomAr: h.nomAr,
        x: p.x,
        y: p.y,
        lx: e.x,
        ly: e.y + 5,
        passe: h.date.getTime() <= maintenant,
        prochain: h.cle === this.prochaine()
      };
    });
  });

  protected readonly soleil = computed(() => this.point(this.progression()));
}
