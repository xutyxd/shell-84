import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { _S84ButtonStyles, S84ButtonAppearance, s84ButtonClasses } from '@xutyxd/shell-84/button';
import { S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

/**
 * Keycap that reveals or hides a password input.
 *
 *   <input s84Input mono type="password" #secret />
 *   <button s84PasswordToggle s84FieldAction [for]="secret"></button>
 */
@Component({
  selector: 'button[s84PasswordToggle]',
  exportAs: 's84PasswordToggle',
  imports: [S84Icon],
  template: `<s84-icon>{{ visible() ? 'visibility_off' : 'visibility' }}</s84-icon>`,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[class]': 'classes()',
    '[attr.aria-label]': 'visible() ? intl.hidePassword : intl.showPassword',
    '[attr.aria-pressed]': 'visible()',
    '[attr.aria-controls]': 'for().id || null',
    '(click)': 'toggle()',
  },
})
export class S84PasswordToggle {
  protected readonly intl = inject(S84Intl);

  /** The password input to control. */
  readonly for = input.required<HTMLInputElement>();
  readonly appearance = input<S84ButtonAppearance>('keycap');
  readonly visible = signal(false);

  protected readonly classes = computed(() =>
    s84ButtonClasses({ appearance: this.appearance(), icon: true }),
  );

  constructor() {
    inject(_CdkPrivateStyleLoader).load(_S84ButtonStyles);
  }

  toggle(): void {
    const visible = !this.visible();
    this.visible.set(visible);
    this.for().type = visible ? 'text' : 'password';
  }
}
