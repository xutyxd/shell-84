import { moduleMetadata } from '@storybook/angular-vite';
import { S84Paginator } from '@xutyxd/shell-84/paginator';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Paginator',
  component: S84Paginator,
  decorators: [moduleMetadata({ imports: [S84Paginator] })],
  parameters: {
    docs: {
      description: {
        component:
          'Page controls. Connect it to `S84TableDataSource.paginator` or listen to `(page)`. ' +
          'Labels come from `S84Intl`. Import from `@xutyxd/shell-84/paginator`.',
      },
    },
  },
});

export const Basic = meta.story({
  render: () => ({
    props: { last: null as unknown },
    template: `
      <s84-paginator [length]="137" [pageSize]="25" [pageSizeOptions]="[10, 25, 50]" showFirstLastButtons
        (page)="last = $event" />
      <p class="s84-code-sm">{{ last ? 'page ' + $any(last).pageIndex + ' · size ' + $any(last).pageSize : 'no event yet' }}</p>`,
  }),
});
