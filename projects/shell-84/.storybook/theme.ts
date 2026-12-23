import { create } from 'storybook/theming/create';

export type Scheme = 'light' | 'dark' | 'system';

// Storybook needs literal colors, so these repeat the values of styles/_tokens.scss.
const shared = {
  brandTitle: 'Shell 84',
  brandUrl: 'https://github.com/xutyxd/shell-84',
  brandTarget: '_blank',
  fontBase: "'PT Sans', system-ui, sans-serif",
  fontCode: "'Source Code Pro', ui-monospace, monospace",
  appBorderRadius: 6,
  inputBorderRadius: 4,
};

const light = create({
  ...shared,
  base: 'light',
  brandImage: './logo-light.svg',
  colorPrimary: '#2f6857',
  colorSecondary: '#2f6857',
  appBg: '#eae4d7',
  appContentBg: '#f3efe6',
  appPreviewBg: '#f3efe6',
  appHoverBg: '#dceee7',
  appBorderColor: '#c8c0b0',
  textColor: '#23211c',
  textInverseColor: '#f8f5ee',
  textMutedColor: '#5a554c',
  barBg: '#f8f5ee',
  barTextColor: '#5a554c',
  barHoverColor: '#2f6857',
  barSelectedColor: '#2f6857',
  buttonBg: '#f8f5ee',
  buttonBorder: '#c8c0b0',
  booleanBg: '#eae4d7',
  booleanSelectedBg: '#f8f5ee',
  inputBg: '#f8f5ee',
  inputBorder: '#c8c0b0',
  inputTextColor: '#23211c',
});

const dark = create({
  ...shared,
  base: 'dark',
  brandImage: './logo-dark.svg',
  colorPrimary: '#6fa894',
  colorSecondary: '#6fa894',
  appBg: '#161513',
  appContentBg: '#1e1d1a',
  appPreviewBg: '#1e1d1a',
  appHoverBg: '#213830',
  appBorderColor: '#46423a',
  textColor: '#eae4d7',
  textInverseColor: '#1e1d1a',
  textMutedColor: '#a8a092',
  barBg: '#262420',
  barTextColor: '#a8a092',
  barHoverColor: '#6fa894',
  barSelectedColor: '#6fa894',
  buttonBg: '#302d28',
  buttonBorder: '#46423a',
  booleanBg: '#161513',
  booleanSelectedBg: '#302d28',
  inputBg: '#161513',
  inputBorder: '#46423a',
  inputTextColor: '#eae4d7',
});

export const prefersDark = matchMedia('(prefers-color-scheme: dark)');

/** Storybook theme for a value of the toolbar's scheme switch. */
export function storybookTheme(scheme: Scheme) {
  return scheme === 'dark' || (scheme === 'system' && prefersDark.matches) ? dark : light;
}
