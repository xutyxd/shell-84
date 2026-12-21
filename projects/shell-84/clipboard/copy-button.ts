import { Clipboard } from '@angular/cdk/clipboard';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  _S84ButtonStyles,
  S84ButtonAppearance,
  s84ButtonClasses,
  S84ButtonSize,
} from '@xutyxd/shell-84/button';
import { S84Color, S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

/**
 * Keycap that copies text to the clipboard and confirms with a check mark.
 * Without content it renders as an icon button.
 *
 *   <button [s84CopyButton]="seed" s84FieldAction></button>
 *   <button [s84CopyButton]="codes.join('\n')" appearance="filled">Copy All Codes</button>
 */
@Component({
  selector: 'button[s84CopyButton]',
  exportAs: 's84CopyButton',
  imports: [S84Icon],
  template: `
    <s84-icon>{{ copied() ? 'check' : 'content_copy' }}</s84-icon>
    <span #label class="s84-copy-button__label"><ng-content /></span>
  `,
  styles: `.s84-copy-button__label:empty { display: none; }`,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[class]': 'classes()',
    '[attr.aria-label]': 'hasLabel() ? null : copied() ? intl.copied : intl.copy',
    '(click)': 'copy()',
  },
})
export class S84CopyButton {
  protected readonly intl = inject(S84Intl);
  private readonly clipboard = inject(Clipboard);

  /** Text to copy. */
  readonly text = input.required<string>({ alias: 's84CopyButton' });
  readonly appearance = input<S84ButtonAppearance>('keycap');
  readonly color = input<S84Color>('primary');
  readonly size = input<S84ButtonSize>('md');
  /** How long the confirmation stays, in ms. */
  readonly feedbackDuration = input(1500, { transform: numberAttribute });
  /** Emits whether the copy succeeded. */
  readonly copiedChange = output<boolean>({ alias: 'copied' });

  readonly copied = signal(false);
  protected readonly hasLabel = signal(false);
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly classes = computed(
    () =>
      s84ButtonClasses({
        appearance: this.appearance(),
        color: this.color(),
        size: this.size(),
        icon: !this.hasLabel(),
      }) + ' s84-copy-button',
  );

  constructor() {
    inject(_CdkPrivateStyleLoader).load(_S84ButtonStyles);
    afterNextRender(() => this.hasLabel.set(!!this.label().nativeElement.textContent?.trim()));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  copy(): void {
    const success = this.clipboard.copy(this.text());
    this.copiedChange.emit(success);
    if (!success) return;
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), this.feedbackDuration());
  }
}
