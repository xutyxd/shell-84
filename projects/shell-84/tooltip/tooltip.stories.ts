import { moduleMetadata } from '@storybook/angular-vite';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Tooltip } from '@xutyxd/shell-84/tooltip';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Tooltip',
  component: S84Tooltip,
  decorators: [moduleMetadata({ imports: [S84Tooltip, S84Button, S84IconButton, S84Icon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Short label on hover and keyboard focus, also set as the accessible description. ' +
          'Escape hides it. Import from `@xutyxd/shell-84/tooltip`.',
      },
    },
  },
});

export const Positions = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-row" style="padding: 48px">
        @for (p of ['above', 'below', 'before', 'after']; track p) {
          <button s84-button [s84Tooltip]="'Tooltip ' + p" [s84TooltipPosition]="$any(p)">{{ p }}</button>
        }
        <button s84-icon-button aria-label="Copy session id" s84Tooltip="Copy to clipboard">
          <s84-icon>content_copy</s84-icon>
        </button>
      </div>`,
  }),
});
