import '../fonts/fonts.css';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { prefersDark, storybookTheme, type Scheme } from './theme';

let scheme: Scheme = 'light';

addons.setConfig({
  theme: storybookTheme(scheme),
  layoutCustomisations: {
    // The gallery has no controls: give it the whole height.
    showPanel: (state, defaultValue) => (state.storyId === 'gallery--components' ? false : defaultValue),
  },
});

// The sidebar and toolbars follow the scheme picked for the canvas.
addons.register('shell-84/scheme', (api) => {
  const apply = () => api.setOptions({ theme: storybookTheme(scheme) });
  for (const event of [SET_GLOBALS, GLOBALS_UPDATED]) {
    api.on(event, ({ globals }: { globals: Record<string, unknown> }) => {
      scheme = (globals['scheme'] as Scheme) ?? 'light';
      apply();
    });
  }
  prefersDark.addEventListener('change', apply);
});
