import { booleanAttribute, ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

/** 1px seam between sections. */
@Component({
  selector: 's84-divider',
  template: '',
  styles: `
    .s84-divider {
      display: block;
      margin: 0;
      border-top: 1px solid var(--s84-outline-variant);
    }
    .s84-divider--strong { border-color: var(--s84-outline); }
    .s84-divider--vertical {
      align-self: stretch;
      border-top: 0;
      border-inline-start: 1px solid var(--s84-outline-variant);
    }
    .s84-divider--vertical.s84-divider--strong { border-color: var(--s84-outline); }
    .s84-divider--inset { margin-inline-start: var(--s84-space-2xl); }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'separator',
    class: 's84-divider',
    '[attr.aria-orientation]': 'vertical() ? "vertical" : "horizontal"',
    '[class.s84-divider--vertical]': 'vertical()',
    '[class.s84-divider--inset]': 'inset()',
    '[class.s84-divider--strong]': 'strong()',
  },
})
export class S84Divider {
  readonly vertical = input(false, { transform: booleanAttribute });
  readonly inset = input(false, { transform: booleanAttribute });
  /** Uses the chassis outline instead of the softer outline-variant. */
  readonly strong = input(false, { transform: booleanAttribute });
}
