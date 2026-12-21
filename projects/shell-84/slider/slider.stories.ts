import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { S84Slider } from '@xutyxd/shell-84/slider';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Slider',
  component: S84Slider,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, S84Slider] })],
  args: { min: 0, max: 100, step: 1, value: 40, showValue: true, showTicks: false, disabled: false, color: 'primary' },
  argTypes: { color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'error', 'neutral'] } },
  parameters: {
    docs: {
      description: {
        component:
          'Fader on a native range input, so keyboard and screen readers work as usual. ' +
          'Import from `@xutyxd/shell-84/slider`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<s84-slider aria-label="Level" [min]="min" [max]="max" [step]="step" [(value)]="value"
      [showValue]="showValue" [showTicks]="showTicks" [disabled]="disabled" [color]="color" style="max-width: 420px" />`,
  }),
});

export const SessionLifetime = meta.story({
  name: 'Session lifetime',
  render: () => ({
    props: { ttl: new FormControl(30), minutes: (v: number) => `${v} MIN` },
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <span class="s84-label-mono" id="ttl-label">SES-04 // Idle timeout</span>
        <s84-slider aria-labelledby="ttl-label" [formControl]="ttl" [min]="5" [max]="60" [step]="5"
          showValue showTicks [displayWith]="minutes" color="secondary" />
      </div>`,
  }),
});
