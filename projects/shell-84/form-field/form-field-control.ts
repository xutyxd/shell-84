import { ElementRef, InjectionToken, Signal } from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Contract between `<s84-form-field>` and the control it wraps. Implement it (and provide it
 * with `{ provide: S84FormFieldControl, useExisting: MyControl }`) to build custom fields.
 */
export abstract class S84FormFieldControl {
  /** Element id, used by the label's `for` attribute. */
  abstract readonly id: Signal<string>;
  abstract readonly focused: Signal<boolean>;
  abstract readonly empty: Signal<boolean>;
  abstract readonly required: Signal<boolean>;
  abstract readonly disabled: Signal<boolean>;
  abstract readonly errorState: Signal<boolean>;
  abstract readonly ngControl: NgControl | null;
  /** When true the control draws its own deck well and the field box is not rendered. */
  readonly bare?: boolean;
  /** Native labelable element. Without it the label is linked through `aria-labelledby`. */
  readonly labelable?: boolean;
  abstract setDescribedByIds(ids: string[]): void;
  abstract onContainerClick(event: MouseEvent): void;
}

/** What a field exposes to the controls inside it. */
export interface S84FormFieldRef {
  readonly labelId: string;
  /** Element overlays (select panel, autocomplete, calendar) align to. */
  readonly connectionElement: () => ElementRef<HTMLElement>;
}

export const S84_FORM_FIELD = new InjectionToken<S84FormFieldRef>('S84_FORM_FIELD');
