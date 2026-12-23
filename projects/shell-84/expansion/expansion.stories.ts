import { moduleMetadata } from '@storybook/angular-vite';
import { S84Button } from '@xutyxd/shell-84/button';
import {
  S84_EXPANSION,
  S84ExpansionPanel,
  S84Accordion,
  S84ExpansionPanelHeader,
} from '@xutyxd/shell-84/expansion';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Expansion panel',
  component: S84ExpansionPanel,
  subcomponents: { S84Accordion, S84ExpansionPanelHeader },
  decorators: [moduleMetadata({ imports: [...S84_EXPANSION, S84Button] })],
  parameters: {
    docs: {
      description: {
        component:
          'Collapsible panels on `@angular/cdk/accordion`. Wrap them in `s84-accordion` so only one is open ' +
          '(or add `multi`). Import `S84_EXPANSION` from `@xutyxd/shell-84/expansion`.',
      },
    },
  },
});

export const Accordion = meta.story({
  render: () => ({
    template: `
      <s84-accordion style="max-width: 560px">
        <s84-expansion-panel expanded>
          <s84-expansion-panel-header>
            <s84-panel-title>Recovery codes</s84-panel-title>
            <s84-panel-description>8 of 10 left</s84-panel-description>
          </s84-expansion-panel-header>
          <p>Store these codes offline. Each one works once.</p>
          <s84-action-row><button s84-button>Regenerate</button></s84-action-row>
        </s84-expansion-panel>
        <s84-expansion-panel>
          <s84-expansion-panel-header>
            <s84-panel-title>Authenticator app</s84-panel-title>
            <s84-panel-description>TOTP · configured</s84-panel-description>
          </s84-expansion-panel-header>
          <ng-template s84ExpansionPanelContent><p>Lazy content, rendered on first open.</p></ng-template>
        </s84-expansion-panel>
        <s84-expansion-panel disabled>
          <s84-expansion-panel-header>
            <s84-panel-title>SMS</s84-panel-title>
            <s84-panel-description>Disabled by policy</s84-panel-description>
          </s84-expansion-panel-header>
        </s84-expansion-panel>
      </s84-accordion>`,
  }),
});
