import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { S84_OPTGROUP } from './option';

/** Groups options under a silkscreen label. */
@Component({
  selector: 's84-optgroup',
  exportAs: 's84Optgroup',
  template: `
    <span class="s84-optgroup__label" [id]="labelId" role="presentation">{{ label() }}</span>
    <ng-content select="s84-option" />
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: S84_OPTGROUP, useExisting: S84Optgroup }],
  host: {
    role: 'group',
    class: 's84-optgroup',
    '[attr.aria-labelledby]': 'labelId',
    '[attr.aria-disabled]': 'disabled()',
  },
})
export class S84Optgroup {
  readonly label = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly labelId = inject(_IdGenerator).getId('s84-optgroup-label-');
}
