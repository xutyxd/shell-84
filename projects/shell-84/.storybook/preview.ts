import { definePreview } from '@storybook/angular-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';

type Scheme = 'light' | 'dark' | 'system';

/** Mirrors what `S84Theme` does: a class on <html> forces the scheme. */
function applyScheme(scheme: Scheme) {
  const root = document.documentElement;
  root.classList.toggle('s84-dark', scheme === 'dark');
  root.classList.toggle('s84-light', scheme === 'light');
}

// MDX pages render no story, so the decorator below never runs there: follow the toolbar directly.
const channel = addons.getChannel();
for (const event of [SET_GLOBALS, GLOBALS_UPDATED]) {
  channel.on(event, ({ globals }: { globals: Record<string, unknown> }) => applyScheme(globals['scheme'] as Scheme));
}

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  globalTypes: {
    scheme: {
      description: 'Color scheme',
      toolbar: {
        title: 'Scheme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
          { value: 'system', title: 'System', icon: 'browser' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { scheme: 'light' },
  decorators: [
    (story, context) => {
      applyScheme(context.globals['scheme'] as Scheme);
      return story();
    },
  ],
  parameters: {
    layout: 'padded',
    backgrounds: { disable: true },
    controls: { expanded: true, sort: 'requiredFirst' },
    options: {
      storySort: {
        order: ['Introduction', 'Foundations', 'Components', 'Pages'],
      },
    },
    a11y: { test: 'todo' },
  },
});
