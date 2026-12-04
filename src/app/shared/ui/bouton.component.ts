import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type VarianteBouton = 'plein' | 'contour' | 'discret';

/**
 * Bouton maison, posé sur un vrai <button> ou <a> (accessibilité native) :
 *   <button type="button" appBouton variante="contour">…</button>
 */
@Component({
  // Sélecteur d'attribut voulu : on garde un vrai <button>/<a> pour l'accessibilité
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[appBouton], a[appBouton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'bouton', '[class]': '"bouton--" + variante()' },
  template: `<ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 8px 18px;
      border-radius: 999px;
      border: 2px solid transparent;
      font-weight: 700;
      font-size: 0.95rem;
      text-decoration: none;
      cursor: pointer;
      transition:
        transform var(--duree) var(--courbe),
        background-color var(--duree),
        color var(--duree);
      -webkit-tap-highlight-color: transparent;
    }
    :host(:active) {
      transform: scale(0.97);
    }
    :host([disabled]) {
      opacity: 0.55;
      cursor: not-allowed;
    }
    :host(.bouton--plein) {
      background: var(--accent);
      color: var(--accent-texte);
    }
    :host(.bouton--plein:hover) {
      filter: brightness(1.08);
    }
    :host(.bouton--contour) {
      background: transparent;
      border-color: var(--accent-lien);
      color: var(--accent-lien);
    }
    :host(.bouton--contour:hover) {
      background: var(--surface-2);
    }
    :host(.bouton--discret) {
      background: transparent;
      color: var(--texte-doux);
      padding-inline: 10px;
    }
    :host(.bouton--discret:hover) {
      background: var(--surface-2);
    }
  `
})
export class BoutonComponent {
  readonly variante = input<VarianteBouton>('plein');
}
