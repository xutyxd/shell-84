# Shell 84

Angular components for the **Bia cassette identity** design system, built on `@angular/cdk`.
It looks like a warm ivory chassis with recessed wells, 1px seams and keycaps with a hard
shadow, and it supports light and dark mode out of the box. The API follows Angular Material:
`s84-select` works like `mat-select`, `S84Dialog` like `MatDialog`, and so on.

- Angular 22+, standalone, signals, zoneless-ready, OnPush.
- One entry point per component: `@xutyxd/shell-84/button`, `@xutyxd/shell-84/dialog`…
- Themed with CSS custom properties (`--s84-*`) and `light-dark()`, with no runtime theming code.
- Fonts (Alata, PT Sans, Source Code Pro, Material Symbols) are bundled, so there are no external requests.

## Install

```bash
npm install @xutyxd/shell-84 @angular/cdk
```

Add the stylesheets in `angular.json`:

```json
"styles": [
  "node_modules/@xutyxd/shell-84/theme.css",
  "node_modules/@xutyxd/shell-84/fonts/fonts.css",
  "src/styles.scss"
]
```

If you would rather include the theme from Sass, which also gives you the mixins:

```scss
@use '@xutyxd/shell-84' as s84;

@include s84.theme();

.deck {
  @include s84.housing;   // also: raised, well, strip, press, focus-ring, led, panel…
  @include s84.type(label-mono);
}
```

## Usage

```ts
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Input } from '@xutyxd/shell-84/input';
import { S84Select } from '@xutyxd/shell-84/select';
import { S84Option } from '@xutyxd/shell-84/core';

@Component({
  imports: [ReactiveFormsModule, S84Button, S84Input, S84Select, S84Option, ...S84_FORM_FIELD_DIRECTIVES],
  template: `
    <s84-form-field>
      <s84-label>ID-01 // Email</s84-label>
      <input s84Input type="email" [formControl]="email" />
      <s84-error>Enter a valid email</s84-error>
    </s84-form-field>

    <s84-form-field>
      <s84-label>Region</s84-label>
      <s84-select [formControl]="region">
        <s84-option value="tyo">Tokyo</s84-option>
        <s84-option value="osa">Osaka</s84-option>
      </s84-select>
    </s84-form-field>

    <button s84-button="filled">Sign In to Console</button>
  `,
})
export class SignIn {
  email = new FormControl('');
  region = new FormControl('tyo');
}
```

Overlays are services, as in Material:

```ts
const dialog = inject(S84Dialog);

dialog.open(RenameKeyDialog, { data: { name: 'YubiKey 5C' } });
dialog.confirm({ title: 'Revoke session?', confirmText: 'Revoke', color: 'error' }).subscribe((ok) => …);
inject(S84SnackBar).open('Seed copied', 'Undo');
```

## Light and dark

The theme follows `prefers-color-scheme`. To force a mode, add `class="s84-dark"` or
`class="s84-light"` to `<html>` or to any subtree. To let users choose, and remember their
choice:

```ts
import { provideS84Theme, S84Theme } from '@xutyxd/shell-84/core';

bootstrapApplication(App, { providers: [provideS84Theme({ defaultMode: 'system' })] });

inject(S84Theme).setMode('dark'); // 'light' | 'dark' | 'system'
```

## Color

Components take `color="primary | secondary | tertiary | error | neutral"` (mint, lavender,
amber, coral, ink). The palette is fixed, but you can override any token:

```css
:root {
  --s84-primary: light-dark(#2f6857, #6fa894);
  --s84-radius: 4px;
}
```

To put the current role's colors on your own elements, use `.s84-color-{role}` together with
the generic `--s84-c-*` variables (`--s84-c`, `--s84-c-on`, `--s84-c-container`,
`--s84-c-on-container`, `--s84-c-accent`).

## Strings

Built-in labels are in English. To change them:

```ts
import { provideS84Intl } from '@xutyxd/shell-84/core';

providers: [provideS84Intl({ close: 'Cerrar', itemsPerPage: 'Elementos por página' })];
```

Dates go through `S84DateAdapter`, which defaults to native `Date` and `Intl` formatting. To
use another date library, provide your own adapter.

## Components

| Entry point | Exports |
| --- | --- |
| `core` | `S84Theme`, `provideS84Theme`, `S84Intl`, `S84Option`, `S84Optgroup`, `S84DateAdapter`, `S84ErrorStateMatcher` |
| `icon` | `S84Icon` (Material Symbols) |
| `divider` | `S84Divider` |
| `button` | `S84Button` (`s84-button="filled | tonal | outlined | text | keycap"`), `S84IconButton` |
| `badge` | `S84Badge`, `S84Led` |
| `clipboard` | `S84CopyButton` |
| `card` | `S84_CARD` |
| `alert` | `S84Alert` |
| `toolbar` | `S84_TOOLBAR` |
| `progress-bar`, `progress-spinner`, `meter` | `S84ProgressBar`, `S84ProgressSpinner`, `S84Meter` |
| `form-field`, `input` | `S84_FORM_FIELD_DIRECTIVES`, `S84Input`, `S84PasswordToggle` |
| `select`, `autocomplete`, `chips` | `S84Select`, `S84_AUTOCOMPLETE`, `S84_CHIPS` |
| `checkbox`, `radio`, `slide-toggle`, `button-toggle`, `slider` | `S84Checkbox`, `S84_RADIO`, `S84SlideToggle`, `S84_BUTTON_TOGGLE`, `S84Slider` |
| `datepicker` | `S84_DATEPICKER`, `S84Calendar` |
| `otp-input` | `S84OtpInput` |
| `tabs`, `menu`, `sidenav`, `stepper` | `S84_TABS`, `S84_MENU`, `S84_SIDENAV`, `S84_STEPPER` |
| `list`, `expansion`, `tree` | `S84_LIST`, `S84_EXPANSION`, `S84_TREE` |
| `table`, `sort`, `paginator` | `S84_TABLE`, `S84TableDataSource`, `S84_SORT`, `S84Paginator` |
| `dialog`, `bottom-sheet`, `snackbar`, `tooltip` | `S84Dialog`, `S84BottomSheet`, `S84SnackBar`, `S84Tooltip` |

Each component, with live examples and its full API, is in Storybook (`npm run storybook` in the
repository).

## License

MIT
