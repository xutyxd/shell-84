# Shell 84

<p align="center">
  <a href="https://xutyxd.github.io/shell-84/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
      <img alt="Shell 84: Angular components with a cassette-futurism finish" src="assets/hero-light.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@xutyxd/shell-84"><img alt="npm version" src="https://img.shields.io/npm/v/@xutyxd/shell-84?style=flat-square&labelColor=23211c&color=6fa894"></a>
  <a href="https://github.com/xutyxd/shell-84/actions/workflows/main.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/xutyxd/shell-84/main.yml?branch=main&style=flat-square&labelColor=23211c"></a>
  <img alt="Angular 22 or later" src="https://img.shields.io/badge/angular-22%2B-c97a63?style=flat-square&labelColor=23211c">
  <a href="https://github.com/xutyxd/shell-84/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-b8924a?style=flat-square&labelColor=23211c"></a>
</p>

<p align="center">
  <a href="https://xutyxd.github.io/shell-84/"><b>Showcase</b></a> ·
  <a href="https://xutyxd.github.io/shell-84/?path=/story/gallery--components"><b>Components</b></a> ·
  <a href="https://xutyxd.github.io/shell-84/?path=/docs/foundations--docs"><b>Foundations</b></a> ·
  <a href="https://www.npmjs.com/package/@xutyxd/shell-84"><b>npm</b></a>
</p>

**Shell 84** is an Angular component library on top of `@angular/cdk`, styled like a 1983 portable
cassette deck: warm ivory chassis, recessed wells, 1px seams and keycaps that drop 2px when you
press them. If you know Angular Material you already know the API: `mat-select` is `s84-select`,
`MatDialog` is `S84Dialog`.

<a href="https://xutyxd.github.io/shell-84/?path=/story/gallery--components">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/gallery-dark.png">
    <img alt="Gallery of Shell 84 components: buttons, badges, menus, form fields and selection controls" src="assets/gallery-light.png" width="100%">
  </picture>
</a>

## Side A: features

- **Broad coverage.** Forms, navigation, data tables, overlays and feedback, one entry point each.
- **Light and dark.** Follows the system, or force it with a class. Plain CSS variables and `light-dark()`.
- **Modern Angular.** Standalone, signal inputs, OnPush and zoneless-ready.
- **Self-contained.** Fonts and icons ship in the package, so there are no external requests.

## Side B: quick start

```bash
npm install @xutyxd/shell-84 @angular/cdk
```

Add the theme and the fonts in `angular.json`:

```json
"styles": [
  "node_modules/@xutyxd/shell-84/theme.css",
  "node_modules/@xutyxd/shell-84/fonts/fonts.css",
  "src/styles.scss"
]
```

Import what you use:

```ts
import { Component } from '@angular/core';
import { S84Button } from '@xutyxd/shell-84/button';

@Component({
  selector: 'app-deck',
  imports: [S84Button],
  template: `<button s84-button="filled">Play</button>`,
})
export class Deck {}
```

Theming, dialogs, translations and the list of entry points are in the
[package README](projects/shell-84/README.md).

## Palette

| | Role | Accent | Used for |
| --- | --- | --- | --- |
| <img alt="" src="https://img.shields.io/badge/-%20-6fa894?style=flat-square" height="16"> | `primary` | Mint `#6FA894` | Main actions, active and verified states |
| <img alt="" src="https://img.shields.io/badge/-%20-7d74a8?style=flat-square" height="16"> | `secondary` | Lavender `#7D74A8` | Passkeys and keyboard focus |
| <img alt="" src="https://img.shields.io/badge/-%20-b8924a?style=flat-square" height="16"> | `tertiary` | Amber `#B8924A` | Warnings and expiring items |
| <img alt="" src="https://img.shields.io/badge/-%20-c97a63?style=flat-square" height="16"> | `error` | Coral `#C97A63` | Errors and destructive actions |

## Development

| Command | What it does |
| --- | --- |
| `npm run storybook` | Storybook on http://localhost:6006 with every component, the docs and the reference pages |
| `npm test` | Unit tests (Vitest + jsdom) |
| `npm run build` | Builds the library into `dist/shell-84` and compiles `theme.css` |
| `npm run fonts` | Downloads the fonts again into `projects/shell-84/fonts` (only needed to change them) |
| `npm run build-storybook` | Static Storybook in `storybook-static` |

### Publishing

Releases are automated with [semantic-release](https://semantic-release.gitbook.io) in
`.github/workflows/main.yml`: every push to `main` runs the tests, builds `dist/shell-84` and, if
there are releasable commits, publishes the new version to npm (with provenance) and creates the
tag and GitHub release. Pushes to `develop` publish prereleases on the `next` dist-tag.

- Commits must follow [Conventional Commits](https://www.conventionalcommits.org): `fix:` → patch,
  `feat:` → minor, `feat!:` or `BREAKING CHANGE:` → major. `chore:`, `docs:`, etc. do not release.
- The version in `projects/shell-84/package.json` is a placeholder; semantic-release computes it
  from the git tags and writes it only into `dist/shell-84/package.json`.
- Authentication: an `NPM_TOKEN` repository secret (granular token with publish rights), or npm
  trusted publishing for this repo and workflow (then the secret is not needed).

Manual publish (first release, or emergencies): `npm run build && npm publish dist/shell-84`.

### Showcase

`.github/workflows/showcase.yml` builds Storybook on every push to `main` and publishes it to
[GitHub Pages](https://xutyxd.github.io/shell-84/). It needs **Settings → Pages → Source** set to **GitHub Actions**, once.

A new component needs a `*.stories.ts` with `component` (and `subcomponents`) set, which generates
its docs page, and a card in `docs/gallery.html`.

### Layout

```
assets/              logo, favicon, README banners and gallery screenshots
projects/shell-84/
  styles/            tokens, mixins and the theme (compiled to theme.css)
  fonts/             bundled woff2 files and fonts.css
  core/              theme service, intl, option, date adapter, error state
  <component>/       one secondary entry point per component: code, scss, stories and specs
  docs/              Introduction and Foundations (MDX), the gallery and the reference page stories
  .storybook/        Storybook config (brand theme, switch for light/dark)
refs/                the Bia design references (HTML screens and the design system)
```

### Conventions

- Components are standalone and OnPush, and use signal inputs. Styles use `ViewEncapsulation.None`
  with `s84-` classes, so apps can restyle them.
- Behavior comes from the CDK (overlay, a11y, menu, listbox, stepper, table, tree, dialog). The
  public API mirrors Angular Material.
- Colors are only ever `--s84-*` tokens written with `light-dark()`. Avoid hard-coded colors in
  component styles.

## License

[MIT](LICENSE)

The bundled fonts keep their own licenses: Alata, PT Sans and Source Code Pro (SIL Open Font License 1.1) and
Material Symbols (Apache 2.0). Their texts are in [`fonts/LICENSES.txt`](projects/shell-84/fonts/LICENSES.txt) and
have to go along with the fonts when you ship them in your app.
