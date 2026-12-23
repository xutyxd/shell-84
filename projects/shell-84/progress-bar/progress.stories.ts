import { moduleMetadata } from '@storybook/angular-vite';
import { S84Meter } from '@xutyxd/shell-84/meter';
import { S84ProgressBar } from '@xutyxd/shell-84/progress-bar';
import { S84ProgressSpinner } from '@xutyxd/shell-84/progress-spinner';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Progress & meter',
  component: S84ProgressBar,
  subcomponents: { S84ProgressSpinner, S84Meter },
  decorators: [moduleMetadata({ imports: [S84ProgressBar, S84ProgressSpinner, S84Meter] })],
  parameters: {
    docs: {
      description: {
        component:
          '`s84-progress-bar` (determinate, indeterminate, buffer, query), `s84-progress-spinner` (tape reel) ' +
          'and `s84-meter` (segmented tape for steps or passphrase strength). Each lives in its own entry point.',
      },
    },
  },
});

export const ProgressBars = meta.story({
  name: 'Progress bars',
  render: () => ({
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <s84-progress-bar aria-label="Upload" [value]="62" />
        <s84-progress-bar aria-label="Sync" mode="buffer" [value]="40" [buffer]="70" color="secondary" />
        <s84-progress-bar aria-label="Loading" mode="indeterminate" color="tertiary" />
        <s84-progress-bar aria-label="Querying" mode="query" />
      </div>`,
  }),
});

export const Spinners = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-row">
        <s84-progress-spinner aria-label="Loading" />
        <s84-progress-spinner aria-label="Loading" color="secondary" [diameter]="28" />
        <s84-progress-spinner aria-label="72 percent" mode="determinate" [value]="72" color="tertiary" [diameter]="56" />
      </div>`,
  }),
});

export const Meters = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <s84-meter label="Flow tape // step 02 of 03" valueText="66%" [segments]="3" [value]="2" />
        <s84-meter appearance="well" label="Passphrase tape meter" valueText="Strong // 76-bit"
          [segments]="4" [value]="3" hint="12+ characters with mixed case, digits and a symbol." />
        <s84-meter appearance="well" label="Passphrase tape meter" valueText="Weak" color="error"
          [segments]="4" [value]="1" />
      </div>`,
  }),
});
