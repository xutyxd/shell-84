import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { AbstractControl, FormGroupDirective, NgControl, NgForm, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';

/** Decides when a form control shows its error state. */
@Injectable({ providedIn: 'root' })
export class S84ErrorStateMatcher {
  isErrorState(control: AbstractControl | null, form: FormGroupDirective | NgForm | null): boolean {
    return !!(control && control.invalid && (control.touched || form?.submitted));
  }
}

/** Shows errors as soon as the control is dirty. */
@Injectable({ providedIn: 'root' })
export class S84ShowOnDirtyErrorStateMatcher extends S84ErrorStateMatcher {
  override isErrorState(control: AbstractControl | null, form: FormGroupDirective | NgForm | null) {
    return !!(control && control.invalid && (control.dirty || form?.submitted));
  }
}

/**
 * Mirrors the state of a form control into signals: `errorState`, `disabled` and `required`
 * (from `Validators.required`). Call `update()` from `ngDoCheck`; it also follows control events
 * and form submits that happen outside change detection.
 */
export class S84ControlStateTracker {
  readonly errorState = signal(false);
  readonly disabled = signal(false);
  readonly required = signal(false);
  matcher: S84ErrorStateMatcher | null = null;
  private control: AbstractControl | null = null;
  private controlSub = Subscription.EMPTY;
  private readonly formSub: Subscription;

  constructor(
    private readonly defaultMatcher: S84ErrorStateMatcher,
    readonly ngControl: NgControl | null,
    private readonly parentFormGroup: FormGroupDirective | null,
    private readonly parentForm: NgForm | null,
    destroyRef: DestroyRef,
    private readonly onUpdate?: () => void,
  ) {
    const parent = parentFormGroup ?? parentForm;
    this.formSub = parent ? parent.ngSubmit.subscribe(() => this.update()) : Subscription.EMPTY;
    destroyRef.onDestroy(() => {
      this.formSub.unsubscribe();
      this.controlSub.unsubscribe();
    });
  }

  update(): void {
    const control = this.ngControl?.control ?? null;
    if (control !== this.control) {
      this.controlSub.unsubscribe();
      this.control = control;
      this.controlSub = control ? control.events.subscribe(() => this.update()) : Subscription.EMPTY;
    }
    const matcher = this.matcher ?? this.defaultMatcher;
    this.errorState.set(matcher.isErrorState(control, this.parentFormGroup ?? this.parentForm));
    this.disabled.set(!!control?.disabled);
    this.required.set(!!control?.hasValidator(Validators.required));
    this.onUpdate?.();
  }
}

/** Injects everything a form control needs to build a `S84ControlStateTracker`. */
export function injectControlStateTracker(
  ngControl: NgControl | null,
  onUpdate?: () => void,
): S84ControlStateTracker {
  return new S84ControlStateTracker(
    inject(S84ErrorStateMatcher),
    ngControl,
    inject(FormGroupDirective, { optional: true }),
    inject(NgForm, { optional: true }),
    inject(DestroyRef),
    onUpdate,
  );
}
