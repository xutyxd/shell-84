import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass, S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

const DEFAULT_ICONS: Record<S84Color, string> = {
  primary: 'check_circle',
  secondary: 'info',
  tertiary: 'warning',
  error: 'error',
  neutral: 'info',
};

/**
 * Inline banner that states the issue and the next action.
 *
 *   <s84-alert color="error" heading="ERR-401 // Credential mismatch" dismissible>
 *     Passphrase did not match this identifier. Retry or trigger recovery.
 *   </s84-alert>
 */
@Component({
  selector: 's84-alert',
  exportAs: 's84Alert',
  imports: [S84Icon],
  template: `
    @if (iconName()) {
      <s84-icon class="s84-alert__icon" [size]="18">{{ iconName() }}</s84-icon>
    }
    <div class="s84-alert__body">
      @if (heading()) {
        <span class="s84-alert__heading">{{ heading() }}</span>
      }
      <div class="s84-alert__text"><ng-content /></div>
    </div>
    <ng-content select="[s84AlertAction]" />
    @if (dismissible()) {
      <button type="button" class="s84-alert__close" [attr.aria-label]="intl.dismiss" (click)="dismiss()">
        <s84-icon [size]="18">close</s84-icon>
      </button>
    }
  `,
  styleUrl: 'alert.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"s84-alert " + colorClass()',
    '[attr.role]': 'color() === "error" || color() === "tertiary" ? "alert" : "status"',
    '[hidden]': 'dismissed()',
  },
})
export class S84Alert {
  protected readonly intl = inject(S84Intl);

  readonly color = input<S84Color>('secondary');
  /** Silkscreen heading, e.g. `ERR-401 // CREDENTIAL MISMATCH`. */
  readonly heading = input('');
  /** Material Symbols name. Defaults to one per color; pass `''` to hide it. */
  readonly icon = input<string | null>(null);
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissed = signal(false);
  readonly closed = output<void>();

  protected readonly colorClass = computed(() => s84ColorClass(this.color()));
  protected readonly iconName = computed(() => this.icon() ?? DEFAULT_ICONS[this.color()]);

  dismiss(): void {
    this.dismissed.set(true);
    this.closed.emit();
  }

  /** Shows the alert again after it was dismissed. */
  show(): void {
    this.dismissed.set(false);
  }
}
