import { _IdGenerator } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { S84Intl } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD, S84FormFieldControl, S84FormFieldRef } from './form-field-control';

/** Silkscreen label of a field, e.g. `ID-01 // Email or identifier`. */
@Directive({ selector: 's84-label', host: { class: 's84-label' } })
export class S84Label {}

/** Helper text under the field. */
@Directive({
  selector: 's84-hint',
  host: {
    class: 's84-hint',
    '[id]': 'id()',
    '[class.s84-hint--end]': 'align() === "end"',
  },
})
export class S84Hint {
  readonly id = input(inject(_IdGenerator).getId('s84-hint-'));
  readonly align = input<'start' | 'end'>('start');
}

/** Error message, shown instead of the hints while the control is in error state. */
@Directive({
  selector: 's84-error',
  host: { class: 's84-error', '[id]': 'id()', 'aria-atomic': 'true' },
})
export class S84Error {
  readonly id = input(inject(_IdGenerator).getId('s84-error-'));
}

/**
 * Labelled field with hints and errors around a control (`s84Input`, select, chips, OTP…).
 *
 *   <s84-form-field>
 *     <s84-label>ID-01 // Email or identifier</s84-label>
 *     <a s84LabelAside href="/recovery">Reset passphrase</a>
 *     <s84-icon s84Prefix>mail</s84-icon>
 *     <input s84Input type="email" formControlName="email" />
 *     <button s84FieldAction s84PasswordToggle [for]="pwd"></button>
 *     <s84-hint>We never share it.</s84-hint>
 *     <s84-error>Enter a valid email.</s84-error>
 *   </s84-form-field>
 *
 * Slots: `s84Prefix` / `s84Suffix` sit inside the well, `s84FieldAction` keycaps sit next to it,
 * `s84LabelAside` sits on the label row.
 */
@Component({
  selector: 's84-form-field',
  exportAs: 's84FormField',
  template: `
    <div class="s84-form-field__header" [hidden]="!label()">
      @if (control().labelable) {
        <label class="s84-form-field__label" [id]="labelId" [attr.for]="control().id()">
          <ng-container *ngTemplateOutlet="labelContent" />
        </label>
      } @else {
        <span class="s84-form-field__label" [id]="labelId" (click)="focusControl($event)">
          <ng-container *ngTemplateOutlet="labelContent" />
        </span>
      }
      <ng-content select="[s84LabelAside]" />
    </div>
    <ng-template #labelContent>
      <ng-content select="s84-label" />
      @if (control().required() && !hideRequiredMarker()) {
        <span class="s84-form-field__required" aria-hidden="true">*</span>
      }
    </ng-template>
    <div class="s84-form-field__row">
      <div class="s84-form-field__box" #box (click)="control().onContainerClick($event)">
        <ng-content select="[s84Prefix]" />
        <div class="s84-form-field__infix"><ng-content /></div>
        <ng-content select="[s84Suffix]" />
      </div>
      <ng-content select="[s84FieldAction]" />
    </div>
    <div class="s84-form-field__subscript" [hidden]="!hasSubscript()">
      <div class="s84-form-field__errors" [hidden]="!control().errorState()">
        <ng-content select="s84-error" />
      </div>
      <div class="s84-form-field__hints" [hidden]="control().errorState()">
        <ng-content select="s84-hint" />
      </div>
    </div>
  `,
  imports: [NgTemplateOutlet],
  styleUrl: 'form-field.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: S84_FORM_FIELD, useExisting: S84FormField }],
  host: {
    class: 's84-form-field',
    '[class.s84-form-field--focused]': 'control().focused()',
    '[class.s84-form-field--invalid]': 'control().errorState()',
    '[class.s84-form-field--disabled]': 'control().disabled()',
    '[class.s84-form-field--bare]': 'control().bare',
  },
})
export class S84FormField implements S84FormFieldRef {
  protected readonly intl = inject(S84Intl);
  readonly labelId = inject(_IdGenerator).getId('s84-label-');

  /** Hides the `*` added to required fields. */
  readonly hideRequiredMarker = input(false);

  protected readonly control = contentChild.required(S84FormFieldControl);
  protected readonly label = contentChild(S84Label);
  private readonly hints = contentChildren(S84Hint, { descendants: true });
  private readonly errors = contentChildren(S84Error, { descendants: true });
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');

  protected readonly hasSubscript = computed(() => this.hints().length + this.errors().length > 0);

  constructor() {
    effect(() => {
      const source = this.control().errorState() ? this.errors() : this.hints();
      this.control().setDescribedByIds(source.map((item) => item.id()));
    });
  }

  connectionElement(): ElementRef<HTMLElement> {
    return this.box();
  }

  protected focusControl(event: MouseEvent): void {
    this.control().onContainerClick(event);
  }
}
