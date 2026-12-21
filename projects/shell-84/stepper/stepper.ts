import {
  CdkStep,
  CdkStepHeader,
  CdkStepLabel,
  CdkStepper,
  CdkStepperNext,
  CdkStepperPrevious,
  StepState,
} from '@angular/cdk/stepper';
import { NgTemplateOutlet } from '@angular/common';
import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ContentChildren,
  Directive,
  inject,
  input,
  QueryList,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

/** Custom label: `<ng-template s84StepLabel>Passkey</ng-template>`. */
@Directive({ selector: '[s84StepLabel]' })
export class S84StepLabel extends CdkStepLabel {}

/** One step. Supports `stepControl`, `optional`, `editable`, `completed`, `hasError` like Material. */
@Component({
  selector: 's84-step',
  exportAs: 's84Step',
  template: '<ng-template><ng-content /></ng-template>',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CdkStep, useExisting: S84Step }],
  host: { hidden: '' },
})
export class S84Step extends CdkStep {
  @ContentChild(S84StepLabel) override stepLabel: S84StepLabel = undefined!;
}

/** Focusable step header, used by the stepper's keyboard handling. */
@Directive({ selector: '[s84StepHeader]', host: { class: 's84-step-header' } })
export class S84StepHeader extends CdkStepHeader {}

/**
 * Wizard on a step tape: one segment per step, lit as you advance.
 *
 *   <s84-stepper linear label="Reg-deck">
 *     <s84-step [stepControl]="account" label="Account details">…<button s84-button s84StepperNext>Next</button></s84-step>
 *     <s84-step label="Passkey">…</s84-step>
 *   </s84-stepper>
 */
@Component({
  selector: 's84-stepper',
  exportAs: 's84Stepper',
  imports: [NgTemplateOutlet, S84StepHeader, S84Icon],
  template: `
    <div class="s84-stepper__readout">
      <span class="s84-stepper__position">
        {{ label() ? label() + ' // ' : '' }}STEP {{ pad(selectedIndex + 1) }} OF {{ pad(steps.length) }}
      </span>
      <span class="s84-stepper__percent">{{ percent() }}%</span>
    </div>
    <div
      class="s84-stepper__tape"
      role="tablist"
      [attr.aria-orientation]="orientation"
      [attr.aria-label]="ariaLabel() || label() || null"
      [style.grid-template-columns]="orientation === 'horizontal' ? 'repeat(' + steps.length + ', minmax(0, 1fr))' : null"
    >
      @for (step of steps; track step) {
        <div
          s84StepHeader
          role="tab"
          [id]="_getStepLabelId($index)"
          [class]="'s84-step-header--' + stepState(step)"
          [class.s84-step-header--selected]="step.isSelected()"
          [tabIndex]="_getFocusIndex() === $index ? 0 : -1"
          [attr.aria-posinset]="$index + 1"
          [attr.aria-setsize]="steps.length"
          [attr.aria-selected]="step.isSelected()"
          [attr.aria-controls]="_getStepContentId($index)"
          [attr.aria-label]="step.ariaLabel || null"
          [attr.aria-labelledby]="!step.ariaLabel && step.ariaLabelledby ? step.ariaLabelledby : null"
          [attr.aria-disabled]="step.isNavigable() ? null : true"
          (click)="step.select()"
          (keydown)="_onKeydown($event)"
        >
          <span class="s84-step-header__segment" aria-hidden="true"></span>
          <span class="s84-step-header__text">
            <span class="s84-step-header__index">
              @switch (stepState(step)) {
                @case ('error') { <s84-icon [size]="14">error</s84-icon> }
                @case ('done') { <s84-icon [size]="14">check</s84-icon> }
                @case ('edit') { <s84-icon [size]="14">check</s84-icon> }
                @default { {{ pad($index + 1) }} }
              }
            </span>
            <span class="s84-step-header__label">
              @if (step.stepLabel) {
                <ng-container [ngTemplateOutlet]="step.stepLabel.template" />
              } @else {
                {{ step.label }}
              }
              @if (step.optional) {
                <span class="s84-step-header__optional">{{ intl.stepOptional }}</span>
              }
              @if (stepState(step) === 'error' && step.errorMessage) {
                <span class="s84-step-header__error">{{ step.errorMessage }}</span>
              }
            </span>
          </span>
        </div>
      }
    </div>
    @for (step of steps; track step) {
      <div
        class="s84-stepper__content"
        role="tabpanel"
        [id]="_getStepContentId($index)"
        [attr.aria-labelledby]="_getStepLabelId($index)"
        [hidden]="selectedIndex !== $index"
      >
        @if (selectedIndex === $index) {
          <ng-container [ngTemplateOutlet]="step.content" />
        }
      </div>
    }
  `,
  styleUrl: 'stepper.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CdkStepper, useExisting: S84Stepper }],
  host: {
    class: 's84-stepper',
    '[class.s84-stepper--vertical]': 'orientation === "vertical"',
  },
})
export class S84Stepper extends CdkStepper implements AfterContentInit {
  protected readonly intl = inject(S84Intl);

  @ContentChildren(S84Step, { descendants: true }) override _steps: QueryList<S84Step> = undefined!;
  @ViewChildren(S84StepHeader) override _stepHeader: QueryList<CdkStepHeader> = undefined!;
  override readonly steps = new QueryList<S84Step>();

  /** Shown before the step position, e.g. `FLOW TAPE`. */
  readonly label = input('');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  protected percent(): number {
    const total = this.steps.length;
    return total ? Math.round(((this.selectedIndex + 1) / total) * 100) : 0;
  }

  protected stepState(step: CdkStep): StepState {
    return step.indicatorType() as StepState;
  }

  protected pad(value: number): string {
    return String(value).padStart(2, '0');
  }
}

/** Moves to the next step: `<button s84-button s84StepperNext>Next</button>`. */
@Directive({ selector: 'button[s84StepperNext]' })
export class S84StepperNext extends CdkStepperNext {}

/** Moves to the previous step. */
@Directive({ selector: 'button[s84StepperPrevious]' })
export class S84StepperPrevious extends CdkStepperPrevious {}

export const S84_STEPPER = [
  S84Stepper,
  S84Step,
  S84StepLabel,
  S84StepperNext,
  S84StepperPrevious,
] as const;
